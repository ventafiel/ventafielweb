import { GetPresentationsDetails, GetPresentationsReport } from './PresentacionesRequestApi'

export type PresentacionCalendarDTO = {
  ContactCode: string
  DealsId: number | null
  CompanyName: string
  NameDeals: string
  Description: string
  ContactName: string
  SellerName: string
  SellerImage: string
  SupportSellerId: string
  Quantity: number
  QuantityA: number
  CreatedAt: string
  Id?: number | null
  StarDate?: string | null
  EndDate?: string | null
  Conclusion?: string | null
}

const isValidDate = (value: string) => {
  if (!value) return false

  const d = new Date(value)

  if (Number.isNaN(d.getTime())) return false

  // Descarta valores tipo "0001-01-01T00:00:00"
  return d.getFullYear() > 1900
}

const normalizeRow = (item: any): PresentacionCalendarDTO => ({
  ContactCode: String(item.ContactCode ?? item.contactCode ?? ''),
  DealsId: item.DealsId != null ? Number(item.DealsId) : null,
  CompanyName: String(item.CompanyName ?? item.companyName ?? ''),
  NameDeals: String(item.NameDeals ?? item.nameDeals ?? ''),
  Description: String(item.Description ?? item.description ?? ''),
  ContactName: String(item.ContactName ?? item.contactName ?? '').trim(),
  SellerName: String(item.SellerName ?? item.sellerName ?? '').trim(),
  SellerImage: String(item.SellerImage ?? item.sellerImage ?? ''),
  SupportSellerId: String(item.SupportSellerId ?? item.supportSellerId ?? '').trim(),
  Quantity: Number(item.Quantity ?? item.Cantidad ?? 0),
  QuantityA: Number(item.QuantityA ?? item.Monto ?? 0),
  CreatedAt: String(item.CreatedAt ?? item.FechaCreacion ?? item.createdAt ?? ''),
  Id: item.Id != null ? Number(item.Id) : item.id != null ? Number(item.id) : null,
  StarDate: item.StarDate ?? item.StartDate ?? item.starDate ?? null,
  EndDate: item.EndDate ?? item.endDate ?? null,
  Conclusion: item.Conclusion ?? item.conclusion ?? null
})

const MONTH_KEYS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
] as const

const fetchDetails = async (
  year: number,
  month: number,
  sellerId: number | string,
  currentUserId: number
): Promise<PresentacionCalendarDTO[]> => {
  const resp: any = await GetPresentationsDetails({ year, month, sellerId, currentUserId })
  const rows = Array.isArray(resp) ? resp : (resp?.data ?? resp?.result ?? [])

  return rows.map(normalizeRow)
}

/**
 * Patrón Report + Details (mismo que `PresentacionesTable`):
 * 1) `GetPresentationsReport` devuelve matriz sellers × meses con conteos.
 * 2) Para cada celda con conteo > 0, llama `GetPresentationsDetails` en paralelo.
 * 3) Deduplica pares (SalesCode, month) porque el Report puede devolver filas duplicadas.
 *
 * El parámetro `sellerId` se ignora cuando es 0 (se traen todos los vendedores).
 * Si se pasa un seller específico, el Report se llama filtrando por ese seller.
 */
export const GetAllPresentacionesForYear = async (
  year: number,
  sellerId: number | string,
  currentUserId: number
): Promise<PresentacionCalendarDTO[]> => {
  const reportParams: any = {
    year,
    department: '',
    currentUserId,
    companySelected: 'TB'
  }

  if (Number(sellerId) !== 0) reportParams.sellerId = sellerId

  const report: any = await GetPresentationsReport(reportParams).catch(() => [])
  const rows = Array.isArray(report) ? report : []

  // Construir pares únicos (SalesCode, month) con conteo > 0
  const seen = new Set<string>()
  const pares: Array<{ sellerId: number; month: number }> = []

  for (const r of rows) {
    const sCode = Number(r?.SalesCode ?? 0)

    if (!sCode) continue

    MONTH_KEYS.forEach((key, idx) => {
      const count = Number(r?.[key] ?? 0)

      if (count <= 0) return

      const month = idx + 1
      const k = `${sCode}-${month}`

      if (seen.has(k)) return
      seen.add(k)
      pares.push({ sellerId: sCode, month })
    })
  }

  const results = await Promise.all(
    pares.map(p =>
      fetchDetails(year, p.month, p.sellerId, currentUserId).catch(() => [] as PresentacionCalendarDTO[])
    )
  )

  return results.flat().filter(p => isValidDate(p.CreatedAt))
}
