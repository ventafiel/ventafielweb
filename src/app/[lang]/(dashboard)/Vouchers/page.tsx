'use client'

import { useTheme, styled } from '@mui/material/styles'
import { Box } from '@mui/material'
import ChartsStatus from '@/components/Tickets/ChartsStatus'
import type { ThemeColor } from '@core/types'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import Typs from '@/components/Comprobantes/Typs'
import type { DataTypes2 } from '@/types/apps/Comprobantes/Datatypes'
import ComprobantesListTable from '@/components/Comprobantes/TableComprobantes'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {GetAllComprobantes, GetAllComprobantesCards} from '@/libs/ComprobantesApi/ComprobantesRequest'
import type { FacturaCardsType } from '@/types/apps/Comprobantes/ComprobantesTypes'
import { useEffect, useState } from 'react'



const Wrapper = styled(Box)(({}) => ({
  maxWidth: '1200px',
  margin: '0 auto',
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '6px',
  gridAutoRows: 'minmax(120px, auto)',
  marginLeft: '1px'
}))

const One = styled(Box)({
  gridColumn: '1',
  gap: '8px',
  gridRow: '1 / span 100',
  width: '200px'
})

const Two = styled(Box)({
  gridColumn: '2',
  gridRow: '1/6',
  width: '200px'
})

const Three = styled(Box)({
  gridColumn: '3/5',
  gridRow: '1/6',
  width: '450px'
})

const Four = styled(Box)({
  gridColumn: '5',
  gridRow: '1/5',
  width: '450px'
})

const Five = styled(Box)({
  gridColumn: '1',
  gridRow: '3/5',
  width: '219px'
})

const Six = styled(Box)({
  gridColumn: '2',
  gridRow: '3/5',
  width: '219px'
})

const Seven = styled(Box)({
  gridColumn: '3',
  gridRow: '3/5',
  width: '219px'
})

const Eight = styled(Box)({
  gridColumn: '4',
  gridRow: '3/5',
  width: '219px'
})

const Nine = styled(Box)({
  gridColumn: '1/6',
  gridRow: '5',
})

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

  const [datos] = useState({
    canceladasPorMes  : 0,
    canceladasPorYear  : 0,
    totalPorMes  : 0,
    totalPorYear  : 0,
    tiposConsumos  : [],
    sumaConsumosSemanaPasada  : 0,
    sumaImpuestosSemanaPasada  : 0,
    consumosDelMesPorDia  : [],
    consumosDelAñoPorMes :[],
    porcentajeCanceladasPorMes : 0,
    porcentajeCanceladasPorYear : 0
  })

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const Fecha = new Date()

  const params = {
    rnc : valor.rnc,
    month: Fecha.getMonth()+1,
    year: 2023
  }

  const DataRequest = UseFidelizacionHook(GetAllComprobantes, params)
  const DataRequestCards = UseFidelizacionHook(GetAllComprobantesCards, params)

  type AddGeneralsDataProps = {
    datos?: FacturaCardsType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    canceladasPorMes : datos.canceladasPorMes,
    canceladasPorYear : datos.canceladasPorYear,
    totalPorMes : datos.totalPorMes,
    totalPorYear : datos.totalPorYear,
    tiposConsumos : datos.tiposConsumos,
    sumaConsumosSemanaPasada  : datos.sumaConsumosSemanaPasada,
    sumaImpuestosSemanaPasada   : datos.sumaImpuestosSemanaPasada,
    consumosDelMesPorDia   : datos.consumosDelMesPorDia,
    consumosDelAñoPorMes  :datos.consumosDelMesPorDia,
    porcentajeCanceladasPorMes  : datos.porcentajeCanceladasPorMes,
    porcentajeCanceladasPorYear  : datos.porcentajeCanceladasPorYear
  }

  const [Data, SetData] = useState([DataRequest])
  const [DataCards, SetDataCards] = useState<FacturaCardsType>(initialgenearlData)

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  useEffect(() => {
    if (DataRequestCards.data && typeof DataRequestCards.data === 'object') {
      SetDataCards(prevState => ({ ...prevState, ...DataRequestCards.data }))
    }
  }, [DataRequestCards.data])

  const theme = useTheme()

  function GetValuSeriesMonth() {
    let value =  [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

    if (DataCards.consumosDelAñoPorMes) {
        DataCards.consumosDelAñoPorMes.forEach(element=> {
          value.map(x=> {
                      x.data[MonthMap[element.months]] = element.count
                  })
              }
          )
    }
    else{
      value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
    }

    return value
  }

  function GetValueSeriesDay(){
    let value =  [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,0,0,0,0,0,0,0,0,0,0,0,0,0] }]

    if(DataCards.consumosDelMesPorDia){
      DataCards.consumosDelMesPorDia.forEach(Element=> {
        value.map(x=> {
            x.data[Element.days] = Element.count
        })
      })
    }
    else {
      value =  [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,0,0,0,0,0,0,0,0,0,0,0,0,0] }]
    }

    return value
  }

  const series = GetValuSeriesMonth();

  const SeriesDay = GetValueSeriesDay();

  let FACTURACONVALORFISCAL = 0
  let SINCOMPROBANTE = 0
  let FACTURAGUBERNAMENTAL = 0
  let REGIMENESPECIAL = 0
  let UNICOINGRESO = 0
  let CONSUMIDORFINAL = 0

  DataCards.tiposConsumos?.forEach((x)=> {

    switch (x.nombre_tipo){

      case "FACTURA PARA CREDITO FISCAL":
        FACTURACONVALORFISCAL = x.count
        break;

      case "SIN COMPROBANTE":
        SINCOMPROBANTE = x.count
        break;

      case "FACTURA GUBERNAMENTAL":
        FACTURAGUBERNAMENTAL = x.count
        break;

      case "FACTURA REGIMEN ESPECIAL":
        REGIMENESPECIAL = x.count
        break;

      case "COMPROBANTE UNICO INGRESO":
        UNICOINGRESO = x.count
        break;

      case "FACTURA CONSUMIDOR FINAL":
        CONSUMIDORFINAL = x.count
        break;
      
      case "":
        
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
      progress: Number(DataCards.canceladasPorYear),
      chipText: '+92k',
      chipColor: 'success',
      title: 'Año',
      subtitle: '1.2k new subscriber'
    },
    {
      progress: Number(DataCards.canceladasPorMes),
      chipText: '+38k',
      chipColor: 'success',
      progressColor: 'info',
      title: 'Mes',
      subtitle: '2.4k new orders'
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

  return (
    <div>
      <Wrapper>
        <One>
          <DistributedBarChartOrder
            title='Total'
            subheader='Año Actual'
            Total={String(DataCards.totalPorYear)+'K'}
            Porcertanje='19.05%'
            series={series}
            actionSelectedColor={theme.palette.action.selected}
            width='320px'
            height='220px'
          />
        </One>
        <Two>
          <LineAreaYearlySalesChart
            title='Total'
            subheader='Mes Actual'
            Total={DataCards.totalPorMes!}
            Porcertanje={10}
            series={SeriesDay}
            height="250px"
            width="220px"/>
        </Two>
        <Three>
          <ChartsStatus data={data} title='Total Cancelado' />
        </Three>
        <Four>
          <Typs data={data2} />
        </Four>
        <Five>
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
            height="250px"
            width="220px"/>
        </Five>
        <Six>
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
            height="250px"
            width="220px"/>
        </Six>
        <Seven>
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
            height="250px"
            width="220px"/>
        </Seven>
        <Eight>
          <CardStatVertical
            title='Total de Impuestos'
            subtitle='Last Week'
            stats={String(DataCards.sumaImpuestosSemanaPasada != null ? DataCards.sumaImpuestosSemanaPasada : 0 || 0)}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='success'
            chipVariant='tonal'
            height="250px"
            width="220px"/>
        </Eight>
        <Nine>
          <br/>
          <ComprobantesListTable FacturasData={Data != null ? Data : []} />
        </Nine>
      </Wrapper>
    </div>
  )
}
