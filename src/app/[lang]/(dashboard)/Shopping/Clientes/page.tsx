'use client'
import TableClientes from '@/components/E-Commerce/Clientes/TableClientes'
import { Grid } from '@mui/material'
import React from 'react'

function Clientes() {
  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <TableClientes tableData={[{}]} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Clientes
