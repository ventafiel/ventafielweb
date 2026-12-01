'use client'

import { useId } from 'react'

import dynamic from 'next/dynamic'
import { useTheme } from '@mui/material/styles'
import type { Theme } from '@mui/material/styles'
import type { ApexOptions } from 'apexcharts'

import { KPI_MONTHS, summarizeSellerKpis } from './kpiSellersData'
import type { KpiMetric, SellerKpiMonth } from './kpiSellersData'
import styles from './KpiSellers.module.css'

const Chart = dynamic(() => import('@/libs/styles/AppReactApexCharts'), {
  ssr: false,
  loading: () => <div className={styles.chartLoading}>Cargando gráfico…</div>
})

export const kpiNumber = (value: number, decimals = 0) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(value)
export const kpiMoney = (value: number) => `USD ${kpiNumber(value)}`

// ApexCharts 3.x parses colors itself and cannot resolve MUI's rgb(var(...) / alpha) values.
const chartColors = (theme: Theme) => {
  const channels = theme.mainColorChannels[theme.palette.mode].trim().split(/\s+/).join(', ')

  return {
    text: `rgba(${channels}, 0.7)`,
    border: `rgba(${channels}, 0.12)`
  }
}

export const GoalGauge = ({ sales, target }: { sales: number; target: number }) => {
  const gradient = `kpi-gauge-${useId().replace(/:/g, '')}`
  const achievement = target ? (sales / target) * 100 : 0
  const progress = Math.max(0, Math.min(achievement / 150, 1))
  const x = 110 - 85 * Math.cos(Math.PI * progress)
  const y = 110 - 85 * Math.sin(Math.PI * progress)

  return (
    <svg
      className={styles.gauge}
      viewBox='0 0 220 132'
      role='img'
      aria-label={`Cumplimiento de meta: ${kpiNumber(achievement, 1)} por ciento. ${kpiMoney(sales)} de ${kpiMoney(target)}.`}
    >
      <defs>
        <linearGradient id={gradient} x1='0' y1='1' x2='1' y2='0'>
          <stop offset='0%' stopColor='#5900ed' />
          <stop offset='100%' stopColor='#a36cff' />
        </linearGradient>
      </defs>
      <path
        d='M 25 110 A 85 85 0 0 1 195 110'
        fill='none'
        className={styles.gaugeTrack}
        strokeWidth='15'
        strokeLinecap='round'
      />
      <path
        d='M 25 110 A 85 85 0 0 1 195 110'
        fill='none'
        stroke={`url(#${gradient})`}
        strokeWidth='15'
        strokeLinecap='round'
        pathLength='100'
        strokeDasharray={`${progress * 100} 100`}
      />
      {achievement >= 100 && (
        <g transform={`translate(${x}, ${y})`}>
          <circle r='10' fill='#12c737' stroke='white' strokeWidth='2' />
          <path
            d='m -4 0 3 3 5 -6'
            fill='none'
            stroke='white'
            strokeWidth='1.8'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </g>
      )}
      <text x='110' y='92' textAnchor='middle' className={styles.gaugeValue}>
        {kpiNumber(achievement)}%
      </text>
      <text x='110' y='111' textAnchor='middle' className={styles.gaugeCaption}>
        USD {kpiNumber(sales)} / {kpiNumber(target)}
      </text>
      <text x='17' y='130' className={styles.gaugeLabel}>
        0%
      </text>
      <text x='203' y='130' textAnchor='end' className={styles.gaugeLabel}>
        150%
      </text>
    </svg>
  )
}

export const FUNNEL_COLORS = ['#741cff', '#8d49ff', '#a06bff', '#b48cff', '#ceb4ff']
export const SalesFunnel = ({ values }: { values: number[] }) => (
  <svg
    className={styles.funnel}
    viewBox='0 0 104 146'
    role='img'
    aria-label={`Embudo de ventas. ${values.map((value, index) => `${['Prospectos', 'Calificados', 'Propuestas', 'Negociaciones', 'Cierres'][index]}: ${value}`).join('. ')}`}
  >
    {values.map((_, index) => {
      const top = 3 + index * 28
      const inset = index * 9

      return (
        <path
          key={index}
          d={`M${5 + inset} ${top} H${99 - inset} L${90 - inset} ${top + 26} H${14 + inset} Z`}
          fill={FUNNEL_COLORS[index]}
        />
      )
    })}
  </svg>
)

const metricValue = (row: SellerKpiMonth, metric: KpiMetric) => {
  const total = summarizeSellerKpis([row])

  switch (metric) {
    case 'achievement':
      return total.achievement
    case 'negotiations':
      return total.negotiations
    case 'closing':
      return total.closing
    case 'ticket':
      return total.ticket
    case 'cycle':
      return total.cycle
    default:
      return total.sales
  }
}

export const MonthlyKpiChart = ({
  rows,
  comparisonRows,
  metric,
  comparisonLabel
}: {
  rows: SellerKpiMonth[]
  comparisonRows: SellerKpiMonth[]
  metric: KpiMetric
  comparisonLabel: string
}) => {
  const theme = useTheme()
  const colors = chartColors(theme)
  const monetary = ['all', 'sales', 'ticket'].includes(metric)
  const accumulated = metric === 'all' || metric === 'sales'
  let salesRunning = 0
  let targetRunning = 0
  const mainData = rows.map(row => (accumulated ? (salesRunning += row.sales) : metricValue(row, metric)))
  const reference = accumulated
    ? rows.map(row => (targetRunning += row.target))
    : metric === 'achievement'
      ? rows.map(() => 100)
      : comparisonRows.map(row => metricValue(row, metric))
  const format = (value: number) =>
    monetary
      ? value >= 1000
        ? `${kpiNumber(value / 1000)}K`
        : kpiNumber(value)
      : `${kpiNumber(value, metric === 'closing' ? 1 : 0)}${['achievement', 'closing'].includes(metric) ? '%' : ''}`
  const options: ApexOptions = {
    chart: {
      toolbar: { show: false },
      parentHeightOffset: 0,
      fontFamily: 'inherit',
      foreColor: colors.text,
      animations: { enabled: false },
      zoom: { enabled: false }
    },
    colors: ['#7524ff', '#c2a2ff'],
    stroke: { curve: 'smooth', width: [2.7, 2], dashArray: [0, 5] },
    dataLabels: { enabled: false },
    markers: { size: [3, 0], strokeWidth: 1.5, strokeColors: theme.palette.background.paper, hover: { sizeOffset: 2 } },
    fill: { type: 'gradient', gradient: { shadeIntensity: 0.2, opacityFrom: 0.32, opacityTo: 0.02, stops: [0, 100] } },
    grid: {
      borderColor: colors.border,
      strokeDashArray: 0,
      padding: { top: -13, right: 7, bottom: -8, left: 0 }
    },
    xaxis: {
      categories: rows.map(row => KPI_MONTHS[row.month - 1]),
      tickPlacement: 'on',
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
      labels: { style: { colors: colors.text, fontSize: '9px' }, offsetY: -2 }
    },
    yaxis: {
      min: 0,
      tickAmount: 4,
      labels: { formatter: format, style: { colors: colors.text, fontSize: '9px' } }
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      fontSize: '9px',
      height: 23,
      labels: { colors: colors.text },
      markers: { size: 3 },
      itemMargin: { horizontal: 5, vertical: 0 }
    },
    tooltip: { theme: theme.palette.mode, y: { formatter: value => (monetary ? kpiMoney(value) : format(value)) } }
  }
  const series = [
    { name: accumulated ? 'Ventas' : 'Resultado', type: 'area', data: mainData },
    ...(reference.length
      ? [{ name: accumulated || metric === 'achievement' ? 'Meta' : comparisonLabel, type: 'line', data: reference }]
      : [])
  ]

  return (
    <div className={styles.chart} role='img' aria-label='Gráfico mensual de resultados del periodo seleccionado'>
      <Chart type='area' height={178} width='100%' options={options} series={series} />
    </div>
  )
}

export const PerformanceSparkline = ({ rows }: { rows: SellerKpiMonth[] }) => {
  const theme = useTheme()
  const options: ApexOptions = {
    chart: {
      sparkline: { enabled: true },
      parentHeightOffset: 0,
      animations: { enabled: false },
      toolbar: { show: false }
    },
    colors: ['#15c83a'],
    stroke: { curve: 'smooth', width: 2 },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0, stops: [0, 100] } },
    tooltip: {
      theme: theme.palette.mode,
      x: { formatter: value => KPI_MONTHS[rows[value - 1]?.month - 1] || '' },
      y: { formatter: kpiMoney },
      marker: { show: false }
    }
  }

  return (
    <div className={styles.sparkline} role='img' aria-label='Tendencia mensual de ventas'>
      <Chart
        type='area'
        height={65}
        width='100%'
        options={options}
        series={[{ name: 'Ventas', data: rows.map(row => row.sales) }]}
      />
    </div>
  )
}

export const KpiBarChart = ({
  labels,
  series,
  horizontal = false
}: {
  labels: string[]
  series: { name: string; data: number[] }[]
  horizontal?: boolean
}) => {
  const theme = useTheme()
  const colors = chartColors(theme)
  const options: ApexOptions = {
    chart: { toolbar: { show: false }, fontFamily: 'inherit', foreColor: colors.text, parentHeightOffset: 0, animations: { enabled: false } },
    colors: ['#8337ff', '#c9adff'],
    plotOptions: { bar: { horizontal, borderRadius: 4, columnWidth: '35%', barHeight: '35%' } },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 3, colors: ['transparent'] },
    grid: { borderColor: colors.border },
    xaxis: {
      categories: labels,
      labels: {
        style: { colors: colors.text, fontSize: '11px' },
        formatter: horizontal ? value => `${kpiNumber(Number(value) / 1000)}K` : undefined
      }
    },
    yaxis: {
      labels: {
        style: { colors: colors.text, fontSize: '11px' },
        formatter: horizontal ? undefined : value => `${kpiNumber(value / 1000)}K`
      }
    },
    legend: { position: 'top', horizontalAlign: 'right', labels: { colors: colors.text } },
    tooltip: { theme: theme.palette.mode, y: { formatter: kpiMoney } }
  }

  return <Chart type='bar' height={285} width='100%' options={options} series={series} />
}
