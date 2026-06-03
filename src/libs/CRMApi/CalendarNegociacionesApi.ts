import { GetAllAgendaDetails } from './CalendarRequestApi'
import { getAllEmployees } from './NegotiationsRequests'

export type CitaCalendarioDTO = {
  AppoimentId: number
  AppoimentTitle: string
  Description: string
  StarDate: string
  EndDate: string
  SellerName: string
  SellerImage: string
  Amount: number
  ProspectName: string
}

type ParamsBase = {
  year: number
  departmentId: number
  idEmployee: number
  currentUserId: number
  companySelected: string
}

type Params = ParamsBase & { month: number }

const normalizeRow = (item: any): CitaCalendarioDTO => ({
  AppoimentId: Number(item.AppoimentId ?? item.AppointmentId ?? item.id ?? 0),
  AppoimentTitle: String(item.AppoimentTitle ?? item.AppointmentTitle ?? item.Title ?? item.Subject ?? ''),
  Description: String(item.Description ?? item.description ?? ''),
  StarDate: String(item.StarDate ?? item.StartDate ?? item.DateTime ?? ''),
  EndDate: String(item.EndDate ?? item.endDate ?? ''),
  SellerName: String(item.SellerName ?? item.CreatorName ?? item.sellerName ?? ''),
  SellerImage: String(item.SellerImage ?? item.CreatorImage ?? item.sellerImage ?? ''),
  Amount: Number(item.Amount ?? item.Monto ?? item.amount ?? 0),
  ProspectName: String(item.ProspectName ?? item.ContactName ?? item.prospect ?? '')
})

export const GetCitasCalendarioNegociacion = async (params: Params): Promise<CitaCalendarioDTO[]> => {
  const resp: any = await GetAllAgendaDetails(params)
  const rows = Array.isArray(resp) ? resp : (resp?.data ?? resp?.result ?? [])

  return rows.map(normalizeRow)
}

const normalize = (s: string) => (s || '').toLowerCase().trim().replace(/\s+/g, ' ')

/**
 * Consulta los 12 meses del año en paralelo y filtra por ProspectName que coincida
 * con el clientProspectName del deal.
 */
export const GetCitasForDealMatch = async (
  baseParams: ParamsBase,
  prospectName: string
): Promise<CitaCalendarioDTO[]> => {
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  const results = await Promise.all(
    months.map(month =>
      GetCitasCalendarioNegociacion({ ...baseParams, month }).catch(() => [] as CitaCalendarioDTO[])
    )
  )

  const allCitas = results.flat()
  const target = normalize(prospectName)

  return allCitas.filter(c => normalize(c.ProspectName) === target)
}

type AllCitasParams = {
  year: number
  departmentId: number
  currentUserId: number
  companySelected: string
  idEmployee: number // 0 = iterar todos los empleados
}

/**
 * Para el Calendario: devuelve todas las citas del año, opcionalmente filtradas por empleado.
 * Si idEmployee = 0, obtiene la lista completa de empleados y consulta los 12 meses por cada uno.
 */
export const GetAllCitasForYear = async (params: AllCitasParams): Promise<CitaCalendarioDTO[]> => {
  const { year, departmentId, currentUserId, companySelected, idEmployee } = params

  let employeeIds: number[] = []

  if (idEmployee && idEmployee !== 0) {
    employeeIds = [idEmployee]
  } else {
    const employees: any[] = await getAllEmployees().catch(() => [])

    employeeIds = employees
      .map((e: any) => Number(e?.IDEmployee ?? e?.IdEmployee ?? e?.id ?? 0))
      .filter(id => id > 0)
  }

  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  const tasks = employeeIds.flatMap(empId =>
    months.map(month =>
      GetCitasCalendarioNegociacion({
        year,
        departmentId,
        idEmployee: empId,
        currentUserId,
        companySelected,
        month
      }).catch(() => [] as CitaCalendarioDTO[])
    )
  )

  const results = await Promise.all(tasks)

  return results
    .flat()
    .filter(c => {
      if (!c.StarDate) return false

      const d = new Date(c.StarDate)

      return !isNaN(d.getTime()) && d.getFullYear() === year
    })
}
