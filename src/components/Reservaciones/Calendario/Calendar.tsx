'use client'

// React Imports
import { useEffect, useRef } from 'react'

// MUI Imports
import { useTheme } from '@mui/material/styles'

// Third-party imports
import FullCalendar from '@fullcalendar/react'
import listPlugin from '@fullcalendar/list'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'
import enLocale from '@fullcalendar/core/locales/en-gb'
import frLocale from '@fullcalendar/core/locales/fr'
import { useParams } from 'next/navigation'

// Type Imports
import type { AddEventType, CalendarColors, CalendarType } from '@/types/apps/Reservaciones/calendarTypes'

type CalenderProps = {
  mdAbove: boolean
  calendars: CalendarType
  calendarApi: any
  setCalendarApi: (val: any) => void
  calendarsColor: CalendarColors
  handleSelectEvent: (event: any) => void
  handleUpdateEvent: (event: any) => void
  handleLeftSidebarToggle: () => void
  handleAddEventSidebarToggle: () => void
}

// Vars
const blankEvent: AddEventType = {
  title: '',
  description:'',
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
  isEnable:false,
}

const Calendar = (props: CalenderProps) => {
  // Props
  const {
    calendars,
    calendarApi,
    setCalendarApi,
    calendarsColor,
    handleSelectEvent,
    handleUpdateEvent,
    handleAddEventSidebarToggle,
    handleLeftSidebarToggle
  } = props

  // Refs
  const calendarRef = useRef()

  // Hooks
  const theme = useTheme()
  const params = useParams()

  /**
   * Resuelve el locale activo desde el segmento [lang] de la ruta.
   *
   * Solo permite idiomas soportados por el calendario (es, en, fr)
   * y aplica ingles como fallback para evitar estados indefinidos.
   */
  const rawLang = Array.isArray(params?.lang) ? params.lang[0] : params?.lang
  const currentLocale = rawLang === 'es' || rawLang === 'fr' || rawLang === 'en' ? rawLang : 'en'

  useEffect(() => {
    if (calendarApi === null) {
      // @ts-ignore
      setCalendarApi(calendarRef.current?.getApi())
    }
  }, [calendarApi, setCalendarApi])

  const enabledEvents = calendars.events.filter(event => event.isEnable === true);


  // calendarOptions(Props)
  const calendarOptions = {
    events: enabledEvents,
    plugins: [interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin],
    locales: [esLocale, enLocale, frLocale],
    locale: currentLocale,
    initialView: 'dayGridMonth',
     eventDisplay: 'list-item',
    headerToolbar: {
      start: 'sidebarToggle, prev, next, title',
      end: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
    },
    buttonText:
      currentLocale === 'es'
        ? { month: 'Mes', week: 'Semana', day: 'Dia', list: 'Lista' }
        : currentLocale === 'fr'
          ? { month: 'Mois', week: 'Semaine', day: 'Jour', list: 'Liste' }
          : { month: 'Month', week: 'Week', day: 'Day', list: 'List' },
    views: {
      week: {
        titleFormat: { year: 'numeric', month: 'short', day: 'numeric' }
      }
    },

    /*
      Enable dragging and resizing event
      ? Docs: https://fullcalendar.io/docs/editable
    */
    editable: true,

    /*
      Enable resizing event from start
      ? Docs: https://fullcalendar.io/docs/eventResizableFromStart
    */
    eventResizableFromStart: true,

    /*
      Automatically scroll the scroll-containers during event drag-and-drop and date selecting
      ? Docs: https://fullcalendar.io/docs/dragScroll
    */
    dragScroll: true,

    /*
      Max number of events within a given day
      ? Docs: https://fullcalendar.io/docs/dayMaxEvents
    */
    dayMaxEvents: 2,

    /*
      Determines if day names and week names are clickable
      ? Docs: https://fullcalendar.io/docs/navLinks
    */
    navLinks: true,

    eventContent(arg: any) {
      // Formatea la hora del evento en formato 12 horas con AM/PM
      const formatTime = (date: Date) => {
        let hours = date.getHours()
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const ampm = hours >= 12 ? 'PM' : 'AM'

        hours = hours % 12
        hours = hours ? hours : 12

        return `${hours}:${minutes}${ampm}`
      }

      const timeStr = arg.event.start ? formatTime(arg.event.start) : ''
      const title = arg.event.title || ''

      return {
        html: `<div style="display: flex; align-items: center; gap: 4px; width: 100%;">
          <strong>${timeStr}</strong>
          <span>${title}</span>
        </div>`
      }
    },

     eventDidMount(info:any) {
      info.el.style.whiteSpace = 'normal';
      info.el.style.overflow = 'visible';
      info.el.title = info.event.title; // Tooltip al hacer hover
    },

    eventClassNames({ event: calendarEvent }: any) {
      // @ts-ignore
      const colorName = calendarsColor[calendarEvent._def.extendedProps.calendar]

      return [
        // Background Color
        `event-bg-${colorName}`
      ]
    },

    eventClick({ event: clickedEvent, jsEvent }: any) {

      jsEvent.preventDefault()

      handleSelectEvent(clickedEvent)
      handleAddEventSidebarToggle()

      if (clickedEvent.url) {
        // Open the URL in a new tab
        window.open(clickedEvent.url, '_blank')
      }

      //* Only grab required field otherwise it goes in infinity loop
      //! Always grab all fields rendered by form (even if it get `undefined`)
      // event.value = grabEventDataFromEventApi(clickedEvent)
      // isAddNewEventSidebarActive.value = true
    },

    customButtons: {
      sidebarToggle: {
        icon: 'tabler tabler-menu-2',
        click() {
          handleLeftSidebarToggle()
        }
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

    /*
      Handle event drop (Also include dragged event)
      ? Docs: https://fullcalendar.io/docs/eventDrop
      ? We can use `eventDragStop` but it doesn't return updated event so we have to use `eventDrop` which returns updated event
    */
    eventDrop({ event: droppedEvent }: any) {
      handleUpdateEvent(droppedEvent)
    },

    /*
      Handle event resize
      ? Docs: https://fullcalendar.io/docs/eventResize
    */
    eventResize({ event: resizedEvent }: any) {
      handleUpdateEvent(resizedEvent)
    },

    ref: calendarRef,

    direction: theme.direction
  }

  // @ts-ignore
  return <FullCalendar {...calendarOptions} />
}

export default Calendar
