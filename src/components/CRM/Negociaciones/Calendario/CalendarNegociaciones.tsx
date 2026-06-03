'use client'

import FullCalendar from '@fullcalendar/react'
import type { EventInput, EventClickArg } from '@fullcalendar/core'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'

type Props = {
  events: EventInput[]
  onEventClick: (info: EventClickArg) => void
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
      eventClick={info => {
        info.jsEvent.preventDefault()
        onEventClick(info)
      }}
    />
  )
}

export default CalendarNegociaciones
