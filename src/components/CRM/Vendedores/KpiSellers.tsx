'use client'

import { useId, useMemo, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Snackbar from '@mui/material/Snackbar'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Tooltip from '@mui/material/Tooltip'

import CustomTextField from '@core/components/mui/TextField'
import { GetFilterVendedorBySupervisorId, GetKpiVentas } from '@/libs/CRMApi/VendedoresRequest'
import {
  comparisonKpiMonths,

  // DEMO_KPI_SELLERS,
  KPI_METRICS,
  KPI_MONTHS,
  KPI_PERIODS,
  percentageChange,
  selectedKpiMonths,
  summarizeSellerKpis,
  devolviendoMetricasDeNegociaciones
} from './kpiSellersData'
import type {
  KpiComparison,
  KpiMetric,
  KpiPeriod,
  SellerKpiActivity,
  SellerKpiData,
  SellerKpiMonth,
  KpiVentaType

} from './kpiSellersData'
import {
  FUNNEL_COLORS,
  GoalGauge,
  KpiBarChart,
  kpiMoney,
  kpiNumber,
  MonthlyKpiChart,
  PerformanceSparkline,
  SalesFunnel
} from './KpiSellersCharts'
import styles from './KpiSellers.module.css'
import type { SellerForKpiType, SellerType } from '@/types/apps/CRM/VendedoresTableTypes'

type KpiTab = 'overview' | 'seller' | 'stage' | 'product' | 'trends' | 'comparison'

// type Summary = ReturnType<typeof summarizeSellerKpis>

type Summary = {
    year: number;
     month: number;
    target: number;
    sales: number;
    negotiations: number;
    won: number;
    cycleWeighted: number;
    prospects: number;
    qualified: number;
    proposals: number;
    achievement: number;
    closing: number;
    ticket: number;
    cycle: number;
}

// type Props = { sellers?: SellerKpiData[] }

const TABS: { value: KpiTab; label: string; icon: string }[] = [
  { value: 'overview', label: 'Desempeño General', icon: 'tabler-chart-bar' },
  { value: 'seller', label: 'Por Vendedor', icon: 'tabler-user' },
  { value: 'stage', label: 'Por Etapa', icon: 'tabler-stack-2' },
  { value: 'product', label: 'Por Producto', icon: 'tabler-package' },
  { value: 'trends', label: 'Tendencias', icon: 'tabler-trending-up' },
  { value: 'comparison', label: 'Comparativo', icon: 'tabler-layout-columns' }
]
const ACTIVITY_ICONS = {
  deal: 'tabler-handshake',
  meeting: 'tabler-calendar-event',
  proposal: 'tabler-file-description'
}
const STAGES = ['Prospecto', 'Calificado', 'Propuesta', 'Negociación', 'Cierre']
const COLUMN_DEFINITIONS: {
  key: keyof Summary
  label: string
  metric: KpiMetric
  format: (value: number) => ReactNode
}[] = [
  { key: 'target', label: 'Meta (USD)', metric: 'achievement', format: kpiNumber },
  { key: 'sales', label: 'Ventas (USD)', metric: 'sales', format: kpiNumber },
  { key: 'achievement', label: 'Cumplimiento', metric: 'achievement', format: value => <Achievement value={value} /> },
  { key: 'negotiations', label: 'Negociaciones', metric: 'negotiations', format: kpiNumber },
  { key: 'closing', label: 'Tasa de cierre', metric: 'closing', format: value => `${kpiNumber(value, 1)}%` },
  { key: 'ticket', label: 'Ticket prom.', metric: 'ticket', format: kpiNumber },
  { key: 'cycle', label: 'Ciclo (días)', metric: 'cycle', format: kpiNumber }
]

function Achievement({ value }: { value: number }) {
  return <span className={`${styles.achievementCell} ${value < 100 ? styles.warning : ''}`}>{kpiNumber(value)}%</span>
}

const Info = ({ text }: { text: string }) => (
  <Tooltip title={text} arrow>
    <button type='button' className={styles.infoButton} aria-label={text}>
      <i className='tabler-info-circle' aria-hidden />
    </button>
  </Tooltip>
)

const Delta = ({ value, unit = '%', inverse = false }: { value: number | null; unit?: string; inverse?: boolean }) => {
  if (value === null) return null
  const positive = inverse ? value <= 0 : value >= 0

  return (
    <span className={`${styles.delta} ${!positive ? styles.deltaNegative : ''}`}>
      {value > 0 ? '+' : ''}
      {kpiNumber(value, unit === 'días' ? 0 : 1)}
      {unit === '%' ? '%' : ` ${unit}`}
    </span>
  )
}

const PanelTitle = ({ children, info, action }: { children: ReactNode; info?: string; action?: ReactNode }) => (
  <div className={styles.panelHeading}>
    <div className={styles.titleInfo}>
      <h2>{children}</h2>
      {info && <Info text={info} />}
    </div>
    {action}
  </div>
)

const initials = (name: string) =>
  typeof name === 'string' && name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
const periodLabel = (period: KpiPeriod, year: number) =>
  `${KPI_PERIODS.find(option => option.value === period)!.label} ${year}`
const activityDate = (value: string) =>
  `${Number(value.slice(8, 10))} ${KPI_MONTHS[Number(value.slice(5, 7)) - 1].toLowerCase()} · ${value.slice(11, 16)}`
const columnsFor = (metric: KpiMetric) =>
  COLUMN_DEFINITIONS.filter(
    column => metric === 'all' || ['target', 'sales', 'achievement'].includes(column.key) || column.metric === metric
  )

const ActivityItem = ({ activity, onClick }: { activity: SellerKpiActivity; onClick: () => void }) => (
  <button type='button' className={styles.activity} onClick={onClick}>
    <span className={styles.iconTile}>
      <i className={ACTIVITY_ICONS[activity.type]} aria-hidden />
    </span>
    <span className={styles.activityText}>
      <strong>{activity.title}</strong>
      <small>
        {activity.description}
        {activity.amount !== undefined && ` – ${kpiMoney(activity.amount)}`}
      </small>
    </span>
    <span className={styles.activityTime}>
      {activityDate(activity.date)}
      <i className='tabler-chevron-right' aria-hidden />
    </span>
  </button>
)
const setTotalSumatory = (sum : Summary[]): Summary => {
  const total = sum.reduce(
    (result, row) => ({
      year: result.year + row.year,
      month: result.month + row.month,
      target: result.target + row.target,
      sales: result.sales + row.sales,
      negotiations: result.negotiations + row.negotiations,
      won: result.won + row.won,
      cycleWeighted: result.cycleWeighted + row.cycleWeighted,
      prospects: result.prospects + row.prospects,
      qualified: result.qualified + row.qualified,
      proposals: result.proposals + row.proposals,
      achievement: result.achievement + row.achievement,
      closing: result.closing + row.closing,
      ticket: result.ticket + row.ticket,
      cycle: result.cycle + row.cycle
    }),{
      year: 0,
      month: 0,
      target: 0,
      sales: 0,
      negotiations: 0,
      won: 0,
      cycleWeighted: 0,
      prospects: 0,
      qualified: 0,
      proposals: 0,
      achievement: 0,
      closing: 0,
      ticket: 0,
      cycle: 0
    }
  );

return total;
}

const suppliedSellers = {};

const KpiSellers = (/*{ sellers: suppliedSellers }: Props = {}*/) => {
  const [sellers, setSellers] = useState<SellerKpiData[]>([]); // suppliedSellers ?? DEMO_KPI_SELLERS
  const [sellerId, setSellerId] = useState<string>('')
  const seller = useMemo(() => sellers.find(item => item.id === sellerId), [sellers, sellerId])
  const [summary, setSummary] = useState<Summary[]>([]);
  const [summaryTotal, setSummaryTotal] = useState<Summary>({
    year: 0,
    month: 0,
    target: 0,
    sales: 0,
    negotiations: 0,
    won: 0,
    cycleWeighted: 0,
    prospects: 0,
    qualified: 0,
    proposals: 0,
    achievement: 0,
    closing: 0,
    ticket: 0,
    cycle: 0
});
  const [kpiVentas, setKpiVentas] = useState<SellerKpiMonth[]>();
  const [tab, setTab] = useState<KpiTab>('seller')
  const [period, setPeriod] = useState<KpiPeriod>('year')
  const [comparison, setComparison] = useState<KpiComparison>('previous-year')
  const [metric, setMetric] = useState<KpiMetric>('all')
  const [filtersVisible, setFiltersVisible] = useState(true)
  const [periodAnchor, setPeriodAnchor] = useState<HTMLElement | null>(null)
  const [activityDetail, setActivityDetail] = useState<SellerKpiActivity | 'all' | null>(null)
  const [exporting, setExporting] = useState(false)
  const [notice, setNotice] = useState<{ message: string; severity: 'success' | 'error' } | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const loadSellers = async () => {

    const params = {
      sellerId: 0,
      controller: controller
    }

    await GetFilterVendedorBySupervisorId(params)
      .then(response => {
        if (!controller.signal.aborted && Array.isArray(response)) {

          const usuarios: SellerType[] = response;

          // if (moduleFrom === "App" && isProgramerOrDesigner === true) {
          //   usuarios = response.filter(resp => resp.rolid === 1 || resp.rolid === 13 || resp.rolid === 14)
          // }

          const usuariosUnicos = usuarios.filter(
            (usuario, index, self) =>
              index === self.findIndex((u) => u.usuarioid === usuario.usuarioid)
          );

          const sellersForFilter:SellerForKpiType[] = [];

          usuariosUnicos.forEach(usuario => {

            const newUsuario:SellerForKpiType = {
              id : usuario.sellerId.toString(),
              name : usuario.nombre,
              avatar : usuario.foto ?? "",
              factor : usuario.usuarioid ?? 0
            };

            sellersForFilter.push(newUsuario)
          })

          // console.log("vendedores usuariosUnicos: ", usuariosUnicos)
          // console.log("vendedores sellersForFilter: ", sellersForFilter)

          const sellersProcessed:SellerKpiData[] = devolviendoMetricasDeNegociaciones(sellersForFilter);

          setSellers(sellersProcessed)
          setSellerId(current =>
            sellersProcessed.some(item => item.id === current) ? current : sellersProcessed[0]?.id ?? ''
          )


          // setSeller(sellers.find(item => item.id === sellerId) ?? sellers[0])
        }
      })

    }
    void loadSellers().catch(() => {
      if (!controller.signal.aborted) setNotice({ message: 'No se pudo cargar la lista de vendedores.', severity: 'error' })
    })

return () => controller.abort()
  }, [])

  const sellerYear = seller?.year

  useEffect(() => {
    const controller = new AbortController()
    setSummary([])
    setKpiVentas([])
    if (!sellerId || sellerYear === undefined) return () => controller.abort()

    const loadKpis = async () => {
    const constparams = {
      codigoVendedor: sellerId,
      year: sellerYear,
      controller: controller
    }

    await GetKpiVentas(constparams).then((resp : KpiVentaType[] )=> {
      if (controller.signal.aborted) return
      if (!Array.isArray(resp)) throw new Error('Respuesta de KPI inválida')

        // console.log("respuesta kpi de ventas: ", resp)

      const sum: Summary[] = [];
      const sum2: SellerKpiMonth[] = [];

      resp.forEach(kpi => {
        const month:Summary = {
            year: sellerYear,
            month: kpi.mesNumber,
            target: kpi.metas,
            sales: kpi.ventas,
            negotiations: kpi.negociaciones,
            won: kpi.ganadas,
            cycleWeighted: 0,
            prospects: kpi.prospectos,
            qualified: kpi.calificados,
            proposals: kpi.propuestas,
            achievement: kpi.cumplimiento,
            closing: kpi.tasaCierre,
            ticket: kpi.ticketProm,
            cycle: kpi.ciclo
        }

        const amount = Math.round( 100) * 100
        const ventaFiel = Math.round(amount * 0.48)
        const crm = Math.round(amount * 0.3)

        const kpi2:SellerKpiMonth  = {
          month: kpi.mesNumber,
          target: kpi.metas,
          sales: kpi.ventas,
          negotiations: kpi.negociaciones,
          won: kpi.ganadas,
          cycleDays: kpi.ciclo,
          prospects: kpi.prospectos,
          qualified: kpi.calificados,
          proposals: kpi.propuestas,
          products: [
            { name: 'VentaFiel', sales: ventaFiel },
            { name: 'CRM', sales: crm },
            { name: 'MagyTrack', sales: amount - ventaFiel - crm }
          ]
        }

        sum.push(month);
        sum2.push(kpi2)
      })

      // console.log("sum: ",sum)
      // console.log("sum2: ", sum2)
      setSummary(sum);

      setKpiVentas(sum2);
    });

    }
    void loadKpis().catch(() => {
      if (!controller.signal.aborted) setNotice({ message: 'No se pudieron cargar los KPI del vendedor.', severity: 'error' })
    })

return () => controller.abort()
  }, [sellerId, sellerYear])

  useEffect(() => {

    // console.log("pasando summary: ", summary)

    setSummaryTotal(setTotalSumatory(summary))
  }, [summary])

  const panelId = useId()
  const rows = useMemo(() =>
    selectedKpiMonths(seller?.months ?? [], period)
  , [seller, period])
  const previousRows = useMemo(

    () => {
      if(!seller || Object.keys(seller).length === 0 ) {
        return [];
      }

      return seller ? comparisonKpiMonths(seller, period, comparison) : []},
    [seller, period, comparison]
  )

  // const summary = useMemo(() => summarizeSellerKpis(rows), [rows])
  const previous = useMemo(() => summarizeSellerKpis(previousRows), [previousRows])
  const team = useMemo(
    () => {
      if(!Array.isArray(sellers) || sellers.length === 0) {
        return [];
      }

      return sellers
        .filter(item => item.year === seller?.year)
        .map(item => ({
          seller: item,
          summary: summarizeSellerKpis(selectedKpiMonths(item.months, period)),
          previous: summarizeSellerKpis(comparisonKpiMonths(item, period, comparison))
        }))
        .sort((a, b) => b.summary.sales - a.summary.sales)},
    [sellers, seller?.year, period, comparison]
  )
  const products = useMemo(() => {
    const totals = new Map<string, number>()

    rows.forEach(row =>
      row.products.forEach(product => totals.set(product.name, (totals.get(product.name) ?? 0) + product.sales))
    )

    return [...totals.entries()].map(([name, sales]) => ({ name, sales })).sort((a, b) => b.sales - a.sales)
  }, [rows])
  const activities = useMemo(
    () => {
      if(!seller || Object.keys(seller).length === 0) {
        return [];
      }

      return seller?.activities
        .filter(activity => {
          const selected = KPI_PERIODS.find(option => option.value === period)!.months

          return (
            Number(activity.date.slice(0, 4)) === seller.year && selected.includes(Number(activity.date.slice(5, 7)))
          )
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) ?? []},
    [seller, period]
  )



  if (!seller)
    return (
      <section className={styles.dashboard}>
        <h1>KPI de Ventas</h1>
        <div className={styles.empty}>No hay información de vendedores para mostrar.</div>
      </section>
    )



  const compare = comparison !== 'none' && previousRows.length > 0
  const growth = compare ? percentageChange(summaryTotal.sales, previous.sales) : null
  const comparisonLabel = comparison === 'previous-year' ? 'Año anterior' : 'Periodo anterior'
  const funnel = [summaryTotal.prospects, summaryTotal.qualified, summaryTotal.proposals, summaryTotal.negotiations, summaryTotal.won]
  const tableTitle = tab === 'trends' ? 'Evolución de resultados por mes' : 'Evolución mensual del vendedor'
  const chartTitle = ['all', 'sales'].includes(metric)
    ? 'Ventas vs. Meta (acumulado)'
    : KPI_METRICS.find(option => option.value === metric)!.label
  const sellerMetrics = [
    {
      label: 'Ticket promedio',
      icon: 'tabler-coins',
      value: kpiMoney(summaryTotal.ticket),
      delta: compare ? percentageChange(summaryTotal.ticket, previous.ticket) : null,
      unit: '%'
    },
    {
      label: 'Tasa de cierre',
      icon: 'tabler-filter',
      value: `${kpiNumber(summaryTotal.closing, 1)}%`,
      delta: compare ? summaryTotal.closing - previous.closing : null,
      unit: 'pp'
    },
    {
      label: 'Ciclo de venta',
      icon: 'tabler-calendar-time',
      value: `${kpiNumber(summaryTotal.cycle)} días`,
      delta: compare ? summaryTotal.cycle - previous.cycle : null,
      unit: 'días',
      inverse: true
    },
    {
      label: 'Negociaciones',
      icon: 'tabler-handshake',
      value: kpiNumber(summaryTotal.negotiations),
      delta: compare ? percentageChange(summaryTotal.negotiations, previous.negotiations) : null,
      unit: '%'
    }
  ]
  const stats: { metric: KpiMetric; icon: string; value: string; label: string; highlight?: boolean }[] = [
    {
      metric: 'achievement',
      icon: 'tabler-target-arrow',
      value: kpiMoney(summaryTotal.target),
      label: period === 'year' ? 'Meta anual' : 'Meta del periodo'
    },
    { metric: 'sales', icon: 'tabler-coins', value: kpiMoney(summaryTotal.sales), label: 'Ventas (cerradas)' },
    {
      metric: 'achievement',
      icon: 'tabler-trophy',
      value: `${kpiNumber(summaryTotal.achievement)}%`,
      label: 'Cumplimiento',
      highlight: true
    },
    {
      metric: 'negotiations',
      icon: 'tabler-handshake',
      value: kpiNumber(summaryTotal.negotiations),
      label: 'Negociaciones'
    },
    { metric: 'closing', icon: 'tabler-filter', value: `${kpiNumber(summaryTotal.closing, 1)}%`, label: 'Tasa de cierre' },
    {
      metric: 'cycle',
      icon: 'tabler-calendar-event',
      value: `${kpiNumber(summaryTotal.cycle)} días`,
      label: 'Ciclo de venta prom.'
    }
  ]

const  summarizeSellerKpis2 = (mes: number):Summary => {
  return summary.filter(sum => sum.month === mes)[0];
}


const MonthlyTable = ({ rows, metric }: { rows: SellerKpiMonth[]; metric: KpiMetric }) => {
  const columns = columnsFor(metric)
  const total = summaryTotal;

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <caption className='sr-only'>Evolución mensual y totales del vendedor en el periodo seleccionado</caption>
        <thead>
          <tr>
            <th scope='col'>Mes</th>
            {columns.map(column => (
              <th key={column.key} scope='col'>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const summary = summarizeSellerKpis2(row.month)  //summarizeSellerKpis([row])

            return (
              <tr key={row.month}>
                <td>{KPI_MONTHS[row.month - 1]}</td>
                {columns.map(column => (
                  <td key={column.key}>{column.format(summary[column.key])}</td>
                ))}
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            {columns.map(column => (
              <td key={column.key}>{column.format(total[column.key])}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}


  const exportReport = async () => {
    setExporting(true)

    try {
      const XLSX = await import('xlsx')
      const report = rows.map(row => {
        const values = summarizeSellerKpis2(row.month) // summarizeSellerKpis([row])

        return Object.fromEntries([
          ['Mes', KPI_MONTHS[row.month - 1]],
          ...columnsFor(metric).map(column => [column.label, Math.round(values[column.key] * 100) / 100])
        ])
      })
      report.push(
        Object.fromEntries([
          ['Mes', 'Total'],
          ...columnsFor(metric).map(column => [column.label, Math.round(summaryTotal[column.key] * 100) / 100])
        ])
      )
      const sheet = XLSX.utils.json_to_sheet(report)

      sheet['!cols'] = [{ wch: 12 }, ...columnsFor(metric).map(() => ({ wch: 20 }))]
      const workbook = XLSX.utils.book_new()

      XLSX.utils.book_append_sheet(workbook, sheet, 'Evolución mensual')
      const context = XLSX.utils.aoa_to_sheet([
        ['KPI de Ventas'],
        ['Vendedor', seller.name],
        ['Periodo', periodLabel(period, seller.year)],
        ['Comparación', comparison === 'none' ? 'Sin comparación' : comparisonLabel],
        ['Origen', suppliedSellers ? 'Datos proporcionados' : 'Datos de ejemplo'],
        ['Moneda', 'USD'],
        ['Ticket promedio', 'Ventas / negociaciones ganadas'],
        ['Ciclo de venta', 'Promedio ponderado por cierres']
      ])

      context['!cols'] = [{ wch: 22 }, { wch: 45 }]
      XLSX.utils.book_append_sheet(workbook, context, 'Información')
      XLSX.writeFile(workbook, `KPI_${seller.id.replace(/[^a-zA-Z0-9_-]/g, '_')}_${seller.year}_${period}.xlsx`)
      setNotice({ message: 'Reporte de KPI exportado correctamente.', severity: 'success' })
    } catch {
      setNotice({ message: 'No se pudo exportar el reporte. Inténtalo nuevamente.', severity: 'error' })
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className={styles.dashboard} aria-label='Panel de KPI de ventas'>
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.headingIcon}>
            <i className='tabler-chart-infographic' aria-hidden />
          </span>
          <div>
            <h1>KPI de Ventas</h1>
            <p>Seguimiento de resultados, cumplimiento de metas y desempeño del equipo comercial</p>
          </div>
        </div>
        <div className={styles.headerActions}>
          {!suppliedSellers && (
            <Chip label='Datos de ejemplo' size='small' variant='outlined' className={styles.demoChip} />
          )}
          <Button
            variant='outlined'
            className={styles.periodButton}
            startIcon={<i className='tabler-calendar-event' />}
            endIcon={<i className='tabler-chevron-down' />}
            aria-haspopup='menu'
            aria-expanded={!!periodAnchor}
            onClick={event => setPeriodAnchor(event.currentTarget)}
          >
            {periodLabel(period, seller.year)}
          </Button>
          <Tooltip title={filtersVisible ? 'Ocultar filtros' : 'Mostrar filtros'}>
            <IconButton
              size='small'
              aria-label={filtersVisible ? 'Ocultar filtros' : 'Mostrar filtros'}
              aria-expanded={filtersVisible}
              onClick={() => setFiltersVisible(value => !value)}
            >
              <i className='tabler-filter' />
            </IconButton>
          </Tooltip>
        </div>
      </header>

      <Tabs
        value={tab}
        onChange={(_, value: KpiTab) => setTab(value)}
        variant='scrollable'
        scrollButtons='auto'
        className={styles.tabs}
        aria-label='Secciones de KPI de ventas'
      >
        {TABS.map(item => (
          <Tab
            key={item.value}
            value={item.value}
            label={item.label}
            icon={<i className={item.icon} />}
            iconPosition='start'
            className={styles.tab}
            id={`${panelId}-${item.value}`}
            aria-controls={`${panelId}-content`}
          />
        ))}
      </Tabs>

      {filtersVisible && (
        <div className={styles.filters}>
          <CustomTextField
            label='Vendedor'
            select
            fullWidth
            value={sellerId}
            onChange={event => {
              setSellerId(event.target.value)
              setActivityDetail(null)
            }}
            SelectProps={{
              renderValue: () => (
                <span className={styles.sellerOption}>
                  <Avatar src={seller.avatar} sx={{ width: 22, height: 22, fontSize: 10 }}>
                    {initials(seller.name)}
                  </Avatar>
                  {seller.name}
                </span>
              )
            }}
          >
            {sellers.map(item => (
              <MenuItem key={item.id} value={item.id} className={styles.sellerOption}>
                <Avatar src={item.avatar} sx={{ width: 23, height: 23, fontSize: 10 }}>
                  {initials(item.name)}
                </Avatar>
                {item.name}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            label='Periodo'
            select
            fullWidth
            value={period}
            onChange={event => setPeriod(event.target.value as KpiPeriod)}
            InputProps={{
              startAdornment: <i className='tabler-calendar-event' style={{ fontSize: 17, marginRight: 7 }} />
            }}
          >
            {KPI_PERIODS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label} {seller.year}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            label='Comparar con'
            select
            fullWidth
            value={comparison}
            onChange={event => setComparison(event.target.value as KpiComparison)}
          >
            <MenuItem value='previous-year'>Año anterior</MenuItem>
            <MenuItem value='previous-period'>Periodo anterior</MenuItem>
            <MenuItem value='none'>Sin comparación</MenuItem>
          </CustomTextField>
          <CustomTextField
            label='KPI'
            select
            fullWidth
            value={metric}
            onChange={event => setMetric(event.target.value as KpiMetric)}
          >
            {KPI_METRICS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </CustomTextField>
          <Button
            variant='outlined'
            className={styles.exportButton}
            disabled={exporting || !rows.length}
            onClick={exportReport}
            startIcon={<i className='tabler-download' />}
          >
            {exporting ? 'Exportando…' : 'Exportar'}
          </Button>
        </div>
      )}

      <div className={styles.summary}>
        <div className={`${styles.panel} ${styles.profile}`}>
          <Avatar
            src={seller.avatar}
            alt={seller.name}
            sx={{ width: 56, height: 56, bgcolor: '#eee5ff', color: '#7524ff', fontSize: 19 }}
          >
            {initials(seller.name)}
          </Avatar>
          <div className={styles.profileDetails}>
            <strong>{seller.name}</strong>
            <small>{seller.role}</small>
            <span className={`${styles.activeBadge} ${!seller.active ? styles.inactiveBadge : ''}`}>
              {seller.active ? 'Activo' : 'Inactivo'}
            </span>
          </div>
        </div>
        <div className={`${styles.panel} ${styles.stats}`}>
          {stats.map((stat, index) => (
            <button
              type='button'
              key={`${stat.label}-${index}`}
              className={`${styles.stat} ${metric === stat.metric ? styles.selectedStat : ''}`}
              aria-pressed={metric === stat.metric}
              onClick={() => setMetric(value => (value === stat.metric ? 'all' : stat.metric))}
            >
              <span className={`${styles.iconTile} ${stat.highlight ? styles.goldIcon : ''}`}>
                <i className={stat.icon} aria-hidden />
              </span>
              <span>
                <strong
                  className={`${styles.statValue} ${stat.highlight && summaryTotal.achievement >= 100 ? styles.green : ''}`}
                >
                  {stat.value}
                </strong>
                <small className={styles.statLabel}>{stat.label}</small>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div role='tabpanel' id={`${panelId}-content`} aria-labelledby={`${panelId}-${tab}`}>
        {['seller', 'trends'].includes(tab) && (
          <>
            <div className={styles.panels}>
              <article className={styles.panel}>
                <PanelTitle info='Ventas cerradas divididas entre la meta del periodo. El medidor muestra hasta un 150%.'>
                  Cumplimiento de meta
                </PanelTitle>
                <GoalGauge sales={summaryTotal.sales} target={summaryTotal.target} />
                <div className={styles.gaugeFooter}>
                  <span className={`${styles.achievementBadge} ${summaryTotal.achievement < 100 ? styles.warning : ''}`}>
                    <i className={summaryTotal.achievement >= 100 ? 'tabler-trophy-filled' : 'tabler-target-arrow'} />
                    {summaryTotal.achievement >= 100 ? 'Meta superada' : 'Meta en progreso'}{' '}
                    {summaryTotal.achievement >= 100 ? '+' : ''}
                    {kpiNumber(summaryTotal.achievement >= 100 ? summaryTotal.achievement - 100 : summaryTotal.achievement)}%
                  </span>
                </div>
              </article>
              <article className={styles.panel}>
                <PanelTitle>Embudo de ventas ({summaryTotal.negotiations})</PanelTitle>
                <div className={styles.funnelBody}>
                  <SalesFunnel values={funnel} />
                  <div className={styles.funnelLegend}>
                    {STAGES.map((stage, index) => (
                      <div key={stage} className={styles.funnelItem}>
                        <span className={styles.dot} style={{ background: FUNNEL_COLORS[index] }} />
                        <span>{stage}</span>
                        <strong>{kpiNumber(funnel[index])}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
              <article className={`${styles.panel} ${styles.linePanel}`}>
                <PanelTitle
                  info='Las ventas y la meta se acumulan mes a mes dentro del periodo seleccionado.'
                  action={
                    ['all', 'sales'].includes(metric) && summaryTotal.target > 0 ? (
                      <Delta value={summaryTotal.achievement - 100} unit='% vs. meta' />
                    ) : undefined
                  }
                >
                  {chartTitle}
                </PanelTitle>
                <MonthlyKpiChart
                  rows={rows}
                  comparisonRows={previousRows}
                  metric={metric}
                  comparisonLabel={comparisonLabel}
                />
              </article>
              <article className={`${styles.panel} ${styles.kpiPanel}`}>
                <PanelTitle>Principales KPIs del vendedor</PanelTitle>
                <div className={styles.kpiList}>
                  {sellerMetrics.map(item => (
                    <div key={item.label} className={styles.kpiRow}>
                      <span className={styles.iconTile}>
                        <i className={item.icon} aria-hidden />
                      </span>
                      <span className={styles.kpiRowLabel}>{item.label}</span>
                      <strong>{item.value}</strong>
                      <Delta value={item.delta} unit={item.unit} inverse={item.inverse} />
                    </div>
                  ))}
                </div>
              </article>
            </div>

            <div className={styles.bottom}>
              <article className={`${styles.panel} ${styles.tablePanel}`}>
                <PanelTitle>{tableTitle}</PanelTitle>
                <MonthlyTable rows={kpiVentas ?? []} metric={metric} />
              </article>
              <div className={styles.sidePanels}>
                <article className={`${styles.panel} ${styles.trend}`}>
                  <PanelTitle info='Variación de las ventas frente al periodo de comparación seleccionado.'>
                    Tendencia del desempeño
                  </PanelTitle>
                  <div className={styles.trendBody}>
                    <div>
                      <div
                        className={styles.trendNumber}
                        style={growth !== null && growth < 0 ? { color: 'var(--mui-palette-error-main)' } : undefined}
                      >
                        <i
                          className={growth !== null && growth < 0 ? 'tabler-arrow-down' : 'tabler-arrow-up'}
                          aria-hidden
                        />
                        {growth === null ? '—' : `${growth >= 0 ? '+' : ''}${kpiNumber(growth, 1)}%`}
                      </div>
                      <small className={styles.trendCaption}>
                        {compare
                          ? comparison === 'previous-year'
                            ? 'vs. mismo periodo del año anterior'
                            : 'vs. periodo anterior'
                          : 'Selecciona una comparación'}
                      </small>
                    </div>
                    <PerformanceSparkline rows={rows} />
                  </div>
                </article>
                <article className={`${styles.panel} ${styles.activityPanel}`}>
                  <PanelTitle
                    action={
                      <button type='button' className={styles.textButton} onClick={() => setActivityDetail('all')}>
                        Ver todas <i className='tabler-arrow-right' />
                      </button>
                    }
                  >
                    Últimas actividades del vendedor
                  </PanelTitle>
                  {activities?.slice(0, 3).map(activity => (
                    <ActivityItem key={activity.id} activity={activity} onClick={() => setActivityDetail(activity)} />
                  ))}
                  {!activities?.length && (
                    <div className={styles.empty}>No hay actividades registradas en este periodo.</div>
                  )}
                </article>
              </div>
            </div>
          </>
        )}

        {tab === 'stage' && (
          <div className={styles.twoColumns}>
            <article className={styles.panel}>
              <PanelTitle>Embudo de ventas del periodo</PanelTitle>
              <p className={styles.subheading}>
                {seller.name} · {periodLabel(period, seller.year)}
              </p>
              <div className={styles.funnelBody}>
                <SalesFunnel values={funnel} />
                <div className={styles.funnelLegend}>
                  {STAGES.map((stage, index) => (
                    <div className={styles.funnelItem} key={stage}>
                      <span className={styles.dot} style={{ background: FUNNEL_COLORS[index] }} />
                      <span>{stage}</span>
                      <strong>{funnel[index]}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>
            <article className={styles.panel}>
              <PanelTitle>Conversión por etapa</PanelTitle>
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Etapa</th>
                      <th>Operaciones</th>
                      <th>% del embudo</th>
                      <th>Conversión desde anterior</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STAGES.map((stage, index) => (
                      <tr key={stage}>
                        <td>{stage}</td>
                        <td>{funnel[index]}</td>
                        <td>{kpiNumber(funnel[0] ? (funnel[index] / funnel[0]) * 100 : 0, 1)}%</td>
                        <td>
                          {index === 0
                            ? '—'
                            : `${kpiNumber(funnel[index - 1] ? (funnel[index] / funnel[index - 1]) * 100 : 0, 1)}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        )}

        {tab === 'product' && (
          <div className={styles.twoColumns}>
            <article className={styles.panel}>
              <PanelTitle>Ventas por producto</PanelTitle>
              <KpiBarChart
                horizontal
                labels={products.map(product => product.name)}
                series={[{ name: 'Ventas', data: products.map(product => product.sales) }]}
              />
            </article>
            <article className={styles.panel}>
              <PanelTitle>Participación en ventas</PanelTitle>
              <div className={styles.productTotal}>{kpiMoney(summaryTotal.sales)}</div>
              <p className={styles.subheading}>Ventas cerradas de {seller.name} en el periodo seleccionado</p>
              <div className={styles.ranking}>
                {products.map((product, index) => (
                  <div key={product.name} className={styles.rankRow}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <div className={styles.rankName}>{product.name}</div>
                      <div className={styles.rankTrack}>
                        <span style={{ width: `${summaryTotal.sales ? (product.sales / summaryTotal.sales) * 100 : 0}%` }} />
                      </div>
                    </div>
                    <div>
                      <strong>{kpiMoney(product.sales)}</strong>
                      <div className={styles.subheading}>
                        {kpiNumber(summaryTotal.sales ? (product.sales / summaryTotal.sales) * 100 : 0, 1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        )}

        {(tab === 'overview' || tab === 'comparison') && (
          <>
            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <PanelTitle>
                {tab === 'overview' ? 'Desempeño general del equipo' : 'Comparativo de vendedores'}
              </PanelTitle>
              <p className={styles.subheading}>
                {team?.length} vendedores · {periodLabel(period, seller?.year)}
              </p>
              <KpiBarChart
                labels={team.map(item => item?.seller?.name?.split(' ').slice(0, 2).join(' '))}
                series={[
                  { name: 'Ventas', data: team?.map(item => item?.summary?.sales) },
                  ...(tab === 'overview'
                    ? [{ name: 'Meta', data: team?.map(item => item?.summary?.target) }]
                    : comparison === 'none'
                      ? []
                      : [{ name: comparisonLabel, data: team?.map(item => item?.previous?.sales) }])
                ]}
              />
            </div>
            <article className={styles.panel}>
              <PanelTitle>Resultados por vendedor</PanelTitle>
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Vendedor</th>
                      <th>Meta (USD)</th>
                      <th>Ventas (USD)</th>
                      <th>Cumplimiento</th>
                      <th>Negociaciones</th>
                      <th>Tasa de cierre</th>
                      <th>Ciclo (días)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {team.map(item => (
                      <tr key={item?.seller?.id}>
                        <td>
                          <div className={styles.comparisonName}>
                            <Avatar src={item?.seller?.avatar} sx={{ width: 26, height: 26, fontSize: 10 }}>
                              {initials(item?.seller?.name)}
                            </Avatar>
                            {item?.seller?.name}
                          </div>
                        </td>
                        <td>{kpiNumber(item?.summary?.target)}</td>
                        <td>{kpiNumber(item?.summary?.sales)}</td>
                        <td>
                          <Achievement value={item?.summary?.achievement} />
                        </td>
                        <td>{item?.summary?.negotiations}</td>
                        <td>{kpiNumber(item?.summary?.closing, 1)}%</td>
                        <td>{kpiNumber(item?.summary?.cycle)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </>
        )}
      </div>

      <p className={styles.footerNote}>
        Importes en USD · Ticket promedio: ventas / cierres · Ciclo de venta ponderado por cierres.
        {!suppliedSellers && ' Vista de demostración; los indicadores no corresponden a datos de producción.'}
      </p>

      <Menu anchorEl={periodAnchor} open={!!periodAnchor} onClose={() => setPeriodAnchor(null)}>
        {KPI_PERIODS.map(option => (
          <MenuItem
            key={option.value}
            selected={period === option.value}
            onClick={() => {
              setPeriod(option.value)
              setPeriodAnchor(null)
            }}
          >
            {option.label} {seller.year}
          </MenuItem>
        ))}
      </Menu>
      <Dialog open={!!activityDetail} onClose={() => setActivityDetail(null)} fullWidth maxWidth='sm'>
        <DialogTitle>{activityDetail === 'all' ? 'Actividades del vendedor' : 'Detalle de la actividad'}</DialogTitle>
        <DialogContent dividers>
          {activityDetail === 'all' ? (
            <>
              <p className={styles.subheading}>
                {seller.name} · {periodLabel(period, seller.year)}
              </p>
              {activities?.map(activity => (
                <ActivityItem key={activity.id} activity={activity} onClick={() => setActivityDetail(activity)} />
              ))}
              {!activities?.length && (
                <div className={styles.empty}>No hay actividades registradas en este periodo.</div>
              )}
            </>
          ) : (
            activityDetail && (
              <>
                <div className={styles.detailHeading}>
                  <span className={styles.iconTile}>
                    <i className={ACTIVITY_ICONS[activityDetail.type]} />
                  </span>
                  <div>
                    <h3>{activityDetail.title}</h3>
                    <span>{activityDetail.description}</span>
                  </div>
                </div>
                <div className={styles.detailFields}>
                  <div>
                    <small>Vendedor</small>
                    <strong>{seller.name}</strong>
                  </div>
                  <div>
                    <small>Fecha y hora</small>
                    <strong>{activityDate(activityDetail.date)}</strong>
                  </div>
                  {activityDetail.amount !== undefined && (
                    <div>
                      <small>Monto</small>
                      <strong>{kpiMoney(activityDetail.amount)}</strong>
                    </div>
                  )}
                </div>
              </>
            )
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActivityDetail(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={!!notice}
        autoHideDuration={4500}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={notice?.severity ?? 'success'} onClose={() => setNotice(null)}>
          {notice?.message}
        </Alert>
      </Snackbar>
    </section>
  )
}

export default KpiSellers
