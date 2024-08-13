'use client'

import TableTicketsProducts from '@/components/Tickets/ProductsComponents/TableTicketsProducts'
import { Grid } from '@mui/material'

import CardDetails from '@/components/Comprobantes/CardDetails'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetProductos } from '@/libs/Tickets/TicketsMain.js'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'

export default function Products() {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const data = [
    {
      title: 24,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.VentasEnLaTienda,
      subtitle: '5K ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-smart-home'
    },
    {
      title: 165,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.VentasdeSitioWeb,

      subtitle: '21K ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-device-laptop'
    },
    {
      title: '$2.46k',
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Descuento,
      subtitle: '6k ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-gift'
    },
    {
      title: '$876',
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Afiliados,
      subtitle: '150 ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-wallet'
    }
  ]

  const datatable: any[] = UseFidelizacionHook(GetProductos, valor.rnc).data

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CardDetails data={data} />
        </Grid>
        <Grid item xs={12}>
          <TableTicketsProducts tableData={datatable} />
        </Grid>
      </Grid>
    </>
  )
}
