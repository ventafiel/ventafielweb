'use client'
import React, { useEffect, useState } from 'react'

import Grid from '@mui/material/Grid'

import SucursalesListTable from '@/components/LoyaltyComponents/Clientes/TableSucursales'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'

const Sucursales = () => {
  const SucursalesData = UseFidelizacionRequestApi(GetSucursales, '130159777')

  const [value, setValue] = useState(...[SucursalesData.data])

  useEffect(() => {
    setValue(SucursalesData.data)
  }, [SucursalesData.data])

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <SucursalesListTable SucursalesData={value} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Sucursales
