'use client'
import { Grid } from '@mui/material'

import TableClientes from '@/components/Suscripciones/TableClientes'
import CardsClientes from '@/components/Suscripciones/CardsClientes'

export default function Suscripciones() {

  return (
    <div>
      <Grid container spacing={6}>
        <CardsClientes />
        <Grid item xs={12}>
          <TableClientes />
        </Grid>
      </Grid>
    </div>
  )
}
