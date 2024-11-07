'use client'

import CardsCrm from '@/components/CRM/CardsCrm'
import TableVendedores from '@/components/CRM/Vendedores/TableVendedores'
import { Grid } from '@mui/material'

export default function CRM() {
  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm plantype='' selectedSellerId='' />
        </Grid>
        <Grid item xs={12}>
          <TableVendedores />
        </Grid>
      </Grid>
    </div>
  )
}
