'use client'

import { forwardRef } from 'react'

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
  onDatesSet?: (info: { start: Date; end: Date; view: string; title: string }) => void
}

const CalendarNegociaciones = forwardRef<FullCalendar, Props>(({ events, onEventClick, onDatesSet }, ref) => {
  return (
    <FullCalendar
      ref={ref}
      plugins={[interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin]}
      initialView='dayGridMonth'
      locales={[esLocale]}
      locale='es'
      headerToolbar={false}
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
      datesSet={arg =>
        onDatesSet?.({ start: arg.start, end: arg.end, view: arg.view.type, title: arg.view.title })
      }
    />
  )
})

CalendarNegociaciones.displayName = 'CalendarNegociaciones'

export default CalendarNegociaciones
