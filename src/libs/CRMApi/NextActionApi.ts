import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import {
  AgendarPresentacion,
  GetEmployeeBySellerId,
  GetNegotiationbyId,
  GetUserIDBySeller,
  addTaskGantt
} from '@/libs/CRMApi/NegotiationsRequests'
import { MagyNetApi } from '@/libs/ApiConfi.js'
import { formatOffsetIso, localDateValue } from '@/components/Negotiations/kanban/Dialogs/scheduleActivity'

type CalendarItem = { ID: number; canEdit?: boolean; isPersonal?: boolean }

const NEXT_ACTION_TITLES: Record<string, string> = {
  presentacion: 'Presentación',
  propuesta: 'Enviar propuesta',
  llamada: 'Llamada de seguimiento',
  visita: 'Visita'
}

const pad = (value: number) => String(value).padStart(2, '0')

// Los distintos endpoints devuelven el empleado como número o como objeto.
const employeeIdOf = (employee: any) =>
  Number(
    typeof employee === 'object' && employee !== null
      ? employee.IDEmployee ?? employee.IdEmployee ?? employee.id ?? employee.ID
      : employee
  )

const sessionValues = () => {
  const values = JSON.parse(localStorage.getItem('Values') || '{}')

  return {
    userId: Number(values.usuarioid) || 0,
    company: String(values.companycode ?? values.companySelected ?? 'TB')
  }
}

/** Agenda una llamada (tipo 3) o visita (tipo 1) en el calendario del vendedor de la negociación. */
const scheduleCalendarActivity = async (
  sellerId: number,
  dealId: number,
  title: string,
  description: string,
  start: Date,
  agendaType: 1 | 3
) => {
  const { company } = sessionValues()

  const [userId, employee, token] = await Promise.all([
    GetUserIDBySeller(sellerId),
    GetEmployeeBySellerId(sellerId),
    getToken()
  ])

  const employeeId = employeeIdOf(employee)

  if (!Number(userId) || !employeeId) throw new Error('El vendedor no tiene un calendario válido.')

  const calendarsQuery = new URLSearchParams({
    employeeID: String(employeeId),
    currentUserId: String(userId),
    CompanySelected: company
  })

  const calendarsResponse = await fetch(`${MagyNetApi}/Calendario/GetCalendariosByEmployeeID?${calendarsQuery}`, {
    headers: { Authorization: `Bearer ${token}` }
  })

  if (!calendarsResponse.ok) throw new Error('No se pudieron cargar los calendarios del vendedor.')
  const calendars: CalendarItem[] = await calendarsResponse.json()
  const available = Array.isArray(calendars) ? calendars.filter(item => item.canEdit !== false) : []

  // Misma prioridad que AgendarCita: calendario personal y luego el primero disponible.
  const calendarId = available.find(item => item.isPersonal)?.ID ?? available[0]?.ID

  if (!calendarId) throw new Error('El vendedor no tiene calendarios disponibles.')

  const end = new Date(start.getTime() + 30 * 60000)
  const query = new URLSearchParams({ currentUserId: String(userId), CompanySelected: company })

  const response = await fetch(`${MagyNetApi}/Calendar/add?${query}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      CalendarioID: calendarId,
      CreatedBy: Number(userId),
      Content: title,
      Title: title,
      Description: description,
      DateTime: formatOffsetIso(start),
      StarDate: formatOffsetIso(start),
      EndDate: formatOffsetIso(end),
      AllDay: false,
      Color: '#7367F0',
      AgendaType: agendaType,
      clientCode: '',
      ProspectCode: '',
      DealId: dealId
    })
  })

  if (!response.ok) throw new Error('No se pudo agendar la actividad en el calendario.')
}

/**
 * Crea la siguiente acción elegida al registrar una llamada realizada:
 * - presentacion: agenda una presentación en la negociación.
 * - propuesta: crea una tarea "Enviar propuesta" para el vendedor con fecha límite en la fecha elegida.
 * - llamada / visita: agenda la actividad en el calendario del vendedor.
 * "ninguna" o vacío no crea nada.
 */
export const createNextAction = async ({
  action,
  dealId,
  date,
  notes = ''
}: {
  action: string
  dealId: number
  date: Date
  notes?: string
}) => {
  if (!action || action === 'ninguna') return
  if (Number.isNaN(date.getTime())) throw new Error('La fecha de la siguiente acción no es válida.')

  const negotiation = await GetNegotiationbyId(dealId)
  const sellerId = Number(negotiation?.sellerId)

  if (!negotiation || !sellerId) throw new Error('No se pudo cargar la negociación para crear la siguiente acción.')

  const clientName = negotiation.contactName || negotiation.companyName || `Negociación #${dealId}`
  const title = `${NEXT_ACTION_TITLES[action] ?? 'Seguimiento'} - ${clientName}`

  switch (action) {
    case 'presentacion': {
      const starDate = `${localDateValue(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`

      await AgendarPresentacion({
        dealId,
        displayName: title,
        comment: notes,
        starDate,
        endDate: starDate,
        clientName,
        dealDescription: negotiation.dealDescription ?? null
      })

      return
    }

    case 'propuesta': {
      const { userId, company } = sessionValues()
      const responsableId = employeeIdOf(await GetEmployeeBySellerId(sellerId))

      if (!responsableId) throw new Error('No se pudo identificar al vendedor para asignar la tarea.')

      await addTaskGantt(
        {
          CompanySelected: company,
          Description: title,
          Name: title,
          ResponsableId: responsableId,
          PerpectiveId: 2,
          Typetask: null,
          InitialDate: new Date().toISOString(),
          LimitDate: date.toISOString(),
          ObjetiveID: 3192,
          CreatedBy: userId,
          Details: notes || title,
          qty: 1,
          type: 'day',
          TypeStrategic: 1,
          IsFixed: false,
          EstimatedTime: 1,
          MinuteHour: 'h',
          NegotiationId: dealId,
          ProspectId: 0,
          CustomerCode: ''
        },
        userId,
        company
      )

      return
    }

    case 'llamada':
      await scheduleCalendarActivity(sellerId, dealId, title, notes, date, 3)

      return

    case 'visita':
      await scheduleCalendarActivity(sellerId, dealId, title, notes, date, 1)

      return

    default:
      throw new Error('La siguiente acción seleccionada no es válida.')
  }
}
