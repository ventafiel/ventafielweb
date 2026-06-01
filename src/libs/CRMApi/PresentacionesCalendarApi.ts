import { GetPresentationsDetails } from './PresentacionesRequestApi'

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
  CreatedAt: String(item.CreatedAt ?? item.FechaCreacion ?? item.createdAt ?? '')
})

const fetchMonth = async (
  year: number,
  month: number,
  currentUserId: number
): Promise<PresentacionCalendarDTO[]> => {
  const resp: any = await GetPresentationsDetails({ year, month, sellerId: 0, currentUserId })
  const rows = Array.isArray(resp) ? resp : (resp?.data ?? resp?.result ?? [])

  return rows.map(normalizeRow)
}

/**
 * Consulta los 12 meses del año en paralelo (sellerId=0 = todos los vendedores)
 * y descarta presentaciones sin fecha válida de creación.
 */
export const GetAllPresentacionesForYear = async (
  year: number,
  currentUserId: number
): Promise<PresentacionCalendarDTO[]> => {
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  const results = await Promise.all(
    months.map(month =>
      fetchMonth(year, month, currentUserId).catch(() => [] as PresentacionCalendarDTO[])
    )
  )

  return results.flat().filter(p => isValidDate(p.CreatedAt))
}
