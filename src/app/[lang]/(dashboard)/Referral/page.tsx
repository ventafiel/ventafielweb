'use client'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'

// import { AppReactApexReferrissCharts } from '@/components/LoyaltyComponents/Clientes/AppReactApexReferrisCharts'
import TableReferimientos from '@/components/Referral/TableReferred'
import { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import {
  GetUsuariosReferidos,
  GetIndiceConversionReferido,
  GetConversionesPendientes,
  GetPromedioReferidosDiarios,
  GetClientesPotenciales,
  GetCodeReferimiento
} from '@/libs/ReferimientosAPi/ReferimientosRequest'
import { useTour } from '@reactour/tour'

type cards = {
  result: {
    totalSemanaActual: number
    usuariosReferidos: number
    totalSemana1: number
    totalSemana2: number
    totalSemana3: number
  }
  promedioReferidosDiarios: number
  clientesPotencialesMesActual: number
  conversionesPendientes: number
  indiceConversionReferidos: number
}

export default function Referral() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const Valores = JSON.parse(localStorage.getItem('Values')!)

  const [updated, setUpdate] = useState(false)

  const [code, Setcode] = useState('')

  const updateCards = () => {
    setUpdate(updated => !updated)
  }

  const initialData: cards = {
    result: { totalSemanaActual: 0, usuariosReferidos: 0, totalSemana1: 0, totalSemana2: 0, totalSemana3: 0 },
    promedioReferidosDiarios: 0,
    clientesPotencialesMesActual: 0,
    conversionesPendientes: 0,
    indiceConversionReferidos: 0
  }

  const [data, setData] = useState<cards>(initialData)

  //const [cards, SetCards] = useState([])

  useEffect(() => {
    GetUsuariosReferidos(Valores.empresaId).then(response => {
      setData(prevState => ({
        ...prevState,
        result: {
          totalSemanaActual: response.result.totalSemanaActual,
          usuariosReferidos: response.result.usuariosReferidos,
          totalSemana1: response.result.totalSemana1,
          totalSemana2: response.result.totalSemana2,
          totalSemana3: response.result.totalSemana3
        }
      }))
    })
    GetIndiceConversionReferido(Valores.empresaId).then(response => {
      setData(prevState => ({ ...prevState, indiceConversionReferidos: response[0]?.indiceConversionReferidos }))
    })
    GetConversionesPendientes(Valores.empresaId).then(response => {
      setData(prevState => ({ ...prevState, conversionesPendientes: response[0]?.conversionesPendientes }))
    })
    GetPromedioReferidosDiarios(Valores.empresaId).then(response => {
      setData(prevState => ({ ...prevState, promedioReferidosDiarios: response[0]?.promedioReferidosDiarios }))
    })
    GetClientesPotenciales(Valores.empresaId).then(response => {
      setData(prevState => ({ ...prevState, clientesPotencialesMesActual: response[0]?.clientesPotencialesMesActual }))
    })
    GetCodeReferimiento(Valores.usuarioid).then(response => {
      Setcode(response[0].codigo)
    })
  }, [updated])

  function GetValuSeriesMonth() {
    const value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

    // if (CardData.consumosLastYearByMonth) {
    //   CardData.consumosLastYearByMonth.forEach(element => {
    //     value.map(x => {
    //       x.data[MonthMap[element.months]] = element.count
    //     })
    //   })
    // } else {
    //   value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
    // }

    return value
  }

  // const value = [8, 1, 2, 0, 5]

  const FacturasPerMonths = GetValuSeriesMonth()
  const Theme = useTheme()

  return (
    <div style={{ display: 'flex' }}>
      <Grid container>
        <Grid container spacing={6} className='mb-4 step-1'>
          <Grid item xs={8} sm={6} md={4} lg={2.2}>
            <LineAreaYearlySalesChart
              title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.UsuariosReferidos.titulo}
              subheader={TraduccionPages(useParams())?.Referimiento.ReferidosCards.UsuariosReferidos.subtitulo}
              Total={data.result.usuariosReferidos}
              series={[
                {
                  data: [
                    data.result.totalSemana1,
                    data.result.totalSemana2,
                    data.result.totalSemana3,
                    data.result.totalSemanaActual
                  ]
                }
              ]}
              height='300px'
              width='220px'
            />
          </Grid>
          <Grid item xs={8} sm={6} md={4} lg={2.2}>
            <RadialBarChart
              title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Indice.titulo}
              subheader=''
              Total={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Indice.subtitulo}
              Porcertanje={String(data.indiceConversionReferidos.toFixed(2))}
              chartColor={[Theme.palette.warning.main]}
            />
          </Grid>
          <Grid item xs={8} sm={6} md={4} lg={2.2}>
            <DistributedBarChartOrder
              title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Conversiones.titulo}
              subheader={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Conversiones.subtitulo}
              Total={String(data.conversionesPendientes)}
              Porcertanje=''
              series={FacturasPerMonths}
              actionSelectedColor={Theme.palette.action.selected}
            ></DistributedBarChartOrder>
          </Grid>
          <Grid item xs={8} sm={6} md={4} lg={2.2}>
            <CardStatsVertical
              title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Promedio.titulo}
              subtitle={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Promedio.subtitulo}
              stats={String(data.promedioReferidosDiarios)}
              avatarColor='success'
              avatarIcon='tabler-currency-dollar'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipText={String(data.promedioReferidosDiarios)}
              chipColor='success'
              chipVariant='tonal'
            />
          </Grid>

          {/* <Grid item xs={8} sm={6} md={4} lg={2.2}>
            <AppReactApexReferrissCharts
              title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Clientes.titulo}
              subheader={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Clientes.subtitulo}
              monto={data.clientesPotencialesMesActual}
              percent={'0%'}
              serverMode='dark'
              series={
                value}
              height='300px'
              width='350px'
            ></AppReactApexReferrissCharts>
          </Grid> */}
        </Grid>
        <Grid item xs={12}>
          <TableReferimientos updateCards={updateCards} code={code ?? ''} />
        </Grid>
      </Grid>
    </div>
  )
}
