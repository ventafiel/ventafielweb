'use client'
import CardDetails from '@/components/Comprobantes/CardDetails'
import { TraduccionPages } from '@/utils/TraduccionPages'
import TableProducts from '@components/E-Commerce/TableProducts'
import { Grid } from '@mui/material'
import { useParams } from 'next/navigation'

// Vars

// const tableData = []

function Productos() {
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

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CardDetails data={data} />
        </Grid>
        <Grid item xs={12}>
          <TableProducts tableData={[{}]} params={useParams()} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Productos
