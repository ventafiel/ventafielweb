'use client'

import { useEffect, useMemo, useState } from 'react'
import type { EventInput } from '@fullcalendar/core'

import { GetSupervisionNegociaciones } from '@/libs/CRMApi/NegotiationsRequests'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import CalendarNegociaciones from './CalendarNegociaciones'
import NegociacionDetailsDialog from './NegociacionDetailsDialog'

const GREEN = '#4CAF50'

const CalendarWrapperNegociaciones = () => {
  const [deals, setDeals] = useState<SupervidorNegociacionDTO[]>([])
  const [selectedDeal, setSelectedDeal] = useState<SupervidorNegociacionDTO | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [sellersByName, setSellersByName] = useState<Map<string, number>>(new Map())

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

  const events = useMemo<EventInput[]>(
    () =>
      deals
        .filter(d => !!d.closeDate)
        .map(d => ({
          id: String(d.number),
          title: `${d.clientProspectName} — $${d.amount.toLocaleString()}`,
          start: d.closeDate!,
          end: d.closeDate!,
          allDay: false,
          backgroundColor: GREEN,
          borderColor: GREEN,
          textColor: '#fff',
          extendedProps: { deal: d }
        })),
    [deals]
  )

  const handleEventClick = (deal: SupervidorNegociacionDTO) => {
    setSelectedDeal(deal)
    setDialogOpen(true)
  }

  return (
    <>
      <CalendarNegociaciones events={events} onEventClick={handleEventClick} />
      <NegociacionDetailsDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        deal={selectedDeal}
        sellersByName={sellersByName}
      />
    </>
  )
}

export default CalendarWrapperNegociaciones
