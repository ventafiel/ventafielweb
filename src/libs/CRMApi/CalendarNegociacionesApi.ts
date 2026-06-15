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

// Cache de promesas in-flight (deduplica requests simultáneas en el mismo tick)
const citasMonthInflight = new Map<string, Promise<CitaCalendarioDTO[]>>()

// Cache persistente en sessionStorage para que sobreviva HMR / reloads de página.
// TTL de 30 min para que la data no quede vieja si el usuario deja la pestaña abierta.
const SS_KEY = 'citas-month-cache-v1'
const SS_TTL_MS = 30 * 60 * 1000

const monthCacheKey = (p: Params) =>
  `${p.year}|${p.month}|${p.idEmployee}|${p.departmentId}|${p.companySelected}|${p.currentUserId}`

const readFromSession = (key: string): CitaCalendarioDTO[] | null => {
  if (typeof window === 'undefined') return null

  try {
    const raw = sessionStorage.getItem(`${SS_KEY}|${key}`)

    if (!raw) return null

    const parsed = JSON.parse(raw) as { data: CitaCalendarioDTO[]; expiresAt: number }

    if (parsed.expiresAt < Date.now()) {
      sessionStorage.removeItem(`${SS_KEY}|${key}`)

      return null
    }

    return parsed.data
  } catch {
    return null
  }
}

const writeToSession = (key: string, data: CitaCalendarioDTO[]) => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(`${SS_KEY}|${key}`, JSON.stringify({ data, expiresAt: Date.now() + SS_TTL_MS }))
  } catch {
    // sessionStorage lleno o no disponible — ignoramos, la próxima vez se vuelve a pedir
  }
}

const GetCitasMonthCached = (params: Params): Promise<CitaCalendarioDTO[]> => {
  const key = monthCacheKey(params)

  // 1. Hay una request en vuelo con la misma key → reutiliza
  const inflight = citasMonthInflight.get(key)

  if (inflight) return inflight

  // 2. Hay data ya resuelta en sessionStorage → devuelve sin red
  const stored = readFromSession(key)

  if (stored) return Promise.resolve(stored)

  // 3. Hace la request real, guarda la promesa para deduplicar, persiste cuando resuelve
  const promise = GetCitasCalendarioNegociacion(params)
    .then(data => {
      writeToSession(key, data)

      return data
    })
    .finally(() => {
      citasMonthInflight.delete(key)
    })

  citasMonthInflight.set(key, promise)

  return promise
}

export const ClearCitasCache = () => {
  citasMonthInflight.clear()

  if (typeof window === 'undefined') return

  try {
    const keys: string[] = []

    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i)

      if (k && k.startsWith(`${SS_KEY}|`)) keys.push(k)
    }

    keys.forEach(k => sessionStorage.removeItem(k))
  } catch {
    // ignore
  }
}

const EMPLOYEES_SS_KEY = 'employees-ids-cache-v1'
let cachedEmployeeIds: number[] | null = null
let inflightEmployeesPromise: Promise<number[]> | null = null

const resolveAllEmployeeIds = async (): Promise<number[]> => {
  if (cachedEmployeeIds) return cachedEmployeeIds

  if (typeof window !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(EMPLOYEES_SS_KEY)

      if (raw) {
        const parsed = JSON.parse(raw) as { ids: number[]; expiresAt: number }

        if (parsed.expiresAt > Date.now() && Array.isArray(parsed.ids)) {
          cachedEmployeeIds = parsed.ids

          return cachedEmployeeIds
        }
      }
    } catch {
      // ignore
    }
  }

  if (inflightEmployeesPromise) return inflightEmployeesPromise

  inflightEmployeesPromise = (async () => {
    const employees: any[] = await getAllEmployees().catch(() => [])

    cachedEmployeeIds = employees
      .map((e: any) => Number(e?.IDEmployee ?? e?.IdEmployee ?? e?.id ?? 0))
      .filter(id => id > 0)

    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem(
          EMPLOYEES_SS_KEY,
          JSON.stringify({ ids: cachedEmployeeIds, expiresAt: Date.now() + 30 * 60 * 1000 })
        )
      } catch {
        // ignore
      }
    }

    return cachedEmployeeIds
  })().finally(() => {
    inflightEmployeesPromise = null
  })

  return inflightEmployeesPromise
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

type RangeCitasParams = {
  start: Date
  end: Date
  departmentId: number
  currentUserId: number
  companySelected: string
  idEmployee: number // 0 = iterar todos los empleados
  signal?: AbortSignal
}

/**
 * Trae citas solo para los meses que cubre [start, end).
 * Usa caché por (year, month, empleado) para no re-pedir meses ya cargados.
 * Soporta AbortSignal: si la promesa anterior aún no resolvió y el caller aborta,
 * el resultado se descarta antes de devolverlo.
 */
export const GetCitasForVisibleRange = async (params: RangeCitasParams): Promise<CitaCalendarioDTO[]> => {
  const { start, end, departmentId, currentUserId, companySelected, idEmployee, signal } = params

  const employeeIds: number[] =
    idEmployee && idEmployee !== 0
      ? [idEmployee]
      : await resolveAllEmployeeIds()

  if (signal?.aborted) return []

  const yearMonths: Array<{ year: number; month: number }> = []
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1)

  while (cursor < end) {
    yearMonths.push({ year: cursor.getFullYear(), month: cursor.getMonth() + 1 })
    cursor.setMonth(cursor.getMonth() + 1)
  }

  const tasks = employeeIds.flatMap(empId =>
    yearMonths.map(({ year, month }) =>
      GetCitasMonthCached({
        year,
        month,
        idEmployee: empId,
        departmentId,
        currentUserId,
        companySelected
      }).catch(() => [] as CitaCalendarioDTO[])
    )
  )

  const results = await Promise.all(tasks)

  if (signal?.aborted) return []

  const startMs = start.getTime()
  const endMs = end.getTime()

  return results.flat().filter(c => {
    if (!c.StarDate) return false

    const t = new Date(c.StarDate).getTime()

    return !isNaN(t) && t >= startMs && t < endMs
  })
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
