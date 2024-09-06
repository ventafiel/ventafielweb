'use client'

import Card from '@mui/material/Card'

// Component Imports
import CalendarWrapper from '@components/Reservaciones/Calendario/CalendarWrapper'

// Styled Component Imports
import AppFullCalendar from '@/libs/styles/AppFullCalendar'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetReservaciones, GetTipoNegocio } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { useEffect, useState } from 'react'

import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'

import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'


type TipoNegocioType = {
      Id: number,
      EmpresaId: number,
      NegocioId: number
}

function Calendario() {

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)
  const params = {
    empresaId: UserInfo.empresaId,
    TipoNegocio: 0
  }

  const TipoNegocio:any = UseFidelizacionHook(GetTipoNegocio, UserInfo.empresaId)
  
  
  const [Data, SetData] = useState([] as ReservacionesType [])

  console.log(TipoNegocio.data)
  
  useEffect(()=> {
    params.TipoNegocio = Number(TipoNegocio.data[0]?.NegocioId) ?? 0
    GetReservaciones(params)
    .then((resp) => {
      console.log("sdsadads", resp)
      SetData(...[resp])
    })
  }, [TipoNegocio.data])



  const Datos:any = []

  Data?.forEach((x)=> {
    Datos.push({
      id: x.id,
      url: '',
      title: x.title,
      start: new Date(x.startDate),
      end: new Date(x.endDate),
      allDay: x.allDay,
      extendedProps: {
        calendar: x.eventType
      },
      articulo: x.articulo,
      eventId:x.eventId
      
    })
  })

  localStorage.setItem("Calendario", JSON.stringify(Datos))
  localStorage.setItem("TipoNegocio", JSON.stringify(Number(TipoNegocio.data[0]?.NegocioId)))

  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar'>
        <CalendarWrapper events={Datos != null ? Datos as EventType : [] as any} />
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
