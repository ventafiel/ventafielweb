'use client'
import CardsCrm from '@/components/CRM/CardsCrm'
import TableCRM from '@/components/CRM/TableCRM'
import { Grid } from '@mui/material'

export default function CRM() {
  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm />
        </Grid>
        <Grid item xs={12}>
          <TableCRM />
        </Grid>
      </Grid>
    </div>
  )
}
