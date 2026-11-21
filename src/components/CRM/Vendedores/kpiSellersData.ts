
import type {SellerForKpiType} from "@/types/apps/CRM/VendedoresTableTypes";

export type KpiPeriod = 'year' | 'first-half' | 'second-half' | 'q1' | 'q2' | 'q3' | 'q4'
export type KpiMetric = 'all' | 'sales' | 'achievement' | 'negotiations' | 'closing' | 'ticket' | 'cycle'
export type KpiComparison = 'previous-year' | 'previous-period' | 'none'

export type SellerKpiMonth = {
  month: number
  target: number
  sales: number
  negotiations: number
  won: number
  cycleDays: number
  prospects: number
  qualified: number
  proposals: number
  products: { name: string; sales: number }[]
}

export type SellerKpiActivity = {
  id: string
  type: 'deal' | 'meeting' | 'proposal'
  title: string
  description: string
  date: string
  amount?: number
}

export type SellerKpiData = {
  id: string
  name: string
  role: string
  avatar?: string
  active: boolean

  // factor: number
  year: number
  months: SellerKpiMonth[]
  previousYear: SellerKpiMonth[]
  activities: SellerKpiActivity[]
}

export type KpiVentaType = {
  mesNumber: number;
  mes: string;
  metas: number;
  ventas: number;
  cumplimiento: number;
  negociaciones: number;
  Ganadas : number;
  Perdidas : number;
  Cierres : number;
  Cerradas : number;
  Propuestas : number;
  tasaCierre: number;
  ticketProm: number;
  ciclo: number;
  Prospectos : number;
  Calificados : number;
}

export const KPI_MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
export const KPI_PERIODS: { value: KpiPeriod; label: string; months: number[] }[] = [
  { value: 'year', label: 'Ene – Dic', months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  { value: 'first-half', label: 'Ene – Jun', months: [1, 2, 3, 4, 5, 6] },
  { value: 'second-half', label: 'Jul – Dic', months: [7, 8, 9, 10, 11, 12] },
  { value: 'q1', label: 'Ene – Mar', months: [1, 2, 3] },
  { value: 'q2', label: 'Abr – Jun', months: [4, 5, 6] },
  { value: 'q3', label: 'Jul – Sep', months: [7, 8, 9] },
  { value: 'q4', label: 'Oct – Dic', months: [10, 11, 12] }
]

export const KPI_METRICS: { value: KpiMetric; label: string }[] = [
  { value: 'all', label: 'Todos los KPI' },
  { value: 'sales', label: 'Ventas' },
  { value: 'achievement', label: 'Cumplimiento de meta' },
  { value: 'negotiations', label: 'Negociaciones' },
  { value: 'closing', label: 'Tasa de cierre' },
  { value: 'ticket', label: 'Ticket promedio' },
  { value: 'cycle', label: 'Ciclo de venta' }
]

export const selectedKpiMonths = (months: SellerKpiMonth[], period: KpiPeriod) => {
  const selected = KPI_PERIODS.find(option => option.value === period)!.months

  return months.filter(month => selected.includes(month.month)).sort((a, b) => a.month - b.month)
}

export const summarizeSellerKpis = (months: SellerKpiMonth[]) => {
  const total = months.reduce(
    (result, row) => ({
      target: result.target + row.target,
      sales: result.sales + row.sales,
      negotiations: result.negotiations + row.negotiations,
      won: result.won + row.won,
      cycleWeighted: result.cycleWeighted + row.cycleDays * row.won,
      prospects: result.prospects + row.prospects,
      qualified: result.qualified + row.qualified,
      proposals: result.proposals + row.proposals
    }),
    { target: 0, sales: 0, negotiations: 0, won: 0, cycleWeighted: 0, prospects: 0, qualified: 0, proposals: 0 }
  )

  return {
    ...total,
    achievement: total.target ? (total.sales / total.target) * 100 : 0,
    closing: total.negotiations ? (total.won / total.negotiations) * 100 : 0,
    ticket: total.won ? total.sales / total.won : 0,
    cycle: total.won ? total.cycleWeighted / total.won : 0
  }
}

export const percentageChange = (current: number, previous: number): number | null =>
  previous ? ((current - previous) / previous) * 100 : null

export const comparisonKpiMonths = (seller: SellerKpiData, period: KpiPeriod, comparison: KpiComparison) => {
  if (comparison === 'none') return []
  const selected = KPI_PERIODS.find(option => option.value === period)!.months

  if (comparison === 'previous-year') return selectedKpiMonths(seller.previousYear, period)

  return selected
    .map(month => {
      const priorMonth = month - selected.length
      const source = priorMonth > 0 ? seller.months : seller.previousYear
      const row = source.find(item => item.month === (priorMonth > 0 ? priorMonth : priorMonth + 12))

      return row ? { ...row, month } : null
    })
    .filter((row): row is SellerKpiMonth => row !== null)
}

const sales = [18500, 21000, 24000, 23000, 23500, 25500, 27000, 26000, 26500, 28500, 32000, 38100]
const negotiations = [6, 7, 9, 8, 7, 8, 9, 8, 7, 8, 10, 9]
const won = [1, 2, 3, 2, 2, 3, 3, 3, 2, 3, 4, 3]
const cycles = [22, 21, 18, 17, 18, 17, 18, 19, 18, 17, 17, 16]

const demoMonths = (factor: number): SellerKpiMonth[] =>
  sales.map((value, index) => {
    const amount = Math.round((value * factor) / 100) * 100
    const ventaFiel = Math.round(amount * 0.48)
    const crm = Math.round(amount * 0.3)

    return {
      month: index + 1,
      target: index < 6 ? 20000 : index < 10 ? 25000 : 30000,
      sales: amount,
      negotiations: Math.max(1, Math.round(negotiations[index] * factor)),
      won: Math.max(1, Math.round(won[index] * factor)),
      cycleDays: cycles[index] + (factor < 1 ? 2 : 0),
      prospects: Math.round((index < 4 ? 25 : 30) * factor),
      qualified: Math.round((index < 6 ? 16 : 19) * factor),
      proposals: Math.round((index < 6 ? 11 : 13) * factor),
      products: [
        { name: 'VentaFiel', sales: ventaFiel },
        { name: 'CRM', sales: crm },
        { name: 'MagyTrack', sales: amount - ventaFiel - crm }
      ]
    }
  })

export const devolviendoMetricasDeNegociaciones = (sellers: SellerForKpiType[]): SellerKpiData[] => {
  return sellers.map<SellerKpiData>(profile => {
  const months = demoMonths(profile.factor)

  return {
    id: profile.id,
    name: profile.name,
    role: 'Ejecutivo de Ventas',
    avatar: profile.avatar,
    active: true,
    year: profile.year ?? 2026,
    months,
    previousYear: months.map(row => ({
      ...row,
      target: Math.round(row.target * 0.95),
      sales: Math.round(row.sales / 1.148),
      won: Math.max(1, row.won - (row.month % 4 === 0 ? 1 : 0)),
      negotiations: Math.max(1, row.negotiations - 1),
      cycleDays: row.cycleDays + 2,
      products: row.products.map(product => ({ ...product, sales: Math.round(product.sales / 1.148) }))
    })),
    activities: [
      {
        id: `${profile.id}-1`,
        type: 'deal',
        title: 'Negociación cerrada',
        description: 'Italian Market',
        amount: 12000,
        date: '2026-11-16T10:24:00-04:00'
      },
      {
        id: `${profile.id}-2`,
        type: 'meeting',
        title: 'Reunión realizada',
        description: 'Supermercado Zaglul · Seguimiento de propuesta',
        date: '2026-11-16T09:00:00-04:00'
      },
      {
        id: `${profile.id}-3`,
        type: 'proposal',
        title: 'Propuesta enviada',
        description: 'Casa Tuva Cabarette',
        amount: 18000,
        date: '2026-11-15T16:32:00-04:00'
      }
    ]
  }
})
}

// Datos de demostración de la interfaz. Pueden sustituirse mediante la prop sellers.
export const DEMO_KPI_SELLERS: SellerKpiData[] = [
  { id: 'demo-adrian', name: 'Adrian Balaguer', factor: 1, avatar: '/images/avatars/1.png' },
  { id: 'demo-laura', name: 'Laura Méndez', factor: 0.91, avatar: undefined },
  { id: 'demo-miguel', name: 'Miguel Rodríguez', factor: 1.08, avatar: undefined }
].map<SellerKpiData>(profile => {
  const months = demoMonths(profile.factor)

  return {
    id: profile.id,
    name: profile.name,
    role: 'Ejecutivo de Ventas',
    avatar: profile.avatar,
    active: true,
    year: 2026,
    months,
    previousYear: months.map(row => ({
      ...row,
      target: Math.round(row.target * 0.95),
      sales: Math.round(row.sales / 1.148),
      won: Math.max(1, row.won - (row.month % 4 === 0 ? 1 : 0)),
      negotiations: Math.max(1, row.negotiations - 1),
      cycleDays: row.cycleDays + 2,
      products: row.products.map(product => ({ ...product, sales: Math.round(product.sales / 1.148) }))
    })),
    activities: [
      {
        id: `${profile.id}-1`,
        type: 'deal',
        title: 'Negociación cerrada',
        description: 'Italian Market',
        amount: 12000,
        date: '2026-11-16T10:24:00-04:00'
      },
      {
        id: `${profile.id}-2`,
        type: 'meeting',
        title: 'Reunión realizada',
        description: 'Supermercado Zaglul · Seguimiento de propuesta',
        date: '2026-11-16T09:00:00-04:00'
      },
      {
        id: `${profile.id}-3`,
        type: 'proposal',
        title: 'Propuesta enviada',
        description: 'Casa Tuva Cabarette',
        amount: 18000,
        date: '2026-11-15T16:32:00-04:00'
      }
    ]
  }
})
