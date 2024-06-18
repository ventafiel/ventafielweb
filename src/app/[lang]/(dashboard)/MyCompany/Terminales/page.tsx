/* eslint-disable */
'use client'
import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'

import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'

import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import CardStatVertical from '@/components/card-statistics/Vertical'
import TableTerminals from '@/components/MyCompanyComponets/Terminales/TableTerminals'

import { GetTerminales, GetTerminalesCards } from '@/libs/MiEmpresaApi/UserTerminales'

import type { TerminalCards } from '@/types/apps/MiEmpresa/TerminalesTypes'
import { useEffect, useState } from 'react'






export default function Terminales() {


  const [datos] = useState({
    countServiciosActivos: 0 ,
    terminalesActivas: 0,
    porcentajeActivas: 0,
    terminalesInactivas: 0,
    porcentajeInactivas: 0,
    totalTerminales: 0
  })
  
  
  type AddGeneralsDataProps = {
    datos?: TerminalCards
  }
  
  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    countServiciosActivos: datos.countServiciosActivos ,
    terminalesActivas: datos.terminalesActivas,
    porcentajeActivas: datos.porcentajeActivas,
    terminalesInactivas: datos.porcentajeInactivas,
    porcentajeInactivas: datos.porcentajeInactivas,
    totalTerminales: datos.totalTerminales
  }


  const valor = JSON.parse(localStorage.getItem("Values")!)
  const datarequest = UseFidelizacionRequestApi(GetTerminales, valor.rnc);
  const datarequestCards = UseFidelizacionRequestApi(GetTerminalesCards, valor.rnc);

  const [Cards, SetCards] = useState<TerminalCards>(initialgenearlData);
  const [data, setData] = useState([datarequest])

  useEffect(() => {
    if (datarequest.data && typeof datarequest.data === 'object') {
      setData(...[datarequest.data])
    }
  }, [datarequest.data])

  useEffect(()=> {
    if (datarequestCards.data && typeof datarequestCards.data === 'object') {
      SetCards(prevState => ({ ...prevState, ...datarequestCards.data }))
    }
  }, [datarequestCards.data])




  const theme = useTheme()

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Servicios Activos'
            subtitle='Ultima Semana'
            stats={Cards.countServiciosActivos+'K'}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText='+24.67%'
            chipColor='success'
            chipVariant='tonal'
            height="250px"
            width="220px"/> 7
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <SalesOverview
            Total={String(Cards.totalTerminales)}
            title='Terminales'
            title1v='Activas'
            title2v='Inactivas'
            SubVtotal={String(Cards.terminalesActivas)}
            SubStotal={String(Cards.terminalesInactivas)}
            porcertaje=''
            SubVporcertaje={String(Number(Cards.porcentajeActivas).toFixed())+'%'}
            SubSporcertaje={String(Number(Cards.porcentajeInactivas).toFixed())+'%'}
            valor={String(Cards.porcentajeActivas)}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title={String(Cards.terminalesActivas)}
            subheader='Total'
            Total='Terminales Activas'
            Porcertanje={String(Number(Cards.porcentajeActivas).toFixed())}
            chartColor={[theme.palette.info.main]}
            width='320px'
            height='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title={String(Cards.terminalesInactivas)}
            subheader='Total'
            Total='Terminales Inactivas'
            Porcertanje={String(Number(Cards.porcentajeInactivas).toFixed())}
            chartColor={[theme.palette.error.main]}
            width='320px'
            height='220px'
          />
        </Grid>
        <Grid item xs={12}>
          <TableTerminals TerminalData={data != undefined  ? data : []} />
        </Grid>
      </Grid>
    </div>
  )
}
