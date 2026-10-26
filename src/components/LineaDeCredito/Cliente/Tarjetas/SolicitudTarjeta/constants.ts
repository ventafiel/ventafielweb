import type { TarjetaOrdenEstatus } from '@/types/apps/LineaDeCredito/Cliente/TarjetasOrden'

export const TIPO_CONSUMO_OPTIONS = [
  { value: 1, label: 'Autorizar por Tarjeta' },
  { value: 2, label: 'Autorizar por Tag NFC' },
  { value: 3, label: 'Autorizar por Tarjeta + QR' }
] as const

export const getTipoConsumoLabel = (value: number | null | undefined) => {
  if (value == null) return '—'

  return TIPO_CONSUMO_OPTIONS.find(t => t.value === value)?.label ?? String(value)
}

export const normalizeEstatusCatalog = (catalog: unknown): TarjetaOrdenEstatus[] => {
  const list = Array.isArray(catalog)
    ? catalog
    : Array.isArray((catalog as { data?: unknown[] })?.data)
      ? (catalog as { data: unknown[] }).data
      : []

  return list
    .map(item => {
      const row = item as Record<string, unknown>
      const id = Number(row.id ?? row.Id ?? row.estatusId ?? row.EstatusId)

      const estatus = String(
        row.estatus ?? row.Estatus ?? row.nombre ?? row.Nombre ?? row.descripcion ?? row.Descripcion ?? ''
      ).trim()

      if (Number.isNaN(id) || !estatus) return null

      return { id, estatus }
    })
    .filter((item): item is TarjetaOrdenEstatus => item != null)
}

export const getEstatusOrdenValue = (orden: Record<string, unknown>) => {
  const raw = orden.estatus ?? orden.Estatus ?? orden.estatusId ?? orden.EstatusId

  if (raw == null || raw === '') return null

  if (typeof raw === 'string' && Number.isNaN(Number(raw))) return raw

  return Number(raw)
}

export const getEstatusLabel = (
  estatusId: number | string | null | undefined,
  catalog: TarjetaOrdenEstatus[]
) => {
  if (estatusId == null || estatusId === '') return '—'

  if (typeof estatusId === 'string' && Number.isNaN(Number(estatusId))) {
    return estatusId
  }

  const id = Number(estatusId)

  if (Number.isNaN(id)) return '—'

  return catalog.find(e => Number(e.id) === id)?.estatus ?? '—'
}

export const findEstatusIdByKeywords = (
  catalog: TarjetaOrdenEstatus[],
  keywords: string[]
) => {
  const match = catalog.find(e =>
    keywords.some(keyword => e.estatus?.toLowerCase().includes(keyword.toLowerCase()))
  )

  return match?.id ?? null
}

export const emptyTarjetahabienteRow = () => ({
  nombre: '',
  cedula: '',
  celular: '',
  correo: '',
  placa: '',
  km: ''
})
