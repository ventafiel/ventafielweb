'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { EventClickArg } from '@fullcalendar/core'
import type FullCalendar from '@fullcalendar/react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import LinearProgress from '@mui/material/LinearProgress'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Popover from '@mui/material/Popover'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import CustomSelectVendedoresVF from '@/components/CRM/CustomSelectVendedoresVF'
import type { CalendarSession } from '@/libs/CRMApi/ActividadesCalendarApi'
import CalendarNegociaciones from './CalendarNegociaciones'
import NegociacionDetailsDialog from './NegociacionDetailsDialog'
import PresentacionEventDialog from './PresentacionEventDialog'
import AgendarPresentacionDialog from './AgendarPresentacionDialog'
import ActividadEventDialog from './ActividadEventDialog'
import AgendarActividadDialog, { CREATE_ACTIVITY_LABELS } from './AgendarActividadDialog'
import type { CreateActivityAction } from './AgendarActividadDialog'
import { ACTIVITY_TYPES, calendarEvent, displayKind, isActivityOverdue } from './calendarActivities'
import type { ActivityKind, CalendarActivity } from './calendarActivities'
import { useCalendarActivities } from './useCalendarActivities'
import type { CalendarRange } from './useCalendarActivities'

type ActivityFilter = 'all' | 'overdue' | ActivityKind
const MAIN_TYPES: ActivityKind[] = ['llamada-realizada', 'llamada-agendada', 'visita-realizada', 'visita-agendada']
const MORE_TYPES: ActivityKind[] = ['presentacion', 'cita', 'tarea', 'solicitud', 'negociacion']
const CREATE_ICONS: Record<CreateActivityAction, string> = {
  llamada: 'tabler-phone-plus',
  visita: 'tabler-calendar-plus',
  'llamada-realizada': 'tabler-phone-check',
  'visita-realizada': 'tabler-calendar-check',
  tarea: 'tabler-checkbox',
  solicitud: 'tabler-ticket'
}

const CalendarWrapperNegociaciones = () => {
  const [userSession, setUserSession] = useState<CalendarSession | null>(null)
  const [sessionError, setSessionError] = useState(false)
  const [selectedSellerId, setSelectedSellerId] = useState(0)
  const [filter, setFilter] = useState<ActivityFilter>('all')
  const [range, setRange] = useState<CalendarRange | null>(null)
  const [selectedActivity, setSelectedActivity] = useState<CalendarActivity | null>(null)
  const [presentationOpen, setPresentationOpen] = useState(false)
  const [createAction, setCreateAction] = useState<CreateActivityAction | null>(null)
  const [createAnchor, setCreateAnchor] = useState<HTMLElement | null>(null)
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null)
  const [dateAnchor, setDateAnchor] = useState<HTMLElement | null>(null)
  const [calendarTitle, setCalendarTitle] = useState('')
  const [calendarMonth, setCalendarMonth] = useState('')
  const [currentView, setCurrentView] = useState('dayGridMonth')
  const [now, setNow] = useState(() => new Date())
  const calendarRef = useRef<FullCalendar>(null)

  useEffect(() => {
    let values: Record<string, any> = {}

    try {
      values = JSON.parse(localStorage.getItem('Values') || '{}') || {}
    } catch {
      /* Sesión no disponible. */
    }
    if (!Number(values.usuarioid)) {
      setSessionError(true)

      return
    }
    const sellerId = Number(values.sellerId) || 0

    setSelectedSellerId(sellerId)
    setUserSession({
      sellerId,
      currentUserId: Number(values.usuarioid) || 0,
      departmentId: Number(values.deparmentId ?? values.departmentId) || 32,
      companySelected: String(values.companycode ?? values.companySelected ?? 'TB')
    })

    const timer = window.setInterval(() => setNow(new Date()), 60_000)

    return () => window.clearInterval(timer)
  }, [])

  const session = useMemo(
    () => (userSession ? { ...userSession, sellerId: selectedSellerId } : null),
    [userSession, selectedSellerId]
  )
  const { activities, deals, errors, loading, refresh } = useCalendarActivities(session, range)
  const openDeals = useMemo(() => deals.filter(deal => ![6, 7, 8].includes(Number(deal.phaseID))), [deals])

  const filteredActivities = useMemo(
    () =>
      activities.filter(
        activity =>
          filter === 'all' || (filter === 'overdue' ? isActivityOverdue(activity, now) : displayKind(activity) === filter)
      ),
    [activities, filter, now]
  )
  const events = useMemo(
    () => filteredActivities.map(activity => calendarEvent(activity, now)),
    [filteredActivities, now]
  )

  const handleDatesSet = useCallback((info: CalendarRange & { title: string; date: Date }) => {
    setCalendarTitle(info.title)
    setCalendarMonth(`${info.date.getFullYear()}-${String(info.date.getMonth() + 1).padStart(2, '0')}`)
    setCurrentView(info.view)
    setRange(previous =>
      previous &&
      previous.view === info.view &&
      previous.start.getTime() === info.start.getTime() &&
      previous.end.getTime() === info.end.getTime()
        ? previous
        : { start: info.start, end: info.end, view: info.view }
    )
  }, [])

  const handleEventClick = (info: EventClickArg) => {
    const activity = info.event.extendedProps.activity as CalendarActivity | undefined

    if (activity) setSelectedActivity(activity)
  }

  const selectFilter = (value: ActivityFilter) => {
    setFilter(previous => (previous === value ? 'all' : value))
    setFilterAnchor(null)
  }

  const createActivity = (action: CreateActivityAction) => {
    setCreateAnchor(null)
    setCreateAction(action)
  }

  return (
    <>
      <div className='crm-calendar-toolbar'>
        <div className='crm-calendar-navigation'>
          <IconButton size='small' onClick={() => calendarRef.current?.getApi().prev()} aria-label='Periodo anterior'>
            <i className='tabler-chevron-left' />
          </IconButton>
          <Button size='small' className='crm-calendar-today' onClick={() => calendarRef.current?.getApi().today()}>
            Hoy
          </Button>
          <IconButton size='small' onClick={() => calendarRef.current?.getApi().next()} aria-label='Periodo siguiente'>
            <i className='tabler-chevron-right' />
          </IconButton>
          <Button
            className='crm-calendar-title'
            color='inherit'
            onClick={event => setDateAnchor(event.currentTarget)}
            endIcon={<i className='tabler-chevron-down' />}
            aria-label='Seleccionar mes y año'
          >
            {calendarTitle || 'Calendario'}
          </Button>
        </div>

        <div className='crm-calendar-seller'>
          {userSession && (
            <CustomSelectVendedoresVF
              label=''
              onSellerSelect={sellerId => setSelectedSellerId(Number(sellerId) || 0)}
            />
          )}
        </div>

        <div className='crm-calendar-actions'>
          <Tooltip title='Actualizar actividades'>
            <span>
              <IconButton size='small' onClick={refresh} disabled={loading} aria-label='Actualizar actividades'>
                <i className='tabler-refresh' />
              </IconButton>
            </span>
          </Tooltip>
          <Button
            variant='contained'
            size='small'
            className='crm-calendar-create'
            disabled={!userSession}
            startIcon={<i className='tabler-plus' />}
            endIcon={<i className='tabler-chevron-down' />}
            aria-haspopup='menu'
            aria-expanded={!!createAnchor}
            aria-controls={createAnchor ? 'calendar-create-menu' : undefined}
            onClick={event => setCreateAnchor(event.currentTarget)}
          >
            Agendar actividad
          </Button>
        </div>
      </div>

      <div className='crm-calendar-filters'>
        <div className='crm-calendar-legend' role='group' aria-label='Filtrar por tipo de actividad'>
          <ButtonBase
            className={`crm-calendar-legend-heading ${filter === 'all' ? 'is-active' : ''}`}
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
            title='Mostrar todos los tipos de actividad'
          >
            Tipos de actividad:
          </ButtonBase>
          {MAIN_TYPES.map(kind => (
            <ButtonBase
              key={kind}
              className={`crm-calendar-legend-item ${filter === kind ? 'is-active' : ''}`}
              onClick={() => selectFilter(kind)}
              aria-pressed={filter === kind}
            >
              <span className={`crm-calendar-legend-icon crm-calendar-tone--${ACTIVITY_TYPES[kind].tone}`}>
                <i className={ACTIVITY_TYPES[kind].icon} aria-hidden />
              </span>
              {ACTIVITY_TYPES[kind].label}
            </ButtonBase>
          ))}
          <ButtonBase
            className={`crm-calendar-legend-item crm-calendar-overdue ${filter === 'overdue' ? 'is-active' : ''}`}
            onClick={() => selectFilter('overdue')}
            aria-pressed={filter === 'overdue'}
          >
            <i className='tabler-alert-circle-filled' aria-hidden />
            Actividad vencida
          </ButtonBase>
          <Button
            size='small'
            color='inherit'
            className={
              MORE_TYPES.includes(filter as ActivityKind) ? 'crm-calendar-more is-active' : 'crm-calendar-more'
            }
            onClick={event => setFilterAnchor(event.currentTarget)}
            endIcon={<i className='tabler-chevron-down' />}
            aria-haspopup='menu'
            aria-expanded={!!filterAnchor}
          >
            {MORE_TYPES.includes(filter as ActivityKind) ? ACTIVITY_TYPES[filter as ActivityKind].label : 'Más tipos'}
          </Button>
        </div>

        <ToggleButtonGroup
          value={currentView}
          exclusive
          size='small'
          className='crm-calendar-views'
          aria-label='Vista del calendario'
          onChange={(_, view) => view && calendarRef.current?.getApi().changeView(view)}
        >
          <ToggleButton value='dayGridMonth'>Mes</ToggleButton>
          <ToggleButton value='timeGridWeek'>Semana</ToggleButton>
          <ToggleButton value='timeGridDay'>Día</ToggleButton>
          <ToggleButton value='listMonth'>Lista</ToggleButton>
        </ToggleButtonGroup>
      </div>

      {sessionError && (
        <Alert severity='warning' className='crm-calendar-load-error'>
          No se encontró una sesión de usuario válida. Inicia sesión para cargar las actividades.
        </Alert>
      )}
      {errors.length > 0 && (
        <Alert
          severity='warning'
          className='crm-calendar-load-error'
          action={
            <Button color='inherit' size='small' onClick={refresh} disabled={loading}>
              Reintentar
            </Button>
          }
        >
          No se pudieron cargar: {errors.join(', ')}. Se muestran las demás actividades disponibles.
        </Alert>
      )}
      <div className='crm-calendar-loading' aria-live='polite' aria-busy={loading}>
        {loading && (
          <>
            <LinearProgress />
            <span className='sr-only'>Cargando actividades</span>
          </>
        )}
      </div>

      <CalendarNegociaciones
        ref={calendarRef}
        events={events}
        onEventClick={handleEventClick}
        onDatesSet={handleDatesSet}
      />

      <div className='crm-calendar-footer'>
        <Typography variant='caption' color='text.secondary'>
          {loading
            ? 'Cargando actividades…'
            : `${filteredActivities.length} ${filteredActivities.length === 1 ? 'actividad' : 'actividades'}`}
          {filter !== 'all' && ' · Filtro activo'}
        </Typography>
        {filter !== 'all' && (
          <Button size='small' onClick={() => setFilter('all')}>
            Mostrar todas
          </Button>
        )}
      </div>

      <Menu
        id='calendar-create-menu'
        anchorEl={createAnchor}
        open={!!createAnchor}
        onClose={() => setCreateAnchor(null)}
      >
        {(['llamada', 'visita'] as const).map(action => (
          <MenuItem key={action} onClick={() => createActivity(action)}>
            <ListItemIcon>
              <i className={CREATE_ICONS[action]} />
            </ListItemIcon>
            {CREATE_ACTIVITY_LABELS[action]}
          </MenuItem>
        ))}
        <MenuItem
          onClick={() => {
            setCreateAnchor(null)
            setPresentationOpen(true)
          }}
        >
          <ListItemIcon>
            <i className='tabler-presentation' />
          </ListItemIcon>
          Agendar presentación
        </MenuItem>
        <Divider />
        {(['llamada-realizada', 'visita-realizada', 'tarea', 'solicitud'] as const).map(action => (
          <MenuItem key={action} onClick={() => createActivity(action)}>
            <ListItemIcon>
              <i className={CREATE_ICONS[action]} />
            </ListItemIcon>
            {CREATE_ACTIVITY_LABELS[action]}
          </MenuItem>
        ))}
      </Menu>

      <Menu anchorEl={filterAnchor} open={!!filterAnchor} onClose={() => setFilterAnchor(null)}>
        <MenuItem
          selected={filter === 'all'}
          onClick={() => {
            setFilter('all')
            setFilterAnchor(null)
          }}
        >
          Todas las actividades
        </MenuItem>
        {MORE_TYPES.map(kind => (
          <MenuItem key={kind} selected={filter === kind} onClick={() => selectFilter(kind)}>
            <ListItemIcon>
              <i className={ACTIVITY_TYPES[kind].icon} />
            </ListItemIcon>
            {ACTIVITY_TYPES[kind].label}
          </MenuItem>
        ))}
      </Menu>

      <Popover
        anchorEl={dateAnchor}
        open={!!dateAnchor}
        onClose={() => setDateAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <div className='p-4'>
          <CustomTextField
            type='month'
            label='Mes y año'
            value={calendarMonth}
            InputLabelProps={{ shrink: true }}
            onChange={event => {
              const value = event.target.value

              if (!/^\d{4}-\d{2}$/.test(value)) return
              setCalendarMonth(value)
              calendarRef.current?.getApi().gotoDate(`${value}-01`)
              setDateAnchor(null)
            }}
          />
        </div>
      </Popover>

      <NegociacionDetailsDialog
        open={selectedActivity?.kind === 'negociacion'}
        onClose={() => setSelectedActivity(null)}
        deal={selectedActivity?.deal || null}
      />
      <PresentacionEventDialog
        open={selectedActivity?.kind === 'presentacion'}
        onClose={() => setSelectedActivity(null)}
        presentacion={selectedActivity?.presentation || null}
        deals={deals}
        onUpdated={refresh}
      />
      <ActividadEventDialog
        activity={
          selectedActivity && !['negociacion', 'presentacion'].includes(selectedActivity.kind) ? selectedActivity : null
        }
        onClose={() => setSelectedActivity(null)}
        onUpdated={refresh}
      />
      <AgendarPresentacionDialog
        open={presentationOpen}
        onClose={() => setPresentationOpen(false)}
        deals={openDeals}
        onCreated={refresh}
      />
      {createAction && (
        <AgendarActividadDialog
          key={createAction}
          action={createAction}
          deals={openDeals}
          onClose={() => setCreateAction(null)}
          onCreated={refresh}
        />
      )}
    </>
  )
}

export default CalendarWrapperNegociaciones
