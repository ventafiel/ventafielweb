import StatisticsCards from '@/components/Tickets/StatisticsCards'
import TicketsOrdenTable from '@/components/Tickets/TicketsOrdenTable'

import type { ThemeColor } from '@core/types'
import { Grid } from '@mui/material'

type DataType = {
  icon: string
  stats: string
  title: string
  color: ThemeColor
}

export default function Ordenes() {
  const data: DataType[] = [
    {
      stats: '230k',
      title: 'Ordenes ',
      color: 'primary',
      icon: 'tabler-checkup-list'
    },
    {
      color: 'warning',
      stats: '8.549k',
      title: 'Por Consumir',
      icon: 'tabler-rotate-clockwise-2'
    },
    {
      color: 'primary',
      stats: '1.423k',
      title: 'Total',
      icon: 'tabler-ticket'
    },
    {
      stats: '$9745',
      color: 'success',
      title: 'Activos',
      icon: 'tabler-circle-check'
    },
    {
      stats: '$9745',
      color: 'secondary',
      title: 'Inactivo',
      icon: 'tabler-circle-x'
    }
  ]

  const datatable = [
    {
      numero: '021'
    }
  ]

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <StatisticsCards data={data} />
        </Grid>
        <Grid item xs={12}>
          <TicketsOrdenTable tableData={datatable} />
        </Grid>
      </Grid>
    </>
  )
}
