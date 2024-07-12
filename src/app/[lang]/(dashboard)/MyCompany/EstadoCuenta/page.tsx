'use client'
import { Grid } from '@mui/material'
import TableEstadoCuenta from '@/components/MyCompanyComponets/EstadoCuenta/TableEstadoCuenta'
import { useParams } from 'next/navigation'

export default function EstadoCuenta() {
  return (
    <div>
      <Grid item xs={12}>
        <TableEstadoCuenta param={useParams()} />
      </Grid>
    </div>
  )
}
