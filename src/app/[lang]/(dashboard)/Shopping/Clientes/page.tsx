'use client'
import TableClients from '@/components/E-Commerce/Clientes/TableClients'
import { Grid } from '@mui/material'
import React from 'react'

function Clientes() {


  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <TableClients />
        </Grid>
      </Grid>
    </div>
  )
}

export default Clientes
