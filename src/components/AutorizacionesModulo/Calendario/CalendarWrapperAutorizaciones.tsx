'use client'

import { useReducer, useState } from 'react'
import { useMediaQuery } from '@mui/material'
import type { Theme } from '@mui/material/styles'
import type { CalendarType, EventType } from '@/types/apps/Reservaciones/calendarTypes'
import calendarReducer from '@reducers/calendarReducer'
import CalendarAutorizaciones from './CalendarAutorizaciones'
import SidebarLeftAutorizaciones from './SidebarLeftAutorizaciones'
import DetalleServicioDrawer from './DetalleServicioDrawer'

const calendarsColor: any = {
  Aprobada: 'success',
  Pendiente: 'warning',
  Rechazada: 'error',
  Completada: 'info',
  Privado: 'error',
  Business: 'primary',
  Family: 'warning',
  Holiday: 'success',
  ETC: 'info'
}

type CalendarWrapperAutorizacionesProps = {
  events: EventType[]
}

const CalendarWrapperAutorizaciones = ({ events }: CalendarWrapperAutorizacionesProps) => {
  const [calendarApi, setCalendarApi] = useState<null | any>(null)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState<boolean>(false)
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState<boolean>(false)

  const initialState: CalendarType = {
    allEvents: [],
    events: [],
    selectedEvent: null,
    selectedCalendars: []
  }

  const [calendars, dispatch] = useReducer(calendarReducer, initialState)

  const mdAbove = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'))

  const handleLeftSidebarToggle = () => setLeftSidebarOpen(!leftSidebarOpen)
  const handleAddEventSidebarToggle = () => setAddEventSidebarOpen(!addEventSidebarOpen)

  const handleSelectEvent = (event: EventType | null) => {
    dispatch({ type: 'selected_event', event: event as EventType })
  }

  const handleUpdateEvent = (event: EventType) => {
    dispatch({ type: 'updated', event })
  }

  const handleCalendarsUpdate = (calendar: string) => {
    dispatch({ type: 'selected_calendars', calendar })
  }

 /* const handleAllCalendars = (view_all: boolean) => {
    dispatch({ type: 'selected_all_calendars', view_all })
  }*/

  return (
    <>
      <DetalleServicioDrawer
        open={addEventSidebarOpen}
        event={calendars.selectedEvent}
        onClose={handleAddEventSidebarToggle}
      />

      <SidebarLeftAutorizaciones
        mdAbove={mdAbove}
        leftSidebarOpen={leftSidebarOpen}
        calendars={calendars}
        calendarApi={calendarApi}
        handleSelectEvent={handleSelectEvent}
        handleCalendarsUpdate={handleCalendarsUpdate}
        handleLeftSidebarToggle={handleLeftSidebarToggle}
        handleAddEventSidebarToggle={handleAddEventSidebarToggle}
      />

      <div className='p-6 pbe-0 flex-grow overflow-visible bg-backgroundPaper rounded-e-[6px] rounded-s-[6px] md:rounded-s-[0px]'>
        <CalendarAutorizaciones
          mdAbove={mdAbove}
          calendars={{
            ...calendars,
            events: calendars.selectedCalendars.length === 0
              ? events
              : events.filter(e => calendars.selectedCalendars.includes(e.title as any))
          }}
          calendarApi={calendarApi}
          setCalendarApi={setCalendarApi}
          calendarsColor={calendarsColor}
          handleUpdateEvent={handleUpdateEvent}
          handleSelectEvent={handleSelectEvent}
          handleAddEventSidebarToggle={handleAddEventSidebarToggle}
        />
      </div>
    </>
  )
}

export default CalendarWrapperAutorizaciones
