'use client'

import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import ChartsStatus from '@/components/Comprobantes/CustomCards/ChartsStatusForComprobantes'
import type { ThemeColor } from '@core/types'
import DistributedBarChartOrder from '@/components/Comprobantes/CustomCards/DistributedBarchartOrderForComprobantes'
import CardStatVertical from '@/components/Comprobantes/CustomCards/VerticalForComprobantes'
import LineAreaYearlySalesChart from '@/components/Comprobantes/CustomCards/LineAreaYearlySalesChartForComprobantes'
import Typs from '@/components/Comprobantes/CustomCards/Typs'
import type { DataTypes2 } from '@/types/apps/Comprobantes/Datatypes'
import ComprobantesListTable from '@/components/Comprobantes/TableComprobantes'
import { GetAllComprobantesCards } from '@/libs/ComprobantesApi/ComprobantesRequest'
import type { FacturaCardsType } from '@/types/apps/Comprobantes/ComprobantesTypes'
import { useEffect, useState } from 'react'
import { useTour } from '@reactour/tour'

//import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetAllFiltrosConsumos } from '@/libs/ComprobantesApi/VentasRequest'
import type { FiltroType } from '@/types/apps/Comprobantes/Ventas'

const MonthMap: { [key: string]: number } = {
  January: 0,
  February: 1,
  March: 2,
  April: 3,
  May: 4,
  June: 5,
  July: 6,
  August: 7,
  September: 8,
  October: 9,
  November: 10,
  December: 11
}

export default function Vouchers() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const [año, setAño] = useState<string>(new Date().getFullYear().toString())
  const [mes, setMes] = useState<string>(new Date().getMonth().toString() + 1)

  const handleAñoState = (state: string) => {
    setAño(state)
  }

  const handleMesState = (state: string) => {
    setMes(state)
  }

  const [datos] = useState({
    canceladasPorMes: 0,
    canceladasPorYear: 0,
    totalPorMes: 0,
    totalPorYear: 0,
    tiposConsumos: [],
    sumaConsumosSemanaPasada: 0,
    sumaImpuestosSemanaPasada: 0,
    consumosDelMesPorDia: [],
    consumosDelAñoPorMes: [],
    porcentajeCanceladasPorMes: 0,
    porcentajeCanceladasPorYear: 0
  })

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params = {
    rnc: valor.rnc,
    clienteId: valor.clienteId,

    month: mes,
    year: año
  }

  type AddGeneralsDataProps = {
    datos?: FacturaCardsType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    canceladasPorMes: datos.canceladasPorMes,
    canceladasPorYear: datos.canceladasPorYear,
    totalPorMes: datos.totalPorMes,
    totalPorYear: datos.totalPorYear,
    tiposConsumos: datos.tiposConsumos,
    sumaConsumosSemanaPasada: datos.sumaConsumosSemanaPasada,
    sumaImpuestosSemanaPasada: datos.sumaImpuestosSemanaPasada,
    consumosDelMesPorDia: datos.consumosDelMesPorDia,
    consumosDelAñoPorMes: datos.consumosDelMesPorDia,
    porcentajeCanceladasPorMes: datos.porcentajeCanceladasPorMes,
    porcentajeCanceladasPorYear: datos.porcentajeCanceladasPorYear
  }

  const [DataCards, SetDataCards] = useState<FacturaCardsType>(initialgenearlData)

  useEffect(() => {
    GetAllComprobantesCards(params).then(response => {
      console.log(response)
      SetDataCards(prevent => ({ ...prevent, ...response }))
    })
  }, [año, mes])

  const theme = useTheme()

  function GetValuSeriesMonth() {
    let value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

    if (DataCards.consumosDelAñoPorMes) {
      DataCards.consumosDelAñoPorMes.forEach(element => {
        value.map(x => {
          x.data[MonthMap[element.months]] = element.count
        })
      })
    } else {
      value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
    }

    return value
  }

  function GetValueSeriesDay() {
    let value = [
      { data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }
    ]

    if (DataCards.consumosDelMesPorDia) {
      DataCards.consumosDelMesPorDia.forEach(Element => {
        value.map(x => {
          x.data[Element.days] = Element.count
        })
      })
    } else {
      value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
    }

    return value
  }

  const series = GetValuSeriesMonth()

  const SeriesDay = GetValueSeriesDay()

  let FACTURACONVALORFISCAL = 0
  let SINCOMPROBANTE = 0
  let FACTURAGUBERNAMENTAL = 0
  let REGIMENESPECIAL = 0
  let UNICOINGRESO = 0
  let CONSUMIDORFINAL = 0

  DataCards.tiposConsumos?.forEach(x => {
    switch (x.nombre_tipo) {
      case 'FACTURA PARA CREDITO FISCAL':
        FACTURACONVALORFISCAL = x.count
        break

      case 'SIN COMPROBANTE':
        SINCOMPROBANTE = x.count
        break

      case 'FACTURA GUBERNAMENTAL':
        FACTURAGUBERNAMENTAL = x.count
        break

      case 'FACTURA REGIMEN ESPECIAL':
        REGIMENESPECIAL = x.count
        break

      case 'COMPROBANTE UNICO INGRESO':
        UNICOINGRESO = x.count
        break

      case 'FACTURA CONSUMIDOR FINAL':
        CONSUMIDORFINAL = x.count
        break

      case '':
    }
  })

  type DataType = {
    title: string
    chipText: string
    progress: number
    subtitle: string
    chipColor?: ThemeColor
    progressColor?: ThemeColor
  }

  const data: DataType[] = [
    {
      progress: parseFloat(Number(DataCards.porcentajeCanceladasPorYear).toFixed(1)),
      chipText: String(DataCards.canceladasPorYear),
      chipColor: 'success',
      title: 'Año',
      subtitle: String(DataCards.canceladasPorYear)
    },
    {
      progress: parseFloat(Number(DataCards.porcentajeCanceladasPorMes).toFixed(1)),
      chipText: String(DataCards.canceladasPorMes),
      chipColor: 'success',
      progressColor: 'info',
      title: 'Mes',
      subtitle: String(DataCards.canceladasPorMes)
    }
  ]

  const data2: DataTypes2[] = [
    {
      title: 'Consumidor Final',
      subtitle: 'United States',
      trendNumber: CONSUMIDORFINAL || 0,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'primary',
      avatarIconSize: 28,
      avatarIcon: 'tabler-cube'
    },
    {
      title: 'Valor Fiscal',
      subtitle: 'India',
      trendNumber: FACTURACONVALORFISCAL || 0,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'success',
      avatarIconSize: 28,
      avatarIcon: 'tabler-circle-check'
    },
    {
      title: 'Gubernamental',
      subtitle: 'Australia',
      trendNumber: FACTURAGUBERNAMENTAL || 0,
      trend: 'negative',
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'warning',
      avatarIconSize: 28,
      avatarIcon: 'tabler-circle-percentage'
    },
    {
      title: 'Regimen Especial',
      subtitle: 'France',
      trendNumber: REGIMENESPECIAL || 0,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'info',
      avatarIconSize: 28,
      avatarIcon: 'tabler-clock'
    },
    {
      title: 'Unico Ingreso',
      subtitle: 'China',
      trendNumber: UNICOINGRESO || 0,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'error',
      avatarIconSize: 28,
      avatarIcon: 'tabler-users'
    },
    {
      title: 'Consumidor Final',
      subtitle: 'China',
      trendNumber: CONSUMIDORFINAL || 0,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'error',
      avatarIconSize: 28,
      avatarIcon: 'tabler-users'
    },
    {
      title: 'Sin Comprobantes',
      subtitle: 'China',
      trendNumber: SINCOMPROBANTE || 0,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'error',
      avatarIconSize: 28,
      avatarIcon: 'tabler-users'
    }
  ]

  const [datosFiltros] = useState({
    productos: [{ nombre: '' }],
    getOperarios: [{ usuario: '' }],
    getTerminales: [
      {
        terminal: ''
      }
    ],
    getClientes: [{ nombre: '' }],
    tiposFacturas: { tipos: [{ nombre: '', tipo: 0 }] },
    Sucursales: [
      {
        rnc: '',
        nombre: ''
      }
    ]
  })

  type AddGeneralsDataPropsFiltros = {
    datos?: FiltroType
  }

  const initalGenerateFiltro: AddGeneralsDataPropsFiltros['datos'] = {
    productos: [{ nombre: String(datosFiltros.productos.map(x => x.nombre)) }],
    getOperarios: [{ usuario: String(datosFiltros.getOperarios.map(x => x.usuario)) }],
    getTerminales: [{ terminal: String(datosFiltros.getTerminales.map(x => x.terminal)) }],
    getClientes: [{ nombre: String(datosFiltros.getClientes.map(x => x.nombre)) }],
    tiposFacturas: {
      tipos: [
        {
          nombre: String(datosFiltros.tiposFacturas.tipos.map(x => x.nombre)),
          tipo: Number(datosFiltros.tiposFacturas.tipos.map(x => x.tipo))
        }
      ]
    },
    sucursales: [
      {
        rnc: String(datosFiltros.Sucursales.map(x => x.rnc)),
        nombre: String(datosFiltros.Sucursales.map(x => x.nombre))
      }
    ]
  }

  const DataRequestFiltros = async () => {
    const res = await GetAllFiltrosConsumos(valor.rnc);

    SetFiltroData(res);
  }

  //  const [Data] = useState()
  const [FiltroData, SetFiltroData] = useState<FiltroType>(initalGenerateFiltro)

  useEffect(() => {
    DataRequestFiltros()
  }, [])


  return (
    <div>
      <div className='flex step-1'>
        <div className='w-[65%]'>
          <Grid container spacing={2}>
            <Grid item xs={4.4}>
              <DistributedBarChartOrder
                title='Total'
                subheader='Año Actual'
                Total={String(DataCards.totalPorYear)}
                Porcertanje='19.05%'
                series={series}
                actionSelectedColor={theme.palette.action.selected}
                width='320px'
                height='270px'
              />
            </Grid>
            <Grid item xs={3.2}>
              <LineAreaYearlySalesChart
                title='Total'
                subheader='Mes Actual'
                Total={DataCards.totalPorMes!}
                Porcertanje={10}
                series={SeriesDay}
                height='270px'
                width='230px'
              />
            </Grid>
            <Grid item>
              <ChartsStatus data={data} title='Total Cancelado' />
            </Grid>
          </Grid>
          <Grid container spacing={2} className='mt-[8px]'>
            <Grid item xs={3}>
              <CardStatVertical
                title='Producto'
                subtitle='Last Week'
                stats={String(10)}
                avatarColor='error'
                avatarIcon='tabler-credit-card'
                avatarSkin='light'
                avatarSize={44}
                avatarIconSize={28}
                chipText={String(10)}
                chipColor='error'
                chipVariant='tonal'
              />
            </Grid>
            <Grid item xs={3}>
              <CardStatVertical
                title='10% de Ley'
                subtitle='Last Week'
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
            <Grid item xs={3}>
              <CardStatVertical
                title='SubTotal'
                subtitle='Last Week'
                stats={String(DataCards.sumaConsumosSemanaPasada != null ? DataCards.sumaConsumosSemanaPasada : 0 || 0)}
                avatarColor='success'
                avatarIcon='tabler-currency-dollar'
                avatarSkin='light'
                avatarSize={44}
                avatarIconSize={28}
                chipText={String(10)}
                chipColor='success'
                chipVariant='tonal'
              />
            </Grid>
            <Grid item>
              <CardStatVertical
                title='Total de Impuestos'
                subtitle='Last Week'
                stats={String(
                  DataCards.sumaImpuestosSemanaPasada != null ? DataCards.sumaImpuestosSemanaPasada : 0 || 0
                )}
                avatarColor='success'
                avatarIcon='tabler-currency-dollar'
                avatarSkin='light'
                avatarSize={44}
                avatarIconSize={28}
                chipText={String(10)}
                chipColor='success'
                chipVariant='tonal'
              />
            </Grid>
          </Grid>
        </div>
        <div>
          <Typs data={data2} />
        </div>
      </div>
      <div className='pt-5'>
        <ComprobantesListTable FiltroData={FiltroData} handleAnioState={handleAñoState} handleMesState={handleMesState} />
      </div>
    </div>
  )
}
