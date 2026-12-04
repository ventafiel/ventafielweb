'use client'

import { forwardRef } from 'react'

import FullCalendar from '@fullcalendar/react'
import type { EventInput, EventClickArg, EventContentArg } from '@fullcalendar/core'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'

import { ACTIVITY_TYPES, displayKind, isActivityOverdue } from './calendarActivities'
import type { CalendarActivity } from './calendarActivities'

type Props = {
  events: EventInput[]
  onEventClick: (info: EventClickArg) => void
  onDatesSet?: (info: { start: Date; end: Date; view: string; title: string; date: Date }) => void
}

const renderActivity = (info: EventContentArg) => {
  const activity = info.event.extendedProps.activity as CalendarActivity | undefined

  if (!activity) return info.event.title
  const kind = displayKind(activity)
  const config = ACTIVITY_TYPES[kind]

  return (
    <div className='crm-calendar-event-content'>
      <i
        className={`${config.icon} crm-calendar-event-icon${kind === 'llamada-agendada' ? ' crm-calendar-event-icon--scheduled-call' : ''}`}
        aria-hidden
      />
      <div className='crm-calendar-event-text'>
        {info.view.type.startsWith('timeGrid') && info.timeText && (
          <span className='crm-calendar-event-time'>{info.timeText}</span>
        )}
        <span className='crm-calendar-event-title'>{info.event.title}</span>
      </div>
      {isActivityOverdue(activity) && <i className='tabler-alert-circle crm-calendar-event-alert' aria-hidden />}
    </div>
  )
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
      firstDay={1}
      fixedWeekCount={false}
      height='auto'
      aspectRatio={1.8}
      editable={false}
      eventDisplay='block'
      displayEventTime
      dayMaxEvents={3}
      dayHeaderFormat={{ weekday: 'short' }}
      eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
      nowIndicator
      noEventsContent='No hay actividades para este periodo'
      eventContent={renderActivity}
      eventDidMount={info => {
        const activity = info.event.extendedProps.activity as CalendarActivity | undefined

        if (!activity) return
        const status = activity.cancelled
          ? 'Cancelada'
          : activity.completed
            ? 'Realizada'
            : isActivityOverdue(activity)
              ? 'Vencida'
              : 'Pendiente'

        info.el.title = `${ACTIVITY_TYPES[displayKind(activity)].label} · ${activity.title}\n${new Date(activity.start).toLocaleString('es-DO')} · ${status}`
        info.el.setAttribute('aria-label', info.el.title)
        info.el.setAttribute('role', 'button')
        info.el.tabIndex = 0
        info.el.onkeydown = event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            info.el.click()
          }
        }
      }}
      eventWillUnmount={info => {
        info.el.onkeydown = null
      }}
      navLinks
      eventClick={info => {
        info.jsEvent.preventDefault()
        onEventClick(info)
      }}
      datesSet={arg =>
        onDatesSet?.({
          start: arg.start,
          end: arg.end,
          view: arg.view.type,
          title: arg.view.title,
          date: arg.view.currentStart
        })
      }
    />
  )
})

CalendarNegociaciones.displayName = 'CalendarNegociaciones'

export default CalendarNegociaciones
