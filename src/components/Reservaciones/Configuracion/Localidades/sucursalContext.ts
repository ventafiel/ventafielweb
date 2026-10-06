export const RESERVACIONES_SUCURSAL_CONTEXT_KEY = 'ReservacionesSucursalActiva'

export type ReservacionesSucursalContext = {
  empresaId: number
  rnc?: string
  nombre?: string
}

export type SucursalOption = ReservacionesSucursalContext

export const readReservacionesSucursalContext = (): ReservacionesSucursalContext | null => {
  if (typeof window === 'undefined') return null

  const rawValue = localStorage.getItem(RESERVACIONES_SUCURSAL_CONTEXT_KEY)

  if (!rawValue) return null

  try {
    const parsed = JSON.parse(rawValue) as ReservacionesSucursalContext
    const empresaId = Number(parsed?.empresaId)

    if (!Number.isFinite(empresaId) || empresaId <= 0) return null

    return {
      empresaId,
      rnc: parsed?.rnc,
      nombre: parsed?.nombre
    }
  } catch {
    return null
  }
}

export const writeReservacionesSucursalContext = (context: ReservacionesSucursalContext | null) => {
  if (typeof window === 'undefined') return

  if (context === null) {
    localStorage.removeItem(RESERVACIONES_SUCURSAL_CONTEXT_KEY)
  } else {
    localStorage.setItem(RESERVACIONES_SUCURSAL_CONTEXT_KEY, JSON.stringify(context))
  }
}

export const normalizeReservacionesSucursalOptions = (raw: any, fallbackContext: ReservacionesSucursalContext): SucursalOption[] => {
  const source = Array.isArray(raw) ? raw : []
  const fallbackEmpresaId = Number(fallbackContext.empresaId)

  const normalized = source
    .map((item: any) => {
      const empresaId = Number(item?.empresaid ?? item?.empresaId ?? item?.EmpresaId ?? 0)

      return {
        empresaId,
        rnc: String(item?.rnc ?? item?.Rnc ?? '').trim(),
        nombre: String(item?.nombre ?? item?.Nombre ?? item?.razonSocial ?? item?.RazonSocial ?? '').trim()
      }
    })
    .filter(item => Number.isFinite(item.empresaId) && item.empresaId > 0)

  const hasPrincipalFromBackend = Number.isFinite(fallbackEmpresaId) && fallbackEmpresaId > 0
    ? normalized.some(item => Number(item.empresaId) === fallbackEmpresaId)
    : false

  const principalOption = !hasPrincipalFromBackend && Number.isFinite(fallbackEmpresaId) && fallbackEmpresaId > 0
    ? [{
        empresaId: fallbackEmpresaId,
        rnc: fallbackContext.rnc,
        nombre: fallbackContext.nombre || 'Sucursal principal'
      }]
    : []

  const combined = [...normalized, ...principalOption]

  return Array.from(new Map(combined.map(item => [item.empresaId, item])).values())
}

export const resolveReservacionesEmpresaId = (
  selectedSucursalId: string | number | null | undefined,
  fallbackEmpresaId: number
) => {
  const parsedSelected = Number(selectedSucursalId)

  if (Number.isFinite(parsedSelected) && parsedSelected > 0) return parsedSelected

  return Number.isFinite(fallbackEmpresaId) && fallbackEmpresaId > 0 ? fallbackEmpresaId : 0
}
