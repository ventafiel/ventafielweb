'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { useTour } from '@reactour/tour'
import type { ApexOptions } from 'apexcharts'
import * as XLSX from 'xlsx'

import {
  Backdrop,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  LinearProgress,
  MenuItem,
  Select,
  TextField,
  Typography
} from '@mui/material'
import type { SelectChangeEvent } from '@mui/material/Select'
import { useTheme } from '@mui/material/styles'

import FinancialSummaryCard from '@/components/E-Commerce/Reportes/FinancialSummaryCard'
import KpiCards from '@/components/E-Commerce/Reportes/KpiCards'
import LatestTransactionsTable from '@/components/E-Commerce/Reportes/LatestTransactionsTable'
import TopProductsTable from '@/components/E-Commerce/Reportes/TopProductsTable'
import { GetReportsDataEcommerce } from '@/libs/Ecommerce/ReportesRequestApi'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { GetInfoKeys } from '@/libs/MiEmpresaApi/UserTerminales'
import {
  buildMonthAxisFromReport,
  buildMonthSeriesFromReport,
  currency,
  emptyFinancialSummary,
  emptyYearSeries,
  expandSeriesToThirtyDays,
  formatReportAxisDate,
  formatReportDate,
  formatTransactionDate,
  getActiveProviderPaymentMethods,
  getPaymentNameFromEntry,
  getTransactionComprobante,
  getTransactionRncCliente,
  getPaymentMethodFromTransaction,
  getPaymentMethodKey,
  getPaymentMethodView,
  getPercent,
  mapProfitReport,
  mapTopProducts,
  normalizeDateInput,
  normalizeTransactionDateInput,
  paymentMethodsCatalog,
  pickNumber,
  pickSucursalId,
  pickText,
  pickTransactionDate,
  toArray,
  type BranchReportRow,
  type ChartSeries,
  type FinancialSummary,
  type PaymentMethodOption,
  type PaymentReportRow,
  type ProfitReportRow,
  type ReportFilters,
  type SucursalOption,
  type TopProductRow,
  type TransactionRow
} from '@/components/E-Commerce/Reportes/reportesUtils'

const AppReactApexCharts = dynamic(() => import('react-apexcharts'), { ssr: false })
const profitChartColor = '#3F6DFF'
const latestTransactionsMaxRows = 10

export default function Reportes() {
  const theme = useTheme()
  const { setIsOpen, setCurrentStep } = useTour()

  const today = useMemo(() => normalizeDateInput(new Date()), [])

  // Por defecto el rango arranca el mismo dia del mes pasado (ej. 08/11 -> 08/12).
  const lastMonth = useMemo(() => {
    const date = new Date()
    const day = date.getDate()

    date.setDate(1)
    date.setMonth(date.getMonth() - 1)

    // Evita desbordes en meses cortos: 31/03 -> 28/02 o 29/02, no 03/03.
    const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()

    date.setDate(Math.min(day, lastDayOfMonth))

    return normalizeDateInput(date)
  }, [])

  // Filtros usados para consultar el reporte y validar localmente las ultimas transacciones.
  const [filters, setFilters] = useState<ReportFilters>({
    desde: lastMonth,
    hasta: today,
    comprobante: 'todos',
    metodoPago: 'todos'
  })

  const valor = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('Values') || '{}') : {}
  const empresaId = valor?.empresaId
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))
  const showSucursalFilter = !isBranchLimited

  // Estados que conservan la misma data agregada que ya usaba la pantalla anterior.
  const [profitPorYear, setProfitPorYear] = useState<ChartSeries>(emptyYearSeries)
  const [dataT, setDataT] = useState<any[]>([])
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])
  const [productosSucursal, setProductosSucursal] = useState(() => isBranchLimited ? String(valor.userSucursal) : 'todas')
  const [providerPaymentMethods, setProviderPaymentMethods] = useState<PaymentMethodOption[]>([])
  const [reportActivePaymentMethods, setReportActivePaymentMethods] = useState<PaymentMethodOption[]>([])
  const [reportPaymentMethods, setReportPaymentMethods] = useState<PaymentReportRow[]>([])
  const [reportBranches, setReportBranches] = useState<BranchReportRow[]>([])

  // Productos de todas las sucursales; el filtro por sucursal se aplica en memoria sin volver a consultar la API.
  const [allTopProducts, setAllTopProducts] = useState<TopProductRow[]>([])
  const [profitReport, setProfitReport] = useState<ProfitReportRow[]>([])
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary>(emptyFinancialSummary)
  const [isReportLoading, setIsReportLoading] = useState(true)

  // Identifica la consulta mas reciente para evitar que una respuesta anterior sobrescriba filtros nuevos.
  const reportRequestId = useRef(0)

  // Fechas con debounce: el input date dispara onChange por cada segmento editado y no queremos una consulta por tecla.
  const [searchDates, setSearchDates] = useState({ desde: filters.desde, hasta: filters.hasta })

  useEffect(() => {
    const timeout = setTimeout(() => setSearchDates({ desde: filters.desde, hasta: filters.hasta }), 600)

    return () => clearTimeout(timeout)
  }, [filters.desde, filters.hasta])

  useEffect(() => {
    const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

    if (isTourOpen) {
      setIsOpen(true)
      setCurrentStep(36)
      localStorage.setItem('currentStep', String(36))
    }
  }, [setCurrentStep, setIsOpen])

  useEffect(() => {
    if (!empresaId) return

    // Metodos de pago activos configurados por el proveedor en Mi Empresa.
    GetInfoKeys(empresaId)
      .then(response => {
        const keysData = Array.isArray(response) ? response[0] : response

        setProviderPaymentMethods(getActiveProviderPaymentMethods(keysData))
      })
      .catch(error => {
        console.error('Error fetching payment methods:', error)
        setProviderPaymentMethods([])
      })

    // Sucursales reales para el panel "Ventas por sucursal"; ya no se reutiliza el agrupado por pais.
    GetSucursales({ rnc: valor?.rnc, status: 'ACT' })
      .then(response => {
        let formatted = Array.isArray(response)
          ? response.map((sucursal: any) => ({
              empresaid: Number(sucursal.empresaid ?? sucursal.EmpresaID ?? sucursal.id ?? sucursal.SucursalID),
              nombre: sucursal.nombre ?? sucursal.Nombre ?? 'Sucursal'
            }))
          : []

        if (isBranchLimited) {
          formatted = formatted.filter(s => Number(s.empresaid) === Number(valor.userSucursal))
          setProductosSucursal(String(valor.userSucursal))
        }

        setSucursales(formatted)
      })
      .catch(error => {
        console.error('Error fetching sucursales:', error)
        setSucursales([])
      })
  }, [empresaId, valor?.rnc, isBranchLimited, valor?.userSucursal])

  useEffect(() => {
    if (!empresaId) {
      setIsReportLoading(false)

      return
    }

    const requestId = ++reportRequestId.current

    setIsReportLoading(true)

    GetReportsDataEcommerce({
      empresaId,
      ...(isBranchLimited ? { sucursalId: String(valor.userSucursal) } : {}),
      fechaDesde: searchDates.desde,
      fechaHasta: searchDates.hasta
    })
      .then(resp => {
        if (requestId !== reportRequestId.current) return

        // Mapeo heredado: aqui se toman exactamente las mismas series que alimentaban las cards anteriores.
        const chartDataYear = resp?.datosOrdensbyYear?.chartData ?? resp?.DatosOrdensbyYear?.ChartData ?? {}

        const reportBranchesData =
          resp?.datosOrdenbySucursales ??
          resp?.DatosOrdenbySucursales ??
          resp?.datosOrdenBySucursales ??
          resp?.DatosOrdenBySucursales ??
          []

        const reportProductsData = resp?.productosMasVendidos ?? resp?.ProductosMasVendidos ?? []
        const reportPaymentData = resp?.ventasPorMetodoPago ?? resp?.VentasPorMetodoPago ?? []

        // Backend expone ingresos porque no existe informacion de costos suficiente para calcular utilidad.
        const incomeReportData = resp?.reporteIngresos ?? resp?.ReporteIngresos ?? []

        const reportTransactions = toArray(
          resp?.transationReport ?? resp?.TransationReport ?? resp?.transactionReport ?? resp?.TransactionReport ?? []
        )

        const activePaymentData =
          resp?.metodosPagoActivos ??
          resp?.MetodosPagoActivos ??
          resp?.metodosDePagoActivos ??
          resp?.MetodosDePagoActivos ??
          []

        const summary = resp?.resumenFinanciero ?? resp?.ResumenFinanciero ?? {}

        const branchRows = reportBranchesData.map((branch: any) => ({
          id: pickNumber(branch.SucursalId, branch.sucursalId, branch.EmpresaId, branch.empresaid),
          name: branch.Sucursal ?? branch.sucursal ?? 'Sucursal',
          value: pickNumber(branch.Monto, branch.monto, branch.ventas)
        }))

        const productRows = mapTopProducts(reportProductsData)
        const profitRows = mapProfitReport(incomeReportData)

        const paymentRows = reportPaymentData.map((payment: any) => {
          const paymentView = getPaymentMethodView(
            payment.MetodoPago ?? payment.metodoPago ?? payment.Metodo ?? payment.metodo ?? payment.PaymentMethod ?? ''
          )

          return {
            ...paymentView,
            value: pickNumber(payment.Monto, payment.monto, payment.Total, payment.total, payment.Ventas, payment.ventas)
          }
        })

        const activePaymentRows = toArray(activePaymentData).map((payment: any) =>
          getPaymentMethodView(getPaymentNameFromEntry(payment))
        )

        // Solo se usa la respuesta del reporte; ya no se hace una segunda consulta de respaldo.
        const transactions = reportTransactions

        setReportBranches(branchRows)
        setAllTopProducts(productRows)
        setProfitReport(profitRows)
        setReportActivePaymentMethods(activePaymentRows)
        setReportPaymentMethods(paymentRows)
        setDataT(transactions)
        setFinancialSummary({
          ventasBrutas: pickNumber(summary.VentasBrutas, summary.ventasBrutas),
          descuentos: pickNumber(summary.Descuentos, summary.descuentos),
          itbis: pickNumber(summary.Itbis, summary.ITBIS, summary.itbis),
          ventasNetas: pickNumber(summary.VentasNetas, summary.ventasNetas),
          ingresos: pickNumber(summary.Ingresos, summary.ingresos),
          ticketPromedio: pickNumber(summary.TicketPromedio, summary.ticketPromedio),
          totalOrdenes: pickNumber(summary.TotalOrdenes, summary.totalOrdenes),
          totalTransacciones: pickNumber(summary.TotalTransacciones, summary.totalTransacciones, transactions.length)
        })
        setProfitPorYear([
          { data: chartDataYear?.incomeYears?.data ?? chartDataYear?.IncomeYears?.Data ?? emptyYearSeries[0].data }
        ])
      })
      .catch(error => {
        if (requestId !== reportRequestId.current) return

        console.error('Error fetching report data:', error)
        setDataT([])
      })
      .finally(() => {
        if (requestId === reportRequestId.current) setIsReportLoading(false)
      })
  }, [empresaId, searchDates.desde, searchDates.hasta, isBranchLimited, valor?.userSucursal])

  // Cambiar la sucursal de "Productos mas vendidos" ya no consulta la base de datos: se filtra lo ya cargado.
  const topProducts = useMemo(() => {
    if (productosSucursal === 'todas') return allTopProducts

    return allTopProducts.filter(product => String(product.branchId) === String(productosSucursal))
  }, [allTopProducts, productosSucursal])

  const formattedTransactions: TransactionRow[] = useMemo(() => {
    return dataT.map((transaccion: any) => ({
      monto: pickNumber(transaccion.monto, transaccion.Monto, transaccion.total, transaccion.Total),
      status: transaccion.status ?? transaccion.Status ?? 'Completada',
      fecha: pickTransactionDate(transaccion),
      cliente:
        pickText(
          transaccion.cliente,
          transaccion.Cliente,
          transaccion.nombreCliente,
          transaccion.NombreCliente,
          transaccion.clientName,
          transaccion.ClientName
        ) || 'N/A',
      rncCliente: getTransactionRncCliente(transaccion),
      ordenId:
        transaccion.ordenId == null
          ? String(
              transaccion.OrdenId ??
                transaccion.OrdenID ??
                transaccion.orderId ??
                transaccion.OrderId ??
                transaccion.ID ??
                transaccion.id ??
                0
            )
          : String(transaccion.ordenId),

      metodoPago: getPaymentMethodFromTransaction(transaccion),
      comprobante: getTransactionComprobante(transaccion),
      sucursalId: pickSucursalId(transaccion),
      sucursalNombre:
        transaccion.sucursal ?? transaccion.Sucursal ?? transaccion.sucursalNombre ?? transaccion.nombreSucursal ?? 'Principal'
    }))
  }, [dataT])

  // Aunque el endpoint reciba fechas, este filtro evita mostrar filas fuera del rango si la API devuelve data adicional.
  const filteredTransactions = useMemo(() => {
    return formattedTransactions.filter(transaction => {
      const transactionDate = normalizeTransactionDateInput(transaction.fecha)
      const matchDesde = !filters.desde || (transactionDate !== '' && transactionDate >= filters.desde)
      const matchHasta = !filters.hasta || (transactionDate !== '' && transactionDate <= filters.hasta)
      const matchComprobante = filters.comprobante === 'todos' || transaction.comprobante === filters.comprobante

      const matchMetodo =
        filters.metodoPago === 'todos' || getPaymentMethodKey(transaction.metodoPago) === getPaymentMethodKey(filters.metodoPago)

      return matchDesde && matchHasta && matchComprobante && matchMetodo
    })
  }, [filters, formattedTransactions])

  const latestTransactions = filteredTransactions.slice(0, latestTransactionsMaxRows)

  const paymentData = useMemo(() => {
    const totals = reportPaymentMethods.length
      ? reportPaymentMethods.reduce<Record<string, number>>((acc, paymentMethod) => {
          acc[paymentMethod.key] = (acc[paymentMethod.key] ?? 0) + paymentMethod.value

          return acc
        }, {})
      : filteredTransactions.reduce<Record<string, number>>((acc, transaction) => {
          const paymentMethodKey = getPaymentMethodKey(transaction.metodoPago)

          acc[paymentMethodKey] = (acc[paymentMethodKey] ?? 0) + transaction.monto

          return acc
        }, {})

    const activeMethodsMap = new Map<string, PaymentMethodOption>()

    providerPaymentMethods.forEach(method => activeMethodsMap.set(method.key, method))
    reportActivePaymentMethods.forEach(method => activeMethodsMap.set(method.key, method))

    const activeMethods = activeMethodsMap.size
      ? Array.from(activeMethodsMap.values())
      : reportPaymentMethods.map(method => getPaymentMethodView(method.label))

    // Si llega un metodo usado en ventas que no esta en la configuracion, tambien se muestra para no ocultar dinero.
    Object.keys(totals).forEach(key => {
      if (!activeMethods.some(method => method.key === key)) activeMethods.push(getPaymentMethodView(key))
    })

    return activeMethods.map(method => ({
      ...method,
      value: totals[method.key] ?? 0
    }))
  }, [filteredTransactions, providerPaymentMethods, reportActivePaymentMethods, reportPaymentMethods])

  const branchData = useMemo(() => {
    if (reportBranches.length) return reportBranches

    const totals = filteredTransactions.reduce<Record<number, number>>((acc, transaction) => {
      const branchId = transaction.sucursalId || Number(empresaId) || 0

      acc[branchId] = (acc[branchId] ?? 0) + transaction.monto

      return acc
    }, {})

    const realBranches = (
      isBranchLimited
        ? sucursales.filter(s => Number(s.empresaid) === Number(valor.userSucursal))
        : [
            { empresaid: Number(empresaId), nombre: 'Principal' },
            ...sucursales
          ]
    ).filter(branch => Number.isFinite(branch.empresaid) && branch.empresaid > 0)

    // Si la transaccion trae sucursal, se suma en su barra; si no, cae en "Principal" para no inventar paises.
    return realBranches
      .map(branch => ({
        name: branch.nombre,
        value: totals[branch.empresaid] ?? 0
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)
  }, [empresaId, filteredTransactions, isBranchLimited, reportBranches, sucursales, valor?.userSucursal])

  const productBranchOptions = useMemo(() => {
    const options = new Map<string, string>()

    const addOption = (id: any, name: string) => {
      const optionId = pickNumber(id)

      if (optionId > 0) options.set(String(optionId), name || 'Sucursal')
    }

    addOption(empresaId, 'Principal')
    sucursales.forEach(sucursal => addOption(sucursal.empresaid, sucursal.nombre))
    reportBranches.forEach(branch => addOption(branch.id, branch.name))
    allTopProducts.forEach(product => addOption(product.branchId, product.branch))

    return Array.from(options, ([value, label]) => ({ value, label }))
  }, [empresaId, reportBranches, sucursales, allTopProducts])

  const filteredTopProducts = useMemo(() => {
    return [...topProducts].sort((a, b) => b.sales - a.sales)
  }, [topProducts])

  const ticketPromedio = financialSummary.ticketPromedio

  // La grafica siempre usa los metodos disponibles del proveedor; si aun no hay ventas, pinta segmentos iguales.
  const paymentChartData = paymentData.length
    ? paymentData
    : paymentMethodsCatalog.slice(0, 3).map(method => ({ ...method, value: 0 }))

  const paymentSummaryTotal = paymentChartData.reduce((total, item) => total + item.value, 0)
  const hasPaymentSales = paymentSummaryTotal > 0

  const paymentChartSeries = (
    hasPaymentSales ? paymentChartData.map(item => item.value) : paymentChartData.map(() => 1)
  ).map(value => (Number.isFinite(value) && value > 0 ? value : 1))

  const paymentChartLabels = paymentChartData.map(item => item.label || 'Sin datos')
  const paymentChartColors = paymentChartData.map(item => item.color || '#A8AAAE')

  const profitChartMonths = new Set(profitReport.map(item => item.date.slice(0, 7)).filter(Boolean))
  const showProfitChartMonth = profitChartMonths.size > 1
  const useFullMonthProfitAxis = profitReport.length > 0 && !showProfitChartMonth

  const rawProfitChartData = (
    useFullMonthProfitAxis
    ? buildMonthSeriesFromReport(profitReport)
    : profitReport.length
      ? profitReport.map(item => item.value)
      : expandSeriesToThirtyDays(profitPorYear[0].data)
  ).map(value => (Number.isFinite(value) ? value : 0))

  const rawProfitChartCategories = (
    useFullMonthProfitAxis
    ? buildMonthAxisFromReport(profitReport)
    : profitReport.length
      ? profitReport.map(item => formatReportAxisDate(item.date, showProfitChartMonth))
    : Array.from({ length: 30 }, (_, index) => String(index + 1).padStart(2, '0'))
  ).map((category, index) => category || String(index + 1).padStart(2, '0'))

  const rawProfitChartTooltipDates = useFullMonthProfitAxis
    ? rawProfitChartCategories.map(day => {
        const firstDate = profitReport[0].date
        const safeDate = firstDate.includes('T') ? firstDate : `${firstDate}T00:00:00`
        const parsedDate = new Date(safeDate)

        return formatReportDate(
          `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, '0')}-${day}`
        )
      })
    : profitReport.length
      ? profitReport.map(item => formatReportDate(item.date))
    : rawProfitChartCategories.map(day => `Dia ${day}`)

  const isSingleProfitPoint = rawProfitChartData.length === 1

  const profitChartData = isSingleProfitPoint
    ? [rawProfitChartData[0], rawProfitChartData[0], rawProfitChartData[0]]
    : rawProfitChartData

  const profitChartCategories = isSingleProfitPoint
    ? ['', rawProfitChartCategories[0], '']
    : rawProfitChartCategories

  const profitChartTooltipDates = isSingleProfitPoint
    ? [rawProfitChartTooltipDates[0], rawProfitChartTooltipDates[0], rawProfitChartTooltipDates[0]]
    : rawProfitChartTooltipDates

  const profitChartTickAmount =
    profitChartCategories.length <= 1 ? 1 : Math.min(profitChartCategories.length - 1, 29)

  const profitChartMarkerSize = isSingleProfitPoint ? 4 : 0

  const profitChartValues = profitChartData.filter(value => Number.isFinite(value))
  const minProfitValue = Math.min(...profitChartValues, 0)
  const maxProfitValue = Math.max(...profitChartValues, 0)
  const profitRange = maxProfitValue - minProfitValue
  const profitPadding = Math.max(profitRange * 0.28, maxProfitValue * 0.1, 100)
  const profitChartMin = Math.max(0, Math.floor((minProfitValue - profitPadding) / 100) * 100)
  const profitChartMax = Math.max(100, Math.ceil((maxProfitValue + profitPadding) / 100) * 100)

  const handleFilterChange = (field: keyof ReportFilters, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }))
  }

  const handleProductosSucursalChange = async (value: string) => {
    setProductosSucursal(value)
  }

  const clearFilters = () => {
    setFilters({
      desde: lastMonth,
      hasta: today,
      comprobante: 'todos',
      metodoPago: 'todos'
    })
  }

  const exportLatestTransactions = () => {
    // Exporta las ultimas transacciones con los mismos filtros que usa la tabla en pantalla.
    const rowsToExport = latestTransactions.map(transaction => ({
      Cliente: transaction.cliente,
      Fecha: formatTransactionDate(transaction.fecha),
      Comprobante: transaction.comprobante,
      'Metodo de pago': getPaymentMethodView(transaction.metodoPago).label,
      Monto: Number(transaction.monto.toFixed(2))
    }))

    const worksheet = XLSX.utils.json_to_sheet(rowsToExport)

    worksheet['!cols'] = [
      { wch: 24 },
      { wch: 14 },
      { wch: 38 },
      { wch: 24 },
      { wch: 14 }
    ]

    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Ultimas transacciones')
    XLSX.writeFile(workbook, `ultimas-transacciones-${today}.xlsx`)
  }

  const chartTextColor = '#6D6B77'
  const chartMutedTextColor = '#A5A3AE'
  const chartPaperColor = '#FFFFFF'

  const lineOptions: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      fontFamily: 'Public Sans, sans-serif',
      foreColor: chartTextColor,
      sparkline: { enabled: false },
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: { enabled: true },
      redrawOnParentResize: true
    },
    colors: [profitChartColor],
    dataLabels: { enabled: false },
    grid: {
      borderColor: 'rgba(47, 43, 61, 0.12)',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      padding: { left: 18, right: 34, top: 14, bottom: 8 }
    },
    markers: {
      size: profitChartMarkerSize,
      strokeWidth: 3,
      strokeColors: chartPaperColor,
      hover: { size: 6, sizeOffset: 1 }
    },
    fill: { opacity: 1 },
    stroke: { curve: 'straight', width: 3 },
    xaxis: {
      categories: profitChartCategories,
      tickAmount: profitChartTickAmount,
      tickPlacement: 'on',
      axisBorder: { show: false },
      axisTicks: { show: false },
      crosshairs: {
        show: true,
        position: 'back',
        stroke: {
          color: profitChartColor,
          width: 1,
          dashArray: 4
        }
      },
      tooltip: { enabled: false },
      labels: {
        show: true,
        rotate: 0,
        hideOverlappingLabels: false,
        showDuplicates: true,
        trim: false,
        style: {
          colors: profitChartCategories.map(() => 'rgba(47, 43, 61, 0.38)') as string[],
          fontSize: '11px'
        }
      }
    },
    yaxis: {
      show: true,
      forceNiceScale: true,
      min: profitChartMin,
      max: profitChartMax,
      tickAmount: 5,
      labels: {
        show: true,
        minWidth: 82,
        maxWidth: 82,
        offsetX: -6,
        formatter: value => currency(value),
        style: {
          colors: ['rgba(47, 43, 61, 0.38)'],
          fontSize: '11px'
        }
      }
    },
    tooltip: {
      enabled: true,
      marker: { show: false },
      x: { show: false },
      custom: ({ dataPointIndex, series }) => {
        const reportDate = profitChartTooltipDates[dataPointIndex] ?? 'N/A'
        const value = Number(series?.[0]?.[dataPointIndex] ?? 0)

        // Tooltip estilo mockup: monto arriba y fecha debajo al pasar el mouse por la linea.
        return `
          <div style="padding: 10px 14px; text-align: center; background: ${theme.palette.background.paper}; border-radius: 6px; box-shadow: 0 8px 18px rgba(47,43,61,.14);">
            <div style="font-weight: 700; color: #2F2B3D; font-size: 13px; line-height: 16px;">${currency(value)}</div>
            <div style="color: ${chartMutedTextColor}; font-size: 11px; line-height: 15px;">${reportDate}</div>
          </div>
        `
      }
    }
  }

  const donutOptions: ApexOptions = {
    labels: paymentChartLabels,
    colors: paymentChartColors,
    dataLabels: { enabled: false },
    legend: { show: false },
    stroke: { width: 0 },
    plotOptions: {
      pie: {
        donut: {
          size: '64%',
          labels: {
            show: true,
            name: {
              show: true,
              offsetY: 18,
              color: chartTextColor,
              fontSize: '13px'
            },
            value: {
              show: true,
              offsetY: -14,
              color: '#2F2B3D',
              fontSize: '22px',
              fontWeight: 700,
              formatter: () => currency(paymentSummaryTotal)
            },
            total: {
              show: true,
              label: 'Total',
              formatter: () => currency(paymentSummaryTotal)
            }
          }
        }
      }
    }
  }

  const kpis = [
    {
      title: 'Ordenes',
      value: String(financialSummary.totalOrdenes),
      icon: 'tabler-shopping-cart',
      color: theme.palette.primary.main
    },
    {
      title: 'Ventas',
      value: currency(financialSummary.ventasBrutas),
      icon: 'tabler-currency-dollar',
      color: theme.palette.success.main
    },
    {
      title: 'Transacciones',
      value: String(financialSummary.totalTransacciones),
      icon: 'tabler-receipt',
      color: theme.palette.info.main
    },
    {
      title: 'Ingresos',
      value: currency(financialSummary.ingresos),
      icon: 'tabler-trending-up',
      color: theme.palette.success.dark
    },
    {
      title: 'Ticket promedio',
      value: currency(ticketPromedio),
      icon: 'tabler-ticket',
      color: theme.palette.error.main
    }
  ]

  const financialRows = [
    {
      label: 'Ventas brutas',
      value: currency(financialSummary.ventasBrutas),
      icon: 'tabler-shopping-cart',
      color: theme.palette.primary.main,
      valueColor: theme.palette.text.primary
    },
    {
      label: 'Descuentos',
      value: `-${currency(financialSummary.descuentos)}`,
      icon: 'tabler-tag',
      color: theme.palette.error.main,
      valueColor: theme.palette.error.main
    },
    {
      label: 'ITBIS',
      value: currency(financialSummary.itbis),
      icon: 'tabler-percentage',
      color: theme.palette.info.main,
      valueColor: theme.palette.text.primary
    },
    {
      label: 'Ventas netas',
      value: currency(financialSummary.ventasNetas),
      icon: 'tabler-currency-dollar',
      color: theme.palette.success.main,
      valueColor: theme.palette.text.primary,
      strong: true
    }
  ]

  return (
    <div className='step-37 flex flex-col gap-5'>
      <Backdrop
        open={isReportLoading}
        role='status'
        aria-live='polite'
        sx={{ zIndex: currentTheme => currentTheme.zIndex.modal + 1, color: '#fff' }}
      >
        {/* Evita mostrar valores iniciales en cero como si fueran el resultado definitivo. */}
        <div className='flex flex-col items-center gap-3 rounded-lg bg-black/60 px-8 py-6'>
          <CircularProgress color='inherit' />
          <Typography color='inherit' className='font-medium'>
            Cargando reporte...
          </Typography>
        </div>
      </Backdrop>

      <Card>
        <CardContent className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5'>
          {/* Estos filtros recalculan el dashboard desde el endpoint de reportes. */}
          <TextField
            size='small'
            type='date'
            label='Desde'
            value={filters.desde}
            onChange={event => handleFilterChange('desde', event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            size='small'
            type='date'
            label='Hasta'
            value={filters.hasta}
            onChange={event => handleFilterChange('hasta', event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Select
            size='small'
            value={filters.comprobante}
            onChange={(event: SelectChangeEvent) => handleFilterChange('comprobante', event.target.value)}
          >
            <MenuItem value='todos'>Comprobante: todos</MenuItem>
            <MenuItem value='Factura de consumo'>Factura de consumo</MenuItem>
            <MenuItem value='Factura de credito fiscal'>Factura de credito fiscal</MenuItem>
          </Select>
          <Select
            size='small'
            value={filters.metodoPago}
            onChange={(event: SelectChangeEvent) => handleFilterChange('metodoPago', event.target.value)}
          >
            <MenuItem value='todos'>Metodo de pago: todos</MenuItem>
            <MenuItem value='Tarjeta credito/debito'>Tarjeta credito/debito</MenuItem>
            <MenuItem value='Efectivo'>Efectivo</MenuItem>
            <MenuItem value='Transferencia'>Transferencia</MenuItem>
          </Select>
          <Button startIcon={<i className='tabler-filter-off' />} onClick={clearFilters}>
            Limpiar filtros
          </Button>
        </CardContent>
      </Card>

      <Grid container spacing={4}>
        <KpiCards items={kpis} />

        <Grid item xs={12} lg={8.2}>
          <Card className='h-full rounded-lg shadow-none'>
            <CardContent className='relative h-[300px] p-5'>
              <div className='mb-1 flex flex-wrap items-start justify-between gap-3'>
                <div>
                  <Typography variant='h5' className='font-semibold'>
                    Reporte de ingresos
                  </Typography>
                  <Typography variant='body2' color='text.secondary' className='text-xs'>
                    Evolucion con el periodo seleccionado.
                  </Typography>
                </div>
              </div>

              <div className='absolute inset-x-4 bottom-4 top-[58px]'>
                <AppReactApexCharts
                  key={`profit-${profitChartCategories.join('|')}-${profitChartData.length}`}
                  type='line'
                  height='100%'
                  series={[{ name: 'Ingresos', data: profitChartData }]}
                  options={lineOptions}
                />
              </div>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={3.8}>
          <FinancialSummaryCard rows={financialRows} />
        </Grid>

        <Grid item xs={12}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Card className='h-full rounded-md shadow-none'>
                <CardContent>
                  <div className='mb-4 flex items-start justify-between gap-3'>
                    <div>
                      <Typography variant='h5' className='font-semibold'>
                        Metodos de pago
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        Distribucion de ventas por metodo de pago.
                      </Typography>
                    </div>
                    <i className='tabler-dots-vertical text-lg text-textDisabled' />
                  </div>
                  <div className='grid grid-cols-1 items-center gap-6 sm:grid-cols-[240px_1fr]'>
                    <AppReactApexCharts
                      key={`payment-${paymentChartLabels.join('|')}-${paymentChartSeries.join('|')}`}
                      type='donut'
                      height={240}
                      series={paymentChartSeries}
                      options={donutOptions}
                    />
                    <div className='flex flex-col gap-3'>
                      {paymentChartData.map(item => (
                        <div className='grid grid-cols-[1fr_auto] items-start gap-4' key={item.label}>
                          <div className='flex items-start gap-2'>
                            <span
                              className='mt-1 block size-2.5 shrink-0 rounded-full'
                              style={{ backgroundColor: item.color }}
                            />
                            <div>
                              <Typography variant='body2' color='text.primary' className='font-semibold leading-5'>
                                {item.label}
                              </Typography>
                              <Typography variant='caption' color='text.secondary' className='leading-4'>
                                {currency(item.value)}
                              </Typography>
                            </div>
                          </div>
                          <Typography variant='body2' color='text.primary' className='font-semibold leading-5'>
                            {getPercent(item.value, paymentSummaryTotal)}%
                          </Typography>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card className='h-full rounded-md shadow-none'>
                <CardContent>
                  <Typography variant='h6'>Ventas por sucursal</Typography>
                  <Typography variant='body2' color='text.secondary' className='mb-5'>
                    Distribucion de ventas por punto de venta.
                  </Typography>
                  <div className='flex flex-col gap-4'>
                    {(branchData.length ? branchData : [{ name: 'Sin datos', value: 0 }]).map(item => {
                      const max = Math.max(...branchData.map(branch => branch.value), 1)
                      const progress = Math.max((item.value / max) * 100, item.value ? 8 : 0)

                      return (
                        <div key={item.name} className='flex flex-col gap-2'>
                          <div className='flex items-center justify-between gap-3'>
                            <Typography variant='body2'>{item.name}</Typography>
                            <Typography variant='body2' color='text.primary'>
                              {currency(item.value)}
                            </Typography>
                          </div>
                          <LinearProgress variant='determinate' value={progress} className='h-2 rounded' />
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12}>
          <TopProductsTable
            products={filteredTopProducts}
            selectedBranch={productosSucursal}
            branchOptions={productBranchOptions}
            onBranchChange={value => {
              void handleProductosSucursalChange(value)
            }}
            formatCurrency={currency}
            showBranchFilter={showSucursalFilter}
          />
        </Grid>

        <Grid item xs={12}>
          <LatestTransactionsTable
            transactions={latestTransactions}
            onExport={exportLatestTransactions}
            formatCurrency={currency}
            formatDate={formatTransactionDate}
            getPaymentMethodView={getPaymentMethodView}
          />
        </Grid>
      </Grid>
    </div>
  )
}
