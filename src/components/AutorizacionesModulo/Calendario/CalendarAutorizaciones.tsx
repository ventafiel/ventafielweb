'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@mui/material/styles'
import 'bootstrap-icons/font/bootstrap-icons.css'
import FullCalendar from '@fullcalendar/react'
import listPlugin from '@fullcalendar/list'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { AddEventType, CalendarColors, CalendarType } from '@/types/apps/Reservaciones/calendarTypes'

type CalendarAutorizacionesProps = {
  mdAbove: boolean
  calendars: CalendarType
  calendarApi: any
  setCalendarApi: (val: any) => void
  calendarsColor: CalendarColors
  handleSelectEvent: (event: any) => void
  handleUpdateEvent: (event: any) => void
  handleAddEventSidebarToggle: () => void
}

const blankEvent: AddEventType = {
  title: '',
  description: '',
  start: '',
  end: '',
  allDay: false,
  url: '',
  extendedProps: {
    calendar: '',
    guests: [],
    description: ''
  },
  articulo: 0,
  eventId: 0,
  isEnable: false
}

const CalendarAutorizaciones = (props: CalendarAutorizacionesProps) => {
  const {
    calendars,
    calendarApi,
    setCalendarApi,
    calendarsColor,
    handleSelectEvent,
    handleUpdateEvent,
    handleAddEventSidebarToggle
  } = props

  const calendarRef = useRef()
  const theme = useTheme()

  useEffect(() => {
    if (calendarApi === null) {
      // @ts-ignore
      setCalendarApi(calendarRef.current?.getApi())
    }
  }, [calendarApi, setCalendarApi])

  const enabledEvents = calendars.events.filter(event => event.isEnable === true)

  const calendarOptions = {
    events: enabledEvents,
    plugins: [interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin],
    initialView: 'dayGridMonth',
    eventDisplay: 'list-item',
    headerToolbar: {
      start: 'prev, next, title',
      end: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
    },
    views: {
      week: {
        titleFormat: { year: 'numeric', month: 'short', day: 'numeric' }
      }
    },
    editable: true,
    eventResizableFromStart: true,
    dragScroll: true,
    dayMaxEvents: 2,
    navLinks: true,

    eventDidMount(info: any) {
      info.el.style.whiteSpace = 'normal'
      info.el.style.overflow = 'visible'
      info.el.title = info.event.title
    },

    eventClassNames({ event: calendarEvent }: any) {
      // @ts-ignore
      const colorName = calendarsColor[calendarEvent._def.extendedProps.calendar]

      return [`event-bg-${colorName}`]
    },

    eventClick({ event: clickedEvent, jsEvent }: any) {
      jsEvent.preventDefault()
      handleSelectEvent(clickedEvent)
      handleAddEventSidebarToggle()

      if (clickedEvent.url) {
        window.open(clickedEvent.url, '_blank')
      }
    },

    dateClick(info: any) {
      const ev = { ...blankEvent }

      ev.start = info.date
      ev.end = info.date
      ev.allDay = false

      handleSelectEvent(ev)
      handleAddEventSidebarToggle()
    },

    eventDrop({ event: droppedEvent }: any) {
      handleUpdateEvent(droppedEvent)
    },

    eventResize({ event: resizedEvent }: any) {
      handleUpdateEvent(resizedEvent)
    },

    ref: calendarRef,
    direction: theme.direction
  }

  // @ts-ignore
  return <FullCalendar {...calendarOptions} />
}

export default CalendarAutorizaciones
