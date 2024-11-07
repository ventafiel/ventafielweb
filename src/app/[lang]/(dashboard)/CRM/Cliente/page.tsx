'use client'

import CardsCrm from '@/components/CRM/CardsCrm'
import TablaClientes from '@/components/CRM/Clientes/TableClientes'
import { Grid } from '@mui/material'

export default function CRM() {
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm plantype='=' selectedSellerId=']' />
        </Grid>
        <Grid item xs={12}>
          <TablaClientes />
        </Grid>
      </Grid>
    </>
  )
}
