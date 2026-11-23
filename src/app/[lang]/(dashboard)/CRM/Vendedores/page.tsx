'use client'

// import CardsCrm from '@/components/CRM/CardsCrm'

import { Grid } from '@mui/material'
import CRM_Vendedores_Navigation from '@/components/CRM/Vendedores/CRM_Vendedores_Navigation'

export default function CRM() {
  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          {/* <CardsCrm /> */}
        </Grid>
        <Grid item xs={12}>
          <CRM_Vendedores_Navigation/>
        </Grid>
      </Grid>
    </div>
  )
}
