'use client'

import FullCalendar from '@fullcalendar/react'
import type { EventInput } from '@fullcalendar/core'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'

import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'

type Props = {
  events: EventInput[]
  onEventClick: (deal: SupervidorNegociacionDTO) => void
}

const CalendarNegociaciones = ({ events, onEventClick }: Props) => {
  return (
    <FullCalendar
      plugins={[interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin]}
      initialView='dayGridMonth'
      locales={[esLocale]}
      locale='es'
      headerToolbar={{
        start: 'prev, next, title',
        end: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
      }}
      buttonText={{ month: 'Mes', week: 'Semana', day: 'Dia', list: 'Lista' }}
      events={events}
      editable
      eventResizableFromStart
      dragScroll
      dayMaxEvents={2}
      navLinks
      eventClick={({ event, jsEvent }) => {
        jsEvent.preventDefault()
        const deal = event.extendedProps?.deal as SupervidorNegociacionDTO | undefined

        if (deal) onEventClick(deal)
      }}
    />
  )
}

export default CalendarNegociaciones
