'use client'

// React Imports
import { useEffect, useRef } from 'react'

// MUI Imports
import { useTheme } from '@mui/material/styles'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

// Core component Imports
import CustomTextField from '@/@core/components/mui/TextField'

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
import type { AddEventType, CalendarColors, CalendarType, SucursalOption } from '@/types/apps/Reservaciones/calendarTypes'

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

  // Props de sucursal
  selectedSucursalId: number
  sucursales: SucursalOption[]
  handleSucursalChange: (id: number) => void
  tipoNegocio?: number
}

// Vars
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

const Calendar = (props: CalenderProps) => {
  const {
    calendars,
    calendarApi,
    setCalendarApi,
    calendarsColor,
    handleSelectEvent,
    handleUpdateEvent,
    handleAddEventSidebarToggle,
    handleLeftSidebarToggle,
    selectedSucursalId,
    sucursales,
    handleSucursalChange,
    tipoNegocio
  } = props

  const calendarRef = useRef()
  const theme = useTheme()
  const params = useParams()

  const rawLang = Array.isArray(params?.lang) ? params.lang[0] : params?.lang
  const currentLocale = rawLang === 'es' || rawLang === 'fr' || rawLang === 'en' ? rawLang : 'en'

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
    editable: true,
    eventResizableFromStart: true,
    dragScroll: true,
    dayMaxEvents: 2,
    navLinks: true,

    eventContent(arg: any) {
      const formatTime = (date: Date) => {
        let hours = date.getHours()
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const ampm = hours >= 12 ? 'PM' : 'AM'

        hours = hours % 12
        hours = hours ? hours : 12

        return `${hours}:${minutes}${ampm}`
      }

      const timeStr = arg.event.start ? formatTime(arg.event.start) : ''
      
      const title =
        arg.event.title ||
        arg.event.extendedProps?.activoNombre ||
        arg.event.extendedProps?.nombreActivo ||
        arg.event.extendedProps?.nombre ||
        arg.event.extendedProps?.factura ||
        ''

      const desc =
        arg.event.extendedProps?.description ||
        arg.event.extendedProps?.notes ||
        arg.event.extendedProps?.descripcion ||
        ''

      return {
        html: `<div style="display: flex; flex-direction: column; gap: 2px; width: 100%;">
          <div style="display:flex; align-items:center; gap:8px;"><strong>${timeStr}</strong><span>${title}</span></div>
          ${desc ? `<div style="font-size: 0.75rem; opacity: 0.85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${desc}</div>` : ''}
        </div>`
      }
    },

    eventDidMount(info: any) {
      info.el.style.whiteSpace = 'normal'
      info.el.style.overflow = 'visible'
      
      const desc =
        info.event.extendedProps?.description ||
        info.event.extendedProps?.notes ||
        info.event.extendedProps?.descripcion ||
        ''
      info.el.title = desc ? `${info.event.title} - ${desc}` : info.event.title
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

    eventDrop({ event: droppedEvent }: any) {
      handleUpdateEvent(droppedEvent)
    },

    eventResize({ event: resizedEvent }: any) {
      handleUpdateEvent(resizedEvent)
    },

    ref: calendarRef,
    direction: theme.direction
  }

  return (

    // Contenedor relativo: permite que el dropdown flote sobre el toolbar de FullCalendar
    // sin alterar su layout interno ni romper los plugins.
    <div style={{ position: 'relative' }}>

      {/*
       * Dropdown de sucursales.
       * Solo se renderiza cuando el usuario tiene más de una sucursal disponible.
       * La opción "Todas" solo aparece para Servicios Profesionales (tipoNegocio=2).
       */}
      {sucursales.length > 1 && (
        <div
          style={{
            position: 'absolute',
            top: '1px',
            left: '51%',
            transform: 'translateX(10%)',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'auto'
          }}
        >
          <Typography
            variant='subtitle2'
            fontWeight={600}
            sx={{ whiteSpace: 'nowrap', color: 'text.secondary', lineHeight: 1 }}
          >
            {currentLocale === 'es' ? 'Sucursal' : currentLocale === 'fr' ? 'Succursale' : 'Branch'}
          </Typography>

          <CustomTextField
            select
            size='small'
            value={selectedSucursalId}
            onChange={e => void handleSucursalChange(Number(e.target.value))}
            sx={{
              width: 180,        // ancho fijo: nunca crece ni encoge
              minWidth: 'unset', // cancela cualquier minWidth heredado
              maxWidth: 180,
              '& .MuiSelect-select': {
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }
            }}
          >
            {tipoNegocio === 2 && (
              <MenuItem value={0}>
                {currentLocale === 'es' ? 'Todas' : currentLocale === 'fr' ? 'Tous' : 'All'}
              </MenuItem>
            )}
            {sucursales.map(sucursal => (
              <MenuItem key={sucursal.empresaId} value={sucursal.empresaId}>
                {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
              </MenuItem>
            ))}
          </CustomTextField>
        </div>
      )}

      {/* @ts-ignore */}
      <FullCalendar {...calendarOptions} />
    </div>
  )
}

export default Calendar
