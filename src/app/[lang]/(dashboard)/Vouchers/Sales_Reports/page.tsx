'use client'
import TableComprobantesVentas from "@/components/Comprobantes/TableComprobantesVentas"
import LineAreaYearlySalesChart from "@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart"
import CardStatsVertical from "@/components/card-statistics/Vertical"
import UseFidelizacionHook from "@/hooks/UseFidelizacionRequestApi"
import {GetAllConsumosCards, GetAllFiltrosConsumos} from "@/libs/ComprobantesApi/VentasRequest"
import {Grid}  from "@mui/material"
import { useEffect, useState } from "react"
import type {VentasCardsType, FiltroType} from "@/types/apps/Comprobantes/Ventas"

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

    const [datosFiltros] = useState({
        productos:[{nombre: ''}],
        getOperarios: [{usuario: ''}],
        getTerminales:  [{
            terminal: ''
        }],
        getClientes:  [{nombre: ''}],
        tiposFacturas: {tipos:[{nombre:'', tipo: 0}]},
        Sucursales: [{
            rnc: '',
            nombre: ''
        }]
    })

    type AddGeneralsDataPropsFiltros = {
        datos?: FiltroType
    }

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

    const initalGenerateFiltro: AddGeneralsDataPropsFiltros['datos'] = {
        productos: [{nombre : String(datosFiltros.productos.map(x=> x.nombre))}],
        getOperarios:  [{usuario :String(datosFiltros.getOperarios.map(x=> x.usuario))}],
        getTerminales: [{terminal: String(datosFiltros.getTerminales.map(x=> x.terminal))}],
        getClientes:  [{nombre: String(datosFiltros.getClientes.map(x=> x.nombre))}],
        tiposFacturas: {tipos: [{nombre:String(datosFiltros.tiposFacturas.tipos.map(x=>x.nombre)), tipo:Number(datosFiltros.tiposFacturas.tipos.map(x=> x.tipo))}]},
        sucursales: [
            {
                rnc: String(datosFiltros.Sucursales.map(x=> x.rnc)),
                nombre: String(datosFiltros.Sucursales.map(x=> x.nombre))
            }
        ]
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

  const valor = JSON.parse(localStorage.getItem('Values')!)

    const DataRequestCards = UseFidelizacionHook(GetAllConsumosCards, valor.rnc)
    const DataRequestFiltros = UseFidelizacionHook(GetAllFiltrosConsumos, valor.rnc);

    const [Data] = useState();
    const [CardData, SetCardData] = useState<VentasCardsType>(initialgenearlData);
    const [FiltroData, SetFiltroData] = useState<FiltroType>(initalGenerateFiltro);


    useEffect(()=> {

        if(DataRequestCards.data && typeof DataRequestCards.data === 'object'){
            SetCardData(prevState => ({ ...prevState, ...DataRequestCards.data }))
        }

        if(DataRequestFiltros.data && typeof DataRequestFiltros.data === 'object'){
            SetFiltroData(prev => ({...prev, ...DataRequestFiltros.data}))
        }
        
    }, [DataRequestCards.data])


  function GetValuSeriesMonth() {
    let value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

    if (CardData.consumosLastYearByMonth) {
      CardData.consumosLastYearByMonth.forEach(element => {
        value.map(x => {
          x.data[MonthMap[element.months]] = element.count
        })
      })
    } else {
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
                <TableComprobantesVentas ProductosData={Data != null ? Data : []} FiltroData={FiltroData} />
            </Grid>
            </Grid>
            <br/>

        </div>
    )
}
