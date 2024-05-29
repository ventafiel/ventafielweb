import CardDetails from '@/components/Comprobantes/CardDetails'
import TableComprobantesProductos from '@/components/Comprobantes/TableComprobantesProductos'
import { Grid } from '@mui/material'

import type { ProductsTypes } from '@/types/apps/Comprobantes/ProductsTypes'

const producto: ProductsTypes[] = [
  {
    rnc: '130159777',
    codigo: '1',
    barra: null,
    nombre: 'GASOLINA PREMIUM',
    precio: 252.2,
    itbis: 'Si',
    monto_itbis: '18.00',
    dividir: 'No',
    unidad: 'Galon',
    cambio_dia: 'Sab',
    cambio_precio: '252.20',
    cambio_programar: 'S',
    monto_genera_consurso: '0.00',
    propina: 'No'
  }
]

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
  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CardDetails data={data} />
        </Grid>
        <Grid item xs={12}>
          <TableComprobantesProductos ProductosData={producto} />
        </Grid>
      </Grid>
    </div>
  )
}
