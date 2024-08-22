import CardPrincipalGeneracion from '@/components/Tickets/CardPrincipalGeneracion'
import FiltrosGeneracionTickets from '@/components/Tickets/FiltrosGeneracionTickets'
import TableTicketsGenerar from '@/components/Tickets/TableTicketsGenerar'
import { Grid } from '@mui/material'

export default function GenerarTickets() {
  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={6} md={6} className='flex gap-4 items-center'>
          <CardPrincipalGeneracion />
        </Grid>

        <Grid item xs={6} md={6} className='flex gap-4 items-center'>
          <FiltrosGeneracionTickets />
        </Grid>
        <Grid item xs={6} md={12} className='flex gap-4 items-center'>
          <TableTicketsGenerar />
        </Grid>
      </Grid>
    </>
  )
}
