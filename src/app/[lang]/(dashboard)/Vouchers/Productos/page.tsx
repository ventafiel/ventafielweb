'use client'

import CardDetails from '@/components/Comprobantes/CardDetails'
import TableComprobantesProductos from '@/components/Comprobantes/TableComprobantesProductos'
import { Grid } from '@mui/material'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {GetAllProductos} from  '@/libs/ComprobantesApi/ProductosRequest'
import { useEffect, useState } from 'react'



// Vars
const data = [
  {
    title: 24,
    subtitle1: 'In-Store Sales',
    subtitle: '5K orders',
    icon: 'tabler-smart-home'
  },
  {
    title: 165,
    subtitle1: 'Website Sales',

    subtitle: '21K orders',
    icon: 'tabler-device-laptop'
  },
  {
    title: '$2.46k',
    subtitle1: 'Discount',
    subtitle: '6k orders',
    icon: 'tabler-gift'
  },
  {
    title: '$876',
    subtitle1: 'Affiliate',
    subtitle: '150 orders',
    icon: 'tabler-wallet'
  }
]


export default function Vouchers() {

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = UseFidelizacionHook(GetAllProductos,valor.rnc)

  const [Data, SetData] = useState([DataRequest])

  useEffect(()=> {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    }
  },[DataRequest.data])


  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CardDetails data={data} />
        </Grid>
        <Grid item xs={12}>
          <TableComprobantesProductos ProductosData={Data.length > 0 ? Data : []} />
        </Grid>
      </Grid>
    </div>
  )
}
