import CardDetails from '@/components/Comprobantes/CardDetails'
import TableProducts from '@components/E-Commerce/TableProducts'
import { Grid } from '@mui/material'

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

// const tableData = []

function Productos() {
  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CardDetails data={data} />
        </Grid>
        <Grid item xs={12}>
          <TableProducts tableData={[{}]} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Productos
