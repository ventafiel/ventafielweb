'use client'
import TableComprobantesVentas from "@/components/Comprobantes/TableComprobantesVentas"
import LineAreaYearlySalesChart from "@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart"
import CardStatsVertical from "@/components/card-statistics/Vertical"
import UseFidelizacionHook from "@/hooks/UseFidelizacionRequestApi"
import {GetAllConsumos, GetAllConsumosCards} from "@/libs/ComprobantesApi/VentasRequest"
import { Grid } from "@mui/material"
import { useEffect, useState } from "react"
import type {VentasCardsType} from "@/types/apps/Comprobantes/Ventas"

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

export default function Giftcard() {

    const [datos] = useState({
        consumosLastYearByMonth: [],
        consumosSemanaPasada: 0,
        impuestoSemanaPasada: 0,
        propinaSemanaPasada: 0,
        totalSemanaPasada: 0
    })

    type AddGeneralsDataProps = {
        datos?: VentasCardsType
      }
    
      const initialgenearlData: AddGeneralsDataProps['datos'] = {
        consumosLastYearByMonth: datos.consumosLastYearByMonth,
        consumosSemanaPasada: datos.consumosSemanaPasada,
        impuestoSemanaPasada: datos.impuestoSemanaPasada,
        propinaSemanaPasada: datos.propinaSemanaPasada,
        totalSemanaPasada: datos.totalSemanaPasada
      }

    const valor = JSON.parse(localStorage.getItem('Values')!)

    const params = {
      rnc : valor.rnc,
      fechaDesde: '2023/05/20',
      fechaHasta:'2023/06/30',
      ClienteId: valor.clienteId
    }
  
    const DataRequest = UseFidelizacionHook(GetAllConsumos, params)
    const DataRequestCards = UseFidelizacionHook(GetAllConsumosCards, params)

    const [Data, SetData] = useState([DataRequest]);
    const [CardData, SetCardData] = useState<VentasCardsType>(initialgenearlData);

    useEffect(()=> {
        if (DataRequest.data && typeof DataRequest.data === 'object') {
            SetData(...[DataRequest.data])
          }
    }, [DataRequest.data])

    useEffect(()=> {
        if(DataRequestCards.data && typeof DataRequestCards.data === 'object'){
            SetCardData(prevState => ({ ...prevState, ...DataRequestCards.data }))
        }
    }, [DataRequestCards.data])

    function GetValuSeriesMonth() {
        let value =  [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
    
        if (CardData.consumosLastYearByMonth) {
            CardData.consumosLastYearByMonth.forEach(element=> {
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
      
    const FacturasPerMonths = GetValuSeriesMonth()

    return (
        <div style={{display: 'flex'}}>
            <Grid container spacing={6} >
                <Grid item xs={8} sm={6} md={4} lg={2.4}>
                    <LineAreaYearlySalesChart
                    title='Total'
                    subheader='Mes Actual'
                    Total={20}
                    Porcertanje={10}
                    series={FacturasPerMonths}
                    height="250px"
                    width="220px"/>
                </Grid>
                <Grid item xs={8} sm={6} md={4} lg={2.4}>
                   <CardStatsVertical
                    title='Productos'
                    subtitle='Last Week'
                    stats={String(CardData.consumosSemanaPasada)+'k'}
                    avatarColor='success'
                    avatarIcon='tabler-currency-dollar'
                    avatarSkin='light'
                    avatarSize={44}
                    avatarIconSize={28}
                    chipText={String(CardData.consumosSemanaPasada)+'k'}
                    chipColor='success'
                    chipVariant='tonal'
                    height="250px"
                    width="220px"/>
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={2.5}>
                <CardStatsVertical
                    title='Total Impuestos'
                    subtitle='Last Week'
                    stats={String(CardData.impuestoSemanaPasada)+'k'}
                    avatarColor='error'
                    avatarIcon='tabler-credit-card'
                    avatarSkin='light'
                    avatarSize={44}
                    avatarIconSize={28}
                    chipText={String(CardData.impuestoSemanaPasada)+'k'}
                    chipColor='error'
                    chipVariant='tonal'
                    height="250px"
                    width="220px"/>
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={2.6}>
                <CardStatsVertical
                    title='Total Propina'
                    subtitle='Last Week'
                    stats={String(CardData.propinaSemanaPasada)+'k'}
                    avatarColor='primary'
                    avatarIcon='tabler-credit-card'
                    avatarSkin='light'
                    avatarSize={44}
                    avatarIconSize={28}
                    chipText={String(CardData.propinaSemanaPasada)+'k'}
                    chipColor='primary'
                    chipVariant='tonal'
                    height="250px"
                    width="220px"/>
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={2}>
                <CardStatsVertical
                    title='Total General'
                    subtitle='Last Week'
                    stats={String(CardData.totalSemanaPasada)+'k'}
                    avatarColor='info'
                    avatarIcon='tabler-credit-card'
                    avatarSkin='light'
                    avatarSize={44}
                    avatarIconSize={28}
                    chipText={String(CardData.totalSemanaPasada)+'k'}
                    chipColor='info'
                    chipVariant='tonal'
                    height="250px"
                    width="220px"/>
                </Grid>
                <Grid item xs={12}  >
                <TableComprobantesVentas ProductosData={Data != null ? Data : []} />
            </Grid>
            </Grid>
            <br/>

        </div>
    )
}
