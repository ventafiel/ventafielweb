'use client'

import Card from '@mui/material/Card'

// Component Imports
import CalendarWrapper from '@components/Reservaciones/Calendario/CalendarWrapper'

// Styled Component Imports
import AppFullCalendar from '@/libs/styles/AppFullCalendar'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetOrdenesEvents } from '@/libs/Renta/OrdenesAdapter'
import { GetAllActivoCategoriaByEmpresaId } from '@/libs/Renta/Activo'
import { GetAllActivosByEmpresaId } from '@/libs/RentaApi/ActivosRequest'
import { useEffect, useState } from 'react'
import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'

/**
 * Interpreta la fecha como hora local del negocio. Las fechas de renta representan
 * la hora elegida en el calendario y no deben desplazarse al convertirlas a UTC.
 */
const parseRentalCalendarDate = (value: unknown) => {
  if (!value) return null

  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value

  const raw = String(value).trim()

  const dateTimeMatch = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2})?$/
  )

  if (dateTimeMatch) {
    const [, year, month, day, hour = '0', minute = '0', second = '0'] = dateTimeMatch

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second)
    )
  }

  const parsed = new Date(raw)

  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const normalizeTipoRenta = (value: unknown) => {
  const normalizedValue = String(value || '').trim().toUpperCase()

  if (normalizedValue === 'D') return 'D'
  if (normalizedValue === 'DH' || normalizedValue === 'HD') return 'DH'
  if (normalizedValue === 'H') return 'H'

  return ''
}

// Guarda H/D/DH del activo en el catalogo local para que el drawer active la modalidad correcta.
const getTipoRenta = (item: any) => {
  return normalizeTipoRenta(
    item?.ModalidadDeDisponibilidad ??
    item?.modalidadDeDisponibilidad ??
    item?.modalidad_de_disponibilidad ??
    item?.disponibilidad_renta ??
    item?.Disponibilidad_Renta ??
    item?.disponibilidadRenta ??
    item?.DisponibilidadRenta
  )
}

function Calendario() {

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)
  const empresaId = UserInfo?.empresaId

  const DataRequest: any = UseFidelizacionHook(GetOrdenesEvents, empresaId)

  const [Data, SetData] = useState([] as any[])

  useEffect(() => {
    let mounted = true

    const loadCategorias = async () => {
      try {
        const [categorias, activos] = await Promise.all([
          GetAllActivoCategoriaByEmpresaId({ empresaId }),
          GetAllActivosByEmpresaId(empresaId)
        ])

        if (!mounted) return

        const rentaCatalog = Array.isArray(categorias)
          ? categorias
            .filter((item: any) => String(item?.nombre ?? item?.nombreCategoria ?? item?.categoriaName ?? '').trim())
            .map((item: any) => ({
              type: 'categoria',
              Id: item.id ?? item.categoriaActivoId ?? item.categoriaServicioId,
              Nombre: String(item.nombre ?? item.nombreCategoria ?? item.categoriaName ?? '').trim(),
              descripcion: item.description ?? item.descripcion ?? item.descripcionCategoria ?? '',
              estatus: item.estado ?? item.estatus ?? '',
              empresaId: item.empresaId ?? empresaId
            }))
          : []

        const rentaActivosCatalog = Array.isArray(activos)
          ? activos.map((item: any) => {
            const tipoRenta = getTipoRenta(item)

            return {
              id: Number(item.id ?? item.activoId ?? 0),
              empresaId: item.empresaId ?? empresaId,
              nombre: String(item.nombre ?? item.nombreActivo ?? '').trim(),
              categoriaActivoId: Number(item.categoriaActivoId ?? item.categoriaId ?? 0),
              categoriaName: String(item.categoriaName ?? item.categoria ?? '').trim(),
              referenciaPlaca: String(item.referenciaPlaca ?? '').trim(),
              codigoSerial: String(item.codigoSerial ?? '').trim(),
              modalidadDeDisponibilidad: tipoRenta
            }
          })
          : []

        localStorage.setItem('RentaCatalog', JSON.stringify(rentaCatalog))
        localStorage.setItem('RentaActivosCatalog', JSON.stringify(rentaActivosCatalog))
      } catch (error) {
        console.error('No se pudieron cargar las categorías de Renta', error)
      }
    }

    void loadCategorias()

    return () => {
      mounted = false
    }
  }, [empresaId])

  useEffect(() => {
    SetData(DataRequest.data ?? [])
  }, [DataRequest.data])

  const Datos: any = []

  Data?.forEach((x: any) => {
    const categoriaNombre = String(x.categoriaName ?? x.categoria ?? x.eventType ?? 'Renta').trim()
    const activoNombre = String(x.activoNombre ?? x.nombreActivo ?? x.title ?? x.nombre ?? '').trim()

    Datos.push({
      id: x.id,
      url: '',
      title: x.factura ?? x.notes ?? activoNombre ?? x.title ?? x.nombre ?? '',
      start: parseRentalCalendarDate(x.startDate),
      end: parseRentalCalendarDate(x.endDate),
      allDay: x.allDay,
      categoria: categoriaNombre,
      categoriaName: categoriaNombre,
      categoriaId: x.categoriaId ?? x.CategoriaId ?? x.categoriaActivoId ?? null,
      activoNombre,
      usuarioReserva: x.usuarioReserva ?? x.clienteId ?? x.usuarioId ?? null,
      clienteId: x.clienteId ?? x.usuarioReserva ?? null,
      monto: Number(x.monto ?? 0),
      descuento: Number(x.descuento ?? 0),
      modalidad: x.modalidad ?? 'Horas',
      tiempoRenta: Number(x.tiempoRenta ?? 0),
      factura: x.factura ?? '',
      notes: x.notes ?? '',
      extendedProps: {
        calendar: categoriaNombre,
        categoria: categoriaNombre,
        categoriaName: categoriaNombre,
        categoriaId: x.categoriaId ?? x.CategoriaId ?? x.categoriaActivoId ?? null,
        activoNombre,
        usuarioReserva: x.usuarioReserva ?? x.clienteId ?? x.usuarioId ?? null,
        clienteId: x.clienteId ?? x.usuarioReserva ?? null,
        monto: Number(x.monto ?? 0),
        descuento: Number(x.descuento ?? 0),
        modalidad: x.modalidad ?? 'Horas',
        tiempoRenta: Number(x.tiempoRenta ?? 0),
        factura: x.factura ?? '',
        notes: x.notes ?? '',
        descripcion: x.description ?? x.notes ?? '',
        articulo: x.articulo ?? null,
        eventId: x.eventId ?? null
      },
      articulo: x.articulo,
      eventId: x.eventId
    })
  })

  localStorage.setItem('CalendarioRenta', JSON.stringify(Datos))

  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar'>
        <CalendarWrapper storageKey='CalendarioRenta' events={Datos != null ? Datos as EventType : [] as any} />
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
