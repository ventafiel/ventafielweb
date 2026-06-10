'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { EventInput, EventClickArg } from '@fullcalendar/core'
import type FullCalendar from '@fullcalendar/react'

import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'

import { GetSupervisionNegociaciones } from '@/libs/CRMApi/NegotiationsRequests'
import { GetCalendarList } from '@/libs/CRMApi/CalendarRequestApi'
import {
  GetAllPresentacionesForYear,
  type PresentacionCalendarDTO
} from '@/libs/CRMApi/PresentacionesCalendarApi'
import {
  GetCitasForVisibleRange,
  type CitaCalendarioDTO
} from '@/libs/CRMApi/CalendarNegociacionesApi'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores'
import CalendarNegociaciones from './CalendarNegociaciones'
import NegociacionDetailsDialog from './NegociacionDetailsDialog'
import PresentacionEventDialog from './PresentacionEventDialog'
import CitaEventDialog from './CitaEventDialog'
import AgendarPresentacionDialog from './AgendarPresentacionDialog'

const GREEN = '#4CAF50'
const BLUE = '#2196F3'
const PURPLE = '#9C27B0'

type FilterValue = 'all' | 'deals' | 'presentaciones' | 'citas'

const toYMD = (value: string | Date): string => {
  if (typeof value === 'string') return value.slice(0, 10)
  const y = value.getFullYear()
  const m = String(value.getMonth() + 1).padStart(2, '0')
  const d = String(value.getDate()).padStart(2, '0')

  return `${y}-${m}-${d}`
}

const CalendarWrapperNegociaciones = () => {
  const valor = JSON.parse(localStorage.getItem('Values') || '{}')
  const supervisorId = Number(valor.sellerId) || 0

  const [deals, setDeals] = useState<SupervidorNegociacionDTO[]>([])
  const [presentaciones, setPresentaciones] = useState<PresentacionCalendarDTO[]>([])

  const [filter, setFilter] = useState<FilterValue>('all')
  const [selectedSellerId, setSelectedSellerId] = useState<number>(supervisorId)

  const [selectedDeal, setSelectedDeal] = useState<SupervidorNegociacionDTO | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const [selectedPresentacion, setSelectedPresentacion] = useState<PresentacionCalendarDTO | null>(null)
  const [presentacionDialogOpen, setPresentacionDialogOpen] = useState(false)

  const [citas, setCitas] = useState<CitaCalendarioDTO[]>([])
  const [selectedCita, setSelectedCita] = useState<CitaCalendarioDTO | null>(null)
  const [citaDialogOpen, setCitaDialogOpen] = useState(false)

  const [rangoVisible, setRangoVisible] = useState<{ start: Date; end: Date; view: string } | null>(null)
  const [agendarOpen, setAgendarOpen] = useState(false)

  const calendarRef = useRef<FullCalendar>(null)
  const [calendarTitle, setCalendarTitle] = useState<string>('')
  const [currentView, setCurrentView] = useState<string>('dayGridMonth')

  // Cache local: sellerId (number) → IdEmployee resuelto vía GetCalendarList
  const employeeBySellerCache = useRef<Map<number, number>>(new Map())

  const getApi = () => calendarRef.current?.getApi()
  const goPrev = () => getApi()?.prev()
  const goNext = () => getApi()?.next()
  const goToday = () => getApi()?.today()
  const changeView = (view: string) => getApi()?.changeView(view)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // year=0 trae todas las negociaciones, sellerId=0 = todos los vendedores
        const resp = await GetSupervisionNegociaciones(1, 1000, 0, selectedSellerId, 1, null)

        if (Array.isArray(resp)) setDeals(resp)
      } catch (err) {
        console.error('Error cargando negociaciones para el calendario:', err)
      }
    }

    fetchData()
  }, [selectedSellerId])

  const fetchPresentaciones = useCallback(async () => {
    try {
      const userValues = JSON.parse(localStorage.getItem('Values') || '{}')
      const currentUserId = Number(userValues.usuarioid ?? 1335)
      const year = new Date().getFullYear()

      const resp = await GetAllPresentacionesForYear(year, selectedSellerId, currentUserId)

      setPresentaciones(resp)
    } catch (err) {
      console.error('Error cargando presentaciones para el calendario:', err)
    }
  }, [selectedSellerId])

  useEffect(() => {
    fetchPresentaciones()
  }, [fetchPresentaciones])

  useEffect(() => {
    if (!rangoVisible) return

    const controller = new AbortController()

    const fetchCitas = async () => {
      try {
        const userValues = JSON.parse(localStorage.getItem('Values') || '{}')
        const departmentId = Number(userValues.deparmentId ?? userValues.departmentId ?? 32)
        const currentUserId = Number(userValues.usuarioid ?? 1335)
        const companySelected = String(userValues.companycode ?? 'TB')

        let idEmployee = 0

        if (selectedSellerId !== 0) {
   
          const cached = employeeBySellerCache.current.get(selectedSellerId)

          if (cached !== undefined && cached !== 0) {
            idEmployee = cached
          } else {
            const paddedSellerId = String(selectedSellerId).padStart(2, '0')
            const year = rangoVisible.start.getFullYear()

            const resp: any = await GetCalendarList({
              year,
              sellerId: paddedSellerId,
              currentUserId,
              companySelected
            }).catch(() => null)

            const rows = Array.isArray(resp) ? resp : (resp?.data ?? resp?.result ?? [])
            const firstRow = rows[0]

            idEmployee = Number(firstRow?.IdEmployee ?? 0)

            if (idEmployee > 0) {
              employeeBySellerCache.current.set(selectedSellerId, idEmployee)
            }
          }

          if (idEmployee === 0) {
            if (!controller.signal.aborted) setCitas([])

            return
          }
        }

        if (controller.signal.aborted) return

        const resp = await GetCitasForVisibleRange({
          start: rangoVisible.start,
          end: rangoVisible.end,
          departmentId,
          currentUserId,
          companySelected,
          idEmployee,
          signal: controller.signal
        })

        if (!controller.signal.aborted) setCitas(resp)
      } catch (err) {
        if (!controller.signal.aborted) console.error('Error cargando citas para el calendario:', err)
      }
    }

    fetchCitas()

    return () => controller.abort()
  }, [selectedSellerId, rangoVisible])

  const dealEvents = useMemo<EventInput[]>(
    () =>
      deals
        .filter(d => !!d.closeDate)
        .map(d => ({
          id: `deal-${d.number}`,
          title: `${d.clientProspectName} — $${d.amount.toLocaleString()}`,
          start: d.closeDate!,
          end: d.closeDate!,
          allDay: false,
          backgroundColor: GREEN,
          borderColor: GREEN,
          textColor: '#fff',
          extendedProps: { deal: d, eventType: 'deal' }
        })),
    [deals]
  )

  const presentacionEvents = useMemo<EventInput[]>(
    () =>
      presentaciones.map((p, i) => ({
        id: `pres-${p.ContactCode || 'x'}-${i}`,
        title: `${p.ContactName || p.CompanyName || 'Presentación'} — Presentación`,
        start: p.CreatedAt,
        end: p.CreatedAt,
        allDay: false,
        backgroundColor: BLUE,
        borderColor: BLUE,
        textColor: '#fff',
        extendedProps: { presentacion: p, eventType: 'presentacion' }
      })),
    [presentaciones]
  )

  const citaEvents = useMemo<EventInput[]>(
    () =>
      citas
        .filter(c => !!c.StarDate)
        .map(c => ({
          id: `cita-${c.AppoimentId}`,
          title: `${c.AppoimentTitle || 'Cita'} — ${c.ProspectName || ''}`,
          start: c.StarDate,
          end: c.StarDate,
          allDay: false,
          backgroundColor: PURPLE,
          borderColor: PURPLE,
          textColor: '#fff',
          extendedProps: { cita: c, eventType: 'cita' }
        })),
    [citas]
  )

  const events = useMemo<EventInput[]>(() => {
    if (filter === 'deals') return dealEvents
    if (filter === 'presentaciones') return presentacionEvents
    if (filter === 'citas') return citaEvents

    return [...dealEvents, ...presentacionEvents, ...citaEvents]
  }, [filter, dealEvents, presentacionEvents, citaEvents])

  const dealsEnRango = useMemo(() => {
    if (!rangoVisible) return deals

    const startYMD = toYMD(rangoVisible.start)
    const endYMD = toYMD(rangoVisible.end)

    return deals.filter(d => {
      if (!d.closeDate) return false

      const ymd = toYMD(d.closeDate)


      // activeEnd es exclusivo en FullCalendar → usar < endYMD
      return ymd >= startYMD && ymd < endYMD
    })
  }, [deals, rangoVisible])

  const handleEventClick = (info: EventClickArg) => {
    const type = info.event.extendedProps?.eventType

    if (type === 'presentacion') {
      const pres = info.event.extendedProps?.presentacion as PresentacionCalendarDTO | undefined

      if (pres) {
        setSelectedPresentacion(pres)
        setPresentacionDialogOpen(true)
      }

      return
    }

    if (type === 'cita') {
      const c = info.event.extendedProps?.cita as CitaCalendarioDTO | undefined

      if (c) {
        setSelectedCita(c)
        setCitaDialogOpen(true)
      }

      return
    }

    const deal = info.event.extendedProps?.deal as SupervidorNegociacionDTO | undefined

    if (deal) {
      setSelectedDeal(deal)
      setDialogOpen(true)
    }
  }

  return (
    <>
      <div className='flex items-center justify-between gap-4 mb-2 flex-wrap'>
        <div className='flex items-center gap-2'>
          <IconButton size='small' onClick={goPrev} aria-label='Anterior'>
            <i className='tabler-chevron-left' />
          </IconButton>
          <Button size='small' variant='tonal' onClick={goToday}>Hoy</Button>
          <IconButton size='small' onClick={goNext} aria-label='Siguiente'>
            <i className='tabler-chevron-right' />
          </IconButton>
          <Typography variant='h6' className='ms-2'>{calendarTitle}</Typography>
        </div>

        <Button
          variant='contained'
          color='primary'
          size='small'
          startIcon={<i className='tabler-plus' />}
          onClick={() => setAgendarOpen(true)}
        >
          Agendar Presentación
        </Button>
      </div>

      <div className='flex items-center justify-between gap-4 mb-3 flex-wrap'>
        <ToggleButtonGroup
          value={filter}
          exclusive
          size='small'
          onChange={(_, v) => v && setFilter(v as FilterValue)}
        >
          <ToggleButton value='all'>Todo</ToggleButton>
          <ToggleButton value='deals'>Negociaciones</ToggleButton>
          <ToggleButton value='presentaciones'>Presentaciones</ToggleButton>
          <ToggleButton value='citas'>Citas</ToggleButton>
        </ToggleButtonGroup>

        <div className='min-w-[220px]'>
          <CustomSelectVendedores
            label=''
            supervisor={supervisorId}
            onSellerSelect={sellerId => setSelectedSellerId(Number(sellerId) || 0)}
          />
        </div>

        <ToggleButtonGroup
          value={currentView}
          exclusive
          size='small'
          onChange={(_, v) => v && changeView(v)}
        >
          <ToggleButton value='dayGridMonth'>Mes</ToggleButton>
          <ToggleButton value='timeGridWeek'>Semana</ToggleButton>
          <ToggleButton value='timeGridDay'>Día</ToggleButton>
          <ToggleButton value='listMonth'>Lista</ToggleButton>
        </ToggleButtonGroup>
      </div>

      <div className='flex items-center gap-3 text-xs mb-3' style={{ color: 'var(--mui-palette-text-secondary)' }}>
        <span className='inline-flex items-center gap-1'>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: GREEN, display: 'inline-block' }} />
          Negociaciones
        </span>
        <span className='inline-flex items-center gap-1'>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: BLUE, display: 'inline-block' }} />
          Presentaciones
        </span>
        <span className='inline-flex items-center gap-1'>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: PURPLE, display: 'inline-block' }} />
          Citas
        </span>
      </div>

      <CalendarNegociaciones
        ref={calendarRef}
        events={events}
        onEventClick={handleEventClick}
        onDatesSet={info => {
          setCalendarTitle(info.title)
          setCurrentView(info.view)
          setRangoVisible(prev => {
            if (
              prev &&
              prev.view === info.view &&
              prev.start.getTime() === info.start.getTime() &&
              prev.end.getTime() === info.end.getTime()
            ) {
              return prev
            }

            return { start: info.start, end: info.end, view: info.view }
          })
        }}
      />

      <NegociacionDetailsDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        deal={selectedDeal}
      />

      <PresentacionEventDialog
        open={presentacionDialogOpen}
        onClose={() => setPresentacionDialogOpen(false)}
        presentacion={selectedPresentacion}
        deals={deals}
        onUpdated={fetchPresentaciones}
      />

      <CitaEventDialog
        open={citaDialogOpen}
        onClose={() => setCitaDialogOpen(false)}
        cita={selectedCita}
      />

      <AgendarPresentacionDialog
        open={agendarOpen}
        onClose={() => setAgendarOpen(false)}
        deals={dealsEnRango}
        onCreated={fetchPresentaciones}
      />
    </>
  )
}

export default CalendarWrapperNegociaciones
