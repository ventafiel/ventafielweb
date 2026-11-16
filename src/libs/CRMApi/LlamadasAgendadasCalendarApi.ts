import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { MagyNetApi } from '@/libs/ApiConfi.js'

export type LlamadaAgendadaDTO = {
  Id: number | null
  ContactCode: string
  DealsId: number | null
  CompanyName: string
  ContactName: string
  SupportSellerId: string
  CreatedAt: string
  StarDate: string
  EndDate?: string | null
  Conclusion: string
  AppoimentId?: number | null
  AppoimentTitle?: string
  ProspectName?: string
  Description?: string
  SellerName?: string
}

const isValidDate = (value: string) => {
  if (!value) return false

  const d = new Date(value)

  if (Number.isNaN(d.getTime())) return false

  return d.getFullYear() > 1900
}

const normalizeRow = (item: any): LlamadaAgendadaDTO => ({
  Id: item.Id != null ? Number(item.Id) : item.id != null ? Number(item.id) : null,
  ContactCode: String(item.ContactCode ?? item.contactCode ?? ''),
  DealsId: item.DealsId != null ? Number(item.DealsId) : null,
  CompanyName: String(item.CompanyName ?? item.companyName ?? ''),
  ContactName: String(item.ContactName ?? item.contactName ?? '').trim(),
  SupportSellerId: String(item.SupportSellerId ?? item.supportSellerId ?? '').trim(),
  CreatedAt: String(item.CreatedAt ?? item.createdAt ?? ''),
  StarDate: String(item.StarDate ?? item.starDate ?? item.StartDate ?? ''),
  EndDate: item.EndDate ?? item.endDate ?? null,
  Conclusion: String(item.Conclusion ?? item.conclusion ?? ''),
  AppoimentId: item.AppoimentId ?? item.AppointmentId ?? null,
  AppoimentTitle: String(item.AppoimentTitle ?? item.Title ?? ''),
  ProspectName: String(item.ProspectName ?? ''),
  Description: String(item.Description ?? ''),
  SellerName: String(item.SellerName ?? '')
})

const MONTH_KEYS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
] as const

const DETEALS = 'Llamadas Agendadas'

const fetchReport = async (year: number, sellerId: number | string, currentUserId: number): Promise<any[]> => {
  const token = await getToken()

  const params = new URLSearchParams({
    CompanyId: 'TB',
    year: String(year),
    Deteals: DETEALS,
    deparmentId: 'null',
    currentUserId: String(currentUserId),
    CompanySelected: 'TB'
  })

  if (Number(sellerId) !== 0) params.append('SalesCode', String(sellerId))

    const url = `${MagyNetApi}/deals/DealReportByCotizaciones?${params.toString()}`
  
    //const url = `http://localhost:44308/api/deals/DealReportByCotizaciones?${params.toString()}`

  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const data = await response.json()

  if (Array.isArray(data)) return data

  return data?.data || data?.result || data?.items || []
}

const fetchDetails = async (
  year: number, month: number, sellerId: number | string, currentUserId: number
): Promise<LlamadaAgendadaDTO[]> => {
  const token = await getToken()

  const params = new URLSearchParams({
    CompanyId: 'TB',
    year: String(year),
    Deteals: DETEALS,
    month: String(month),
    deparmentId: 'null',
    SalesCode: String(sellerId || 0),
    currentUserId: String(currentUserId || 0),
    CompanySelected: 'TB'
  })

   const url = `${MagyNetApi}/deals/DealReportByCotizacionesDetals?${params.toString()}`
  
   //const url = `http://localhost:44308/api/deals/DealReportByCotizacionesDetals?${params.toString()}`

  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const resp: any = await response.json()
  const rows = Array.isArray(resp) ? resp : (resp?.data ?? resp?.result ?? [])

  return rows.map(normalizeRow)
}

/**
 * Mismo patrón Report + Details que `GetAllPresentacionesForYear`, pero con
 * `Deteals=Llamadas Agendadas`. Los items vienen con `StarDate`.
 */
export const GetAllLlamadasAgendadasForYear = async (
  year: number,
  sellerId: number | string,
  currentUserId: number
): Promise<LlamadaAgendadaDTO[]> => {
  const report = await fetchReport(year, sellerId, currentUserId)

  const seen = new Set<string>()
  const pares: Array<{ sellerId: number; month: number }> = []

  for (const r of report) {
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
      fetchDetails(year, p.month, p.sellerId, currentUserId)
    )
  )

  return results.flat().filter(l => isValidDate(l.StarDate))
}
