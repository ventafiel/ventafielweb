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
  onDatesSet?: (info: { start: Date; end: Date; view: string }) => void
  onAddPresentacionClick?: () => void
}

const CalendarNegociaciones = ({ events, onEventClick, onDatesSet, onAddPresentacionClick }: Props) => {
  return (
    <FullCalendar
      plugins={[interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin]}
      initialView='dayGridMonth'
      locales={[esLocale]}
      locale='es'
      headerToolbar={{
        start: 'prev, next, title',
        end: 'addPresentacion dayGridMonth,timeGridWeek,timeGridDay,listMonth'
      }}
      customButtons={{
        addPresentacion: {
          text: '+',
          hint: 'Agendar presentación',
          click: () => onAddPresentacionClick?.()
        }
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
      datesSet={arg => onDatesSet?.({ start: arg.start, end: arg.end, view: arg.view.type })}
    />
  )
}

export default CalendarNegociaciones
