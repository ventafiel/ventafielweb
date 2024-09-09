'use client'

import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import DistributedBarChartOrder from '@/components/E-Commerce/Reportes/Cards/DistributedBarchartOrderForReportes'
import CardStatVertical from '@/components/E-Commerce/Reportes/Cards/VerticalForReportes'
import BarChartRevenueGrowth from '@/components/E-Commerce/Reportes/Cards/BarChartRevenueGrowth'
import { EarningReportsWithTabs } from '@/components/E-Commerce/Reportes/Cards/EarningReports'
import SalesByCountries from '@/components/E-Commerce/Reportes/Cards/SalesByCountries'
import LastTransaction from '@/components/E-Commerce/Reportes/Cards/LastTransaction'
import LineAreaYearlySalesChart from '@/components/E-Commerce/Reportes/Cards/LineAreaYearlySalesChartForReportes'
import { useEffect, useState } from 'react'
import {
  GetCantidadOrdenesSemanaPasada,
  GetCantidadOrdenesPorMes,
  GetTotalTransaccionesAñoPasado,
  GetTotalTransaccionesSemanaPasada,
  GetTransaccionesPorMes,
  GetUltimasTransacciones
} from '@/libs/Ecommerce/ReportesRequestApi'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useTour } from '@reactour/tour'

export default function Reportes() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(36)
      localStorage.setItem('currentStep', String(36))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const parametros = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params = {
    rnc: valor.rnc,
    empresaId: valor.empresaId
  }

  const initialOrdenesSPasada = [
    {
      cantidadOrdenesTotalUltimaSemana: 0,
      domingo: 0,
      lunes: 0,
      martes: 0,
      miercoles: 0,
      jueves: 0,
      viernes: 0,
      sabado: 0
    }
  ]

  const initialPorMes = [
    {
      enero: 0,
      febrero: 0,
      marzo: 0,
      abril: 0,
      mayo: 0,
      junio: 0,
      julio: 0,
      agosto: 0,
      septiembre: 0,
      octubre: 0,
      noviembre: 0,
      diciembre: 0
    }
  ]

  const initialTransaccionesAñoPasado = [
    {
      totalTransaccionesAñoPasado: 0,
      meses: {
        enero: 0,
        febrero: 0,
        marzo: 0,
        abril: 0,
        mayo: 0,
        junio: 0,
        julio: 0,
        agosto: 0,
        septiembre: 0,
        octubre: 0,
        noviembre: 0,
        diciembre: 0
      }
    }
  ]

  const InitialTotalTransaccionesSemanaPasada = [
    {
      totalTransaccionesSemanaPasada: 0
    }
  ]

  const InitialUltimasTransacciones = [
    {
      monto: 0,
      status: '',
      fecha: '',
      nombre_tarjeta: '',
      tarjetaid: ''
    }
  ]

  const [ordenesSPasada, SetOrdenesSPasada] = useState(initialOrdenesSPasada)
  const [ordenesPorMes, SetOrdenesPorMes] = useState(initialPorMes)
  const [totalTransaccionesAñoPasado, SetTotalTransaccionesAñoPasado] = useState(initialTransaccionesAñoPasado)
  const [transaccionesSemanaPasada, SetTransaccionesSemanaPasada] = useState(InitialTotalTransaccionesSemanaPasada)
  const [transaccionesPorMes, SetTransaccionesPorMes] = useState(initialPorMes)
  const [ultimasTransacciones, SetUltimasTransacciones] = useState(InitialUltimasTransacciones)

  useEffect(() => {
    GetCantidadOrdenesSemanaPasada(params.empresaId).then(response => {
      SetOrdenesSPasada(response)
    })
    GetCantidadOrdenesPorMes(params.empresaId).then(response => {
      SetOrdenesPorMes(response)
    })
    GetTotalTransaccionesAñoPasado(params.rnc).then(response => {
      SetTotalTransaccionesAñoPasado(response)
    })
    GetTotalTransaccionesSemanaPasada(params.rnc).then(response => {
      SetTransaccionesSemanaPasada(response)
    })
    GetTransaccionesPorMes(params.rnc).then(response => {
      SetTransaccionesPorMes(response)
    })
    GetUltimasTransacciones(params.rnc).then(response => {
      SetUltimasTransacciones(response)
    })
  }, [])

  const theme = useTheme()

  const series = [
    {
      data: [
        ordenesSPasada[0].lunes,
        ordenesSPasada[0].martes,
        ordenesSPasada[0].miercoles,
        ordenesSPasada[0].jueves,
        ordenesSPasada[0].viernes,
        ordenesSPasada[0].sabado,
        ordenesSPasada[0].domingo
      ]
    }
  ]

  const SeriesOrdenes = [
    ordenesPorMes[0].enero,
    ordenesPorMes[0].febrero,
    ordenesPorMes[0].marzo,
    ordenesPorMes[0].abril,
    ordenesPorMes[0].mayo,
    ordenesPorMes[0].junio,
    ordenesPorMes[0].julio,
    ordenesPorMes[0].agosto,
    ordenesPorMes[0].septiembre,
    ordenesPorMes[0].octubre,
    ordenesPorMes[0].noviembre,
    ordenesPorMes[0].diciembre
  ]

  const SeriesTransacciones = [
    transaccionesPorMes[0].enero,
    transaccionesPorMes[0].febrero,
    transaccionesPorMes[0].marzo,
    transaccionesPorMes[0].abril,
    transaccionesPorMes[0].mayo,
    transaccionesPorMes[0].junio,
    transaccionesPorMes[0].julio,
    transaccionesPorMes[0].agosto,
    transaccionesPorMes[0].septiembre,
    transaccionesPorMes[0].octubre,
    transaccionesPorMes[0].noviembre,
    transaccionesPorMes[0].diciembre
  ]

  const seriesTotalTransaccionesAño = [
    {
      data: [
        totalTransaccionesAñoPasado[0].meses.enero,
        totalTransaccionesAñoPasado[0].meses.febrero,
        totalTransaccionesAñoPasado[0].meses.marzo,
        totalTransaccionesAñoPasado[0].meses.abril,
        totalTransaccionesAñoPasado[0].meses.mayo,
        totalTransaccionesAñoPasado[0].meses.junio,
        totalTransaccionesAñoPasado[0].meses.julio,
        totalTransaccionesAñoPasado[0].meses.agosto,
        totalTransaccionesAñoPasado[0].meses.septiembre,
        totalTransaccionesAñoPasado[0].meses.octubre,
        totalTransaccionesAñoPasado[0].meses.noviembre,
        totalTransaccionesAñoPasado[0].meses.diciembre
      ]
    }
  ]

  const data: any = ultimasTransacciones.map((transaccion: any) => ({
    monto: transaccion.monto == null ? 0 : transaccion.monto,
    status: transaccion.status,
    fecha: transaccion.fecha,
    tarjetaid: transaccion.tarjetaid == null ? 'N/A' : transaccion.tarjetaid,
    nombre_tarjeta: transaccion.nombre_tarjeta == null ? 'sin nombre' : transaccion.nombre_tarjeta
  }))

  return (
    <div className='step-37'>
      <div className='flex'>
        <Grid container spacing={4}>
          <Grid item xs={2}>
            <DistributedBarChartOrder
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Ordenes}
              subheader={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              Total={String(ordenesSPasada[0].cantidadOrdenesTotalUltimaSemana)}
              Porcertanje='19.05%'
              series={series}
              actionSelectedColor={theme.palette.action.selected}
              width='220px'
              height='240px'
            />
          </Grid>
          <Grid item xs={2}>
            <LineAreaYearlySalesChart
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Transacciones}
              subheader={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.AñoPasado}
              Total={totalTransaccionesAñoPasado[0].totalTransaccionesAñoPasado}
              Porcertanje={10}
              series={seriesTotalTransaccionesAño}
              width='220px'
              height='240px'
            />
          </Grid>
          <Grid item xs={2}>
            <CardStatVertical
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Beneficiototal}
              subtitle={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              stats={String(10)}
              avatarColor='error'
              avatarIcon='tabler-users-group'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipText={String(10)}
              chipColor='error'
              chipVariant='tonal'
            />
          </Grid>
          <Grid item xs={2}>
            <CardStatVertical
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.TotalTransacciones}
              subtitle={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              stats={String(transaccionesSemanaPasada[0].totalTransaccionesSemanaPasada)}
              avatarColor='error'
              avatarIcon='tabler-users-group'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipText={String(10)}
              chipColor='error'
              chipVariant='tonal'
            />
          </Grid>
          <Grid item>
            <BarChartRevenueGrowth />
          </Grid>
          <Grid container spacing={4} className='ml-[2.3px] mt-2'>
            <Grid item xs={8}>
              <EarningReportsWithTabs SeriesOrdenes={SeriesOrdenes} SeriesTransacciones={SeriesTransacciones} />
            </Grid>
            <Grid item>
              <SalesByCountries />
            </Grid>
          </Grid>
          <Grid container className='mt-4 ml-[14px]'>
            <Grid item xs={12}>
              <LastTransaction data={data} />
            </Grid>
          </Grid>
        </Grid>
      </div>
    </div>
  )
}
