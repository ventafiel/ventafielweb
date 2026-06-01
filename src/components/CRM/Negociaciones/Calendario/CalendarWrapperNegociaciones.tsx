'use client'

import { useEffect, useMemo, useState } from 'react'
import type { EventInput, EventClickArg } from '@fullcalendar/core'

import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'

import { GetSupervisionNegociaciones } from '@/libs/CRMApi/NegotiationsRequests'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import {
  GetAllPresentacionesForYear,
  type PresentacionCalendarDTO
} from '@/libs/CRMApi/PresentacionesCalendarApi'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import CalendarNegociaciones from './CalendarNegociaciones'
import NegociacionDetailsDialog from './NegociacionDetailsDialog'
import PresentacionEventDialog from './PresentacionEventDialog'

const GREEN = '#4CAF50'
const BLUE = '#2196F3'

type FilterValue = 'all' | 'deals' | 'presentaciones'

const CalendarWrapperNegociaciones = () => {
  const [deals, setDeals] = useState<SupervidorNegociacionDTO[]>([])
  const [presentaciones, setPresentaciones] = useState<PresentacionCalendarDTO[]>([])
  const [sellersByName, setSellersByName] = useState<Map<string, number>>(new Map())

  const [filter, setFilter] = useState<FilterValue>('all')

  const [selectedDeal, setSelectedDeal] = useState<SupervidorNegociacionDTO | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const [selectedPresentacion, setSelectedPresentacion] = useState<PresentacionCalendarDTO | null>(null)
  const [presentacionDialogOpen, setPresentacionDialogOpen] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // year=0 trae todas las negociaciones, sellerId=0 = todos los vendedores
        const resp = await GetSupervisionNegociaciones(1, 1000, 0, 0, 1, null)

        if (Array.isArray(resp)) setDeals(resp)
      } catch (err) {
        console.error('Error cargando negociaciones para el calendario:', err)
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    const fetchSellers = async () => {
      try {
        const resp = await GetFilterVendedorBySupervisorId(0)

        if (Array.isArray(resp)) {
          const map = new Map<string, number>()

          resp.forEach((s: any) => {
            if (s?.nombre && s?.sellerId !== undefined) {
              map.set(String(s.nombre).toLowerCase().trim(), Number(s.sellerId))
            }
          })
          setSellersByName(map)
        }
      } catch (err) {
        console.error('Error cargando vendedores:', err)
      }
    }

    fetchSellers()
  }, [])

  useEffect(() => {
    const fetchPresentaciones = async () => {
      try {
        const userValues = JSON.parse(localStorage.getItem('Values') || '{}')
        const currentUserId = Number(userValues.usuarioid ?? 1335)
        const year = new Date().getFullYear()

        const resp = await GetAllPresentacionesForYear(year, 0, currentUserId)

        setPresentaciones(resp)
      } catch (err) {
        console.error('Error cargando presentaciones para el calendario:', err)
      }
    }

    fetchPresentaciones()
  }, [])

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

  const events = useMemo<EventInput[]>(() => {
    if (filter === 'deals') return dealEvents
    if (filter === 'presentaciones') return presentacionEvents

    return [...dealEvents, ...presentacionEvents]
  }, [filter, dealEvents, presentacionEvents])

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

    const deal = info.event.extendedProps?.deal as SupervidorNegociacionDTO | undefined

    if (deal) {
      setSelectedDeal(deal)
      setDialogOpen(true)
    }
  }

  return (
    <>
      <div className='flex items-center gap-4 mb-3 flex-wrap'>
        <ToggleButtonGroup
          value={filter}
          exclusive
          size='small'
          onChange={(_, v) => v && setFilter(v as FilterValue)}
        >
          <ToggleButton value='all'>Todo</ToggleButton>
          <ToggleButton value='deals'>Negociaciones</ToggleButton>
          <ToggleButton value='presentaciones'>Presentaciones</ToggleButton>
        </ToggleButtonGroup>

        <div className='flex items-center gap-3 text-xs' style={{ color: 'var(--mui-palette-text-secondary)' }}>
          <span className='inline-flex items-center gap-1'>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: GREEN, display: 'inline-block' }} />
            Negociaciones
          </span>
          <span className='inline-flex items-center gap-1'>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: BLUE, display: 'inline-block' }} />
            Presentaciones
          </span>
        </div>
      </div>

      <CalendarNegociaciones events={events} onEventClick={handleEventClick} />

      <NegociacionDetailsDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        deal={selectedDeal}
        sellersByName={sellersByName}
      />

      <PresentacionEventDialog
        open={presentacionDialogOpen}
        onClose={() => setPresentacionDialogOpen(false)}
        presentacion={selectedPresentacion}
      />
    </>
  )
}

export default CalendarWrapperNegociaciones
