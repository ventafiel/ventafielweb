'use client'
import TableClientes from '@/components/E-Commerce/Clientes/TableClientes'
import { Grid } from '@mui/material'
import { useTour } from '@reactour/tour'
import React, { useEffect } from 'react'

function Clientes() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(8)
      localStorage.setItem('currentStep', String(8))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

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
