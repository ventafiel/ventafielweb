'use client'

import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import DistributedBarChartOrder from '@/components/E-Commerce/Reportes/Cards/DistributedBarchartOrderForReportes'
import CardStatVertical from '@/components/E-Commerce/Reportes/Cards/VerticalForReportes'
import BarChartRevenueGrowth from '@/components/E-Commerce/Reportes/Cards/BarChartRevenueGrowth'
import { EarningReportsWithTabs } from '@/components/E-Commerce/Reportes/Cards/EarningReports'
import SalesByCountries from '@/components/E-Commerce/Reportes/Cards/SalesByCountries'
import LastTransaction from '@/components/E-Commerce/Reportes/Cards/LastTransaction'
import LineAreaYearlySalesChart from '@/components/E-Commerce/Reportes/Cards/LineAreaYearlySalesChartForReportes'
import { useEffect, useState } from 'react'
import {
  GetReportsDataEcommerce,
  GetUltimasTransacciones
} from '@/libs/Ecommerce/ReportesRequestApi'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useTour } from '@reactour/tour'
import { usDollarFormatter } from '@/utils/Formatter'

const MonthMap: { [key: string]: number } = {
  January: 0,
  February: 1,
  March: 2,
  April: 3,
  May: 4,
  June: 5,
  July: 6,
  August: 7,
  September: 8,
  October: 9,
  November: 10,
  December: 11,
  Enero: 0,
  Febrero: 1,
  Marzo: 2,
  Abril: 3,
  Mayo: 4,
  Junio: 5,
  Julio: 6,
  Agosto: 7,
  Septiembre: 8,
  Octubre: 9,
  Noviembre: 10,
  Diciembre: 11
}

const defaultMonthlyData = (): number[] => Array(12).fill(0)

const getMonthIndex = (item: any, fallbackIndex: number) => {
  const rawMonth = item?.months ?? item?.month ?? item?.mes ?? item?.Month ?? item?.Mes

  if (typeof rawMonth === 'number') {
    return rawMonth >= 1 && rawMonth <= 12 ? rawMonth - 1 : fallbackIndex
  }

  if (typeof rawMonth === 'string') {
    const monthNumber = Number(rawMonth)

    if (!Number.isNaN(monthNumber) && monthNumber >= 1 && monthNumber <= 12) {
      return monthNumber - 1
    }

    return MonthMap[rawMonth] ?? fallbackIndex
  }

  return fallbackIndex
}

const getMonthlyValue = (item: any, valueKeys: string[]) => {
  const value =
    valueKeys.reduce<any>((foundValue, key) => {
      return foundValue ?? item?.[key]
    }, undefined) ?? item

  const numericValue = Number(value)

  return Number.isFinite(numericValue) ? numericValue : 0
}

const getChartData = (chartData: any, keys: string[]) => {
  const chart = keys.reduce<any>((foundChart, key) => {
    return foundChart ?? chartData?.[key]
  }, undefined)

  return chart?.data ?? chart ?? []
}

const getNumericSeries = (data: any, length?: number) => {
  const values = Array.isArray(data) ? data : Object.values(data ?? {})
  const numericValues = values.map(value => Number(value ?? 0)).map(value => (Number.isFinite(value) ? value : 0))

  return typeof length === 'number'
    ? Array.from({ length }, (_, index) => numericValues[index] ?? 0)
    : numericValues
}

const sumSeries = (data: any) => getNumericSeries(data).reduce((total, value) => total + value, 0)

const getFirstSeriesWithData = (...seriesList: any[]) => {
  return seriesList.find(series => sumSeries(series) > 0) ?? seriesList[0] ?? []
}

// Normaliza semana/mes a una cantidad fija de puntos para que ApexCharts reciba arrays completos.
const getFixedSeries = (data: any, valueKeys: string[], length: number) => {
  const values = Array.isArray(data) ? data : Object.values(data ?? {})

  if (values.every(item => typeof item === 'number')) {
    return Array.from({ length }, (_, index) => Number(values[index] ?? 0))
  }

  return values.reduce<number[]>((series, item, index) => {
    const rawIndex =
      item?.day ??
      item?.dia ??
      item?.Day ??
      item?.Dia ??
      item?.days ??
      item?.dias ??
      item?.Days ??
      item?.Dias

    const parsedIndex = Number(rawIndex)
    const seriesIndex = Number.isFinite(parsedIndex) && parsedIndex >= 1 ? parsedIndex - 1 : index

    if (seriesIndex >= 0 && seriesIndex < length) {
      series[seriesIndex] = getMonthlyValue(item, valueKeys)
    }

    return series
  }, Array(length).fill(0))
}

const normalizeMonthlySeries = (data: any, valueKeys: string[]): number[] => {
  const values = Array.isArray(data) ? data : Object.values(data ?? {})

  if (values.every(item => typeof item === 'number')) {
    return defaultMonthlyData().map((_, index) => Number(values[index] ?? 0))
  }

  return values.reduce<number[]>((months, item, index) => {
    const monthIndex = getMonthIndex(item, index)

    if (monthIndex >= 0 && monthIndex < 12) {
      months[monthIndex] = getMonthlyValue(item, valueKeys)
    }

    return months
  }, defaultMonthlyData())
}

const orderValueKeys = ['count', 'orders', 'order', 'ordenes', 'orden', 'total', 'value']

const salesValueKeys = [
  'sales',
  'sale',
  'ventas',
  'venta',
  'revenue',
  'Revenue',
  'totalSales',
  'totalSale',
  'totalVentas',
  'totalVenta',
  'montoVentas',
  'montoVenta',
  'monto',
  'total',
  'amount',
  'value'
]

const profitValueKeys = ['profit', 'profits', 'benefit', 'benefits', 'beneficio', 'beneficios', 'monto', 'total', 'amount', 'value']

// Estado inicial del Resumen de ganancias: semana pasada, mes pasado y año pasado.
const emptyEarningPeriodSeries = {
  week: [{ data: Array(7).fill(0) }],
  month: [{ data: Array(30).fill(0) }],
  year: [{ data: Array(12).fill(0) }]
}

export default function Reportes() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(36)
      localStorage.setItem('currentStep', String(36))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const parametros = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params = {
    rnc: valor.rnc,
    empresaId: valor.empresaId
  }

  const initialOrdenesSPasada = [
    { data: [0,0,0,0,0,0,0] }
  ]





  const [ordenesSPasada, SetOrdenesSPasada] = useState(initialOrdenesSPasada)
  const [totalordenesbyweek, Settotalordenesbyweek] = useState(0)
  const [ProfitPorSemana, SetProfitPorSemana] = useState([{ data: [0, 0, 0, 0, 0, 0, 0], total: 0 }]);
  const [totalTransaccionesAñoPasado, SetTotalTransaccionesAñoPasado] = useState([{ data: [0,0,0,0,0,0,0,0,0,0,0,0], total: 0 }])
  const [Transaccionesbycountry, SetTransaccionesbycountry] = useState([])

  const [ProfitReportSeries, SetProfitReportSeries] = useState(emptyEarningPeriodSeries);
  const [SalesReportSeries, SetSalesReportSeries] = useState(emptyEarningPeriodSeries);
  const [OrderReportSeries, SetOrderReportSeries] = useState(emptyEarningPeriodSeries);
  const [, SetdatosTarjeta] = useState([])
  const [totalMonto, SetTotalMonto] = useState(0);
  const [dataT, setDataT] = useState<any[]>([]);


  const fetchData = async () => {
        try {

            const response = await GetUltimasTransacciones(valor.empresaId);

            setDataT(response as any[]);

        } catch (err) {
            console.error("Error fetching data:", err);
            setDataT([]);

        }
    };


    useEffect(() => {
        fetchData();
    }
    , []);

  useEffect(() => {
    GetReportsDataEcommerce(params.empresaId).then(resp=>{


      const yearlyChartData = resp.datosOrdensbyYear.chartData

      // El resumen anual debe usar año pasado; si backend no lo envia, queda en cero.
      const earningYearlyChartData =
        resp.datosOrdensbyLastYear?.chartData ??
        resp.datosOrdenesbyLastYear?.chartData ??
        resp.datosOrdensbyYearLast?.chartData ??
        {}

      const weeklyChartData = resp.datosOrdensbyWeek.chartDataWeek
      
      // Mes pasado debe llegar como bloque propio del backend para no cortarlo desde la serie anual.
      const monthlyChartData =
        resp.datosOrdensbyMonth?.chartDataMonth ??
        resp.datosOrdensbyMonth?.chartData ??
        resp.datosOrdenesbyMonth?.chartDataMonth ??
        resp.datosOrdenesbyMonth?.chartData ??
        {}

      const profitByYearData = getChartData(earningYearlyChartData, ['profitYears', 'profitByYears', 'profitByYear', 'benefitByYears', 'beneficiosByYear'])
      const salesByYearData = getChartData(earningYearlyChartData, ['salesByYears', 'salesByYear', 'salesYears', 'ventasByYears', 'ventasByYear', 'ventasYears'])
      const orderByYearData = getChartData(earningYearlyChartData, ['orderByYear', 'orderByYears', 'ordersByYear', 'ordenesByYear'])
      const currentSalesByYearData = getChartData(yearlyChartData, ['salesByYears', 'salesByYear', 'salesYears', 'ventasByYears', 'ventasByYear', 'ventasYears'])

      // Semana Pasada: cada serie debe traer 7 posiciones, una por dia.
      const orderByWeekData = getNumericSeries(
        getChartData(weeklyChartData, ['orderByWeek', 'orderWeek', 'ordersByWeek', 'ordenesByWeek']),
        7
      )

      const salesByWeekData = getNumericSeries(
        getChartData(weeklyChartData, ['salesByWeek', 'salesWeek', 'salesWeeks', 'ventasByWeek', 'ventasWeek']),
        7
      )
      
      const profitByWeekData = getNumericSeries(
        getChartData(weeklyChartData, ['profitByWeek', 'profitWeek', 'profitYears', 'benefitByWeek', 'beneficiosByWeek']),
        7
      )

      // Mes Pasado: cada serie debe traer los dias del mes anterior.
      const orderByMonthData = getFixedSeries(
        getChartData(monthlyChartData, ['orderByMonth', 'orderMonth', 'ordersByMonth', 'ordenesByMonth']),
        orderValueKeys,
        30
      )

      const salesByMonthData = getFixedSeries(
        getChartData(monthlyChartData, ['salesByMonth', 'salesMonth', 'ventasByMonth', 'ventasMonth']),
        salesValueKeys,
        30
      )

      const profitByMonthData = getFixedSeries(
        getChartData(monthlyChartData, ['profitByMonth', 'profitMonth', 'benefitByMonth', 'beneficiosByMonth']),
        profitValueKeys,
        30
      )

      const formattedData = [{ data: orderByWeekData }];
      const formattedDataProfitPorYear = [{ data: normalizeMonthlySeries(profitByYearData, profitValueKeys) }];
      const formattedDataSalesPorYear = [{ data: normalizeMonthlySeries(salesByYearData, salesValueKeys) }];
      const formattedDataOrderPorYear = [{ data: normalizeMonthlySeries(orderByYearData, orderValueKeys) }];

      // Estas tres estructuras alimentan los tabs orders/sales/profit del informe de ganancias.
      const formattedDataProfitReport = {
        week: [{ data: profitByWeekData }],
        month: [{ data: profitByMonthData }],
        year: formattedDataProfitPorYear
      };

      const formattedDataSalesReport = {
        week: [{ data: salesByWeekData }],
        month: [{ data: salesByMonthData }],
        year: formattedDataSalesPorYear
      };

      const formattedDataOrderReport = {
        week: [{ data: orderByWeekData }],
        month: [{ data: orderByMonthData }],
        year: formattedDataOrderPorYear
      };
      
      const sum = sumSeries(orderByWeekData);
      const yearlyTransactionsRawData = getChartData(yearlyChartData, ['transationThisYerar', 'transactionThisYear', 'transactionsThisYear', 'transaccionesThisYear'])
      
      const yearlyTransactionsData = normalizeMonthlySeries(
        getFirstSeriesWithData(yearlyTransactionsRawData, currentSalesByYearData),
        salesValueKeys
      )


      const formattedDatatransaction = [{
        data: yearlyTransactionsData,
        total: yearlyTransactionsData.reduce((total: number, value: number) => total + value, 0)
      }];
  
      const formattedDataProfit = [{
      
        data: profitByWeekData,
       
        total: sumSeries(profitByWeekData)
      
      }];

      Settotalordenesbyweek(sum)
      SetOrdenesSPasada(formattedData);
      SetTotalTransaccionesAñoPasado(formattedDatatransaction)
      SetProfitPorSemana(formattedDataProfit)
      SetTransaccionesbycountry(resp.datosOrdenbyCountries)
      
      SetProfitReportSeries(formattedDataProfitReport)
      SetSalesReportSeries(formattedDataSalesReport)
      SetOrderReportSeries(formattedDataOrderReport)
      SetdatosTarjeta(resp.transationReport)

 
      const totalMontoCalculado =
        sumSeries(salesByWeekData) ||
        resp.transationReport.reduce((total: number, transaccion: any) => {
          return total + Number(transaccion.monto ?? transaccion.total ?? 0); 
        }, 0);

      SetTotalMonto(totalMontoCalculado); 
      

    })

  }, [])

  const theme = useTheme()



  
    const tabData: any[] = [
    {

      type: 'orders',
      avatarIcon: 'tabler-shopping-cart',
      series: OrderReportSeries
    },
    {

      type: 'sales',
      avatarIcon: 'tabler-chart-bar',
      series: SalesReportSeries
    },
    {

      type: 'profit',
      avatarIcon: 'tabler-currency-dollar',
      series: ProfitReportSeries
    }
  ]

  

  const formattedTransactions: any = dataT.map((transaccion: any) => ({
    monto: transaccion.total == null ? 0 : transaccion.total,
    status: transaccion.status,
    fecha: transaccion.fecha,
    cliente: transaccion.cliente == null ? 'N/A' : transaccion.cliente,
    nombre_tarjeta: transaccion.ordenId == null ? '0' : transaccion.ordenId,
    imgName:transaccion.banderaUrl
    
  }))

  return (
    <div className='step-37'>
      <div className='flex'>
        <Grid container spacing={4}>
          <Grid item xs={2}>
            <DistributedBarChartOrder
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Ordenes}
              subheader={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              Total={String(totalordenesbyweek) }
              Porcertanje=''
              series={ordenesSPasada}
              actionSelectedColor={theme.palette.action.selected}
              height='240px'
            />
          </Grid>
          <Grid item xs={2}>
            <LineAreaYearlySalesChart
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Transacciones}
              subheader={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.AñoPasado}
              TotalString={String(usDollarFormatter.format(totalTransaccionesAñoPasado[0].total)) }
              series={[{ data: totalTransaccionesAñoPasado[0].data }]} 
              height='240px'
            />
          </Grid>
          <Grid item xs={2}>
            <CardStatVertical
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Beneficiototal}
              subtitle={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              stats={String(usDollarFormatter.format(ProfitPorSemana[0].total)) }
              avatarColor='error'
              avatarIcon='tabler-users-group'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipColor='error'
              chipVariant='tonal'
              size={`h-[240px]`}
            />
          </Grid>
          <Grid item xs={2}>
            <CardStatVertical
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.TotalTransacciones}
              subtitle={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              stats={String(usDollarFormatter.format(totalMonto)) }
              avatarColor='error'
              avatarIcon='tabler-users-group'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipColor='error'
              chipVariant='tonal'
              size={` h-[240px]`}

            />
          </Grid>
          <Grid item>
          <BarChartRevenueGrowth 
              total={String(usDollarFormatter.format(ProfitPorSemana[0].total)) }

            series={[{ data: ProfitPorSemana[0].data }]} 
            />
          </Grid>
          <Grid container spacing={4} className='ml-[2.3px] mt-2'>
            <Grid item xs={8}>
              <EarningReportsWithTabs tabData={tabData} />
            </Grid>
            <Grid item>
              <SalesByCountries data={Transaccionesbycountry} />
            </Grid>
          </Grid>
          <Grid container className='mt-4 ml-[14px]'>
            <Grid item xs={12}>
              <LastTransaction data={formattedTransactions} />
            </Grid>
          </Grid>
        </Grid>
      </div>
    </div>
  )
}
