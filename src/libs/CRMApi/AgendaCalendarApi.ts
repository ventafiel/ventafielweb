import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { MagyNetApi } from '@/libs/ApiConfi.js'

/** Campos de la entidad Agenda de MagyNet que acepta Calendar/edit. */
export type AgendaEditPayload = {
  Id: number
  CalendarioID?: number | null
  Title: string
  Description?: string | null
  AllDay: boolean
  StarDate: string
  StartTime?: string | null
  EndDate: string
  EndTime?: string | null
  DateTime?: string | null
  Color?: string | null
  clientCode?: string | null
  AgendaType: number
  DealId?: number | null

  // Resultado de la actividad (ver AgregarCamposResultadoAgenda.sql en MagyNet).
  ActivityStatus: 'realizada' | 'reprogramar' | 'no-realizada'
  IsClose: boolean
  Result?: string | null
  InterestLevel?: number | null
  Conclusion?: string | null
  NextAction?: string | null
  NextActionDate?: string | null
  NotDoneReason?: string | null
  NotDoneComment?: string | null
  RescheduleReason?: string | null
}

// Las peticiones de agenda envían el usuario y la empresa de la sesión, igual que Calendar/add.
const sessionQuery = () => {
  const values = JSON.parse(localStorage.getItem('Values') || '{}')
  const userId = Number(values.usuarioid) || 0
  const company = String(values.companycode ?? values.companySelected ?? 'TB')

  return { userId, query: new URLSearchParams({ currentUserId: String(userId), CompanySelected: company }) }
}

const readError = async (response: Response, fallback: string) => {
  const message = await response.text().catch(() => '')

  return new Error(message.replace(/^"|"$/g, '') || fallback)
}

/** Actualiza una actividad de la agenda. Lanza un error si el servidor no la modifica. */
export const editAgenda = async (payload: AgendaEditPayload) => {
  const token = await getToken()
  const { query } = sessionQuery()

  const response = await fetch(`${MagyNetApi}/Calendar/edit?${query}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload)
  })

  if (!response.ok) throw await readError(response, 'No se pudo actualizar la actividad.')

  // El endpoint responde false cuando no encuentra la actividad o no hubo cambios.
  if ((await response.json().catch(() => true)) === false)
    throw new Error('No se pudo actualizar la actividad. Es posible que ya no exista.')
}

/**
 * Elimina una actividad de la agenda.
 * El backend solo permite eliminarla al usuario que la creó.
 */
export const deleteAgenda = async (agendaId: number) => {
  const token = await getToken()
  const { userId, query } = sessionQuery()

  const response = await fetch(`${MagyNetApi}/Calendar/delete?${query}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ AgendaID: agendaId, UserId: userId })
  })

  if (!response.ok) {
    const error = await readError(response, 'No se pudo eliminar la actividad.')

    throw error.message === 'NoExist' ? new Error('La actividad ya no existe.') : error
  }

  if ((await response.json().catch(() => true)) === false)
    throw new Error('Solo el usuario que creó la actividad puede eliminarla.')
}
