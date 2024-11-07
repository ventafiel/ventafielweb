'use client'

import CardsCrm from '@/components/CRM/CardsCrm'
import TableComisiones from '@/components/CRM/Comisiones/TableComisiones'
import { Grid } from '@mui/material'

export default function ComisionesPage() {
  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm plantype='' selectedSellerId='' />
        </Grid>
        <Grid item xs={12}>
          <TableComisiones></TableComisiones>
        </Grid>
      </Grid>
    </div>
  )
}
