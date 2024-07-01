import TicketsDenominacionesTable from '@/components/Tickets/TicketsDenominacionesTable'
import { Grid } from '@mui/material'

export default function Ordenes() {
  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12} lg={5}>
          <TicketsDenominacionesTable />
        </Grid>
      </Grid>
    </>
  )
}
