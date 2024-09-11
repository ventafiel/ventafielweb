'use client'
import { Grid } from '@mui/material'
import TableEstadoCuenta from '@/components/MyCompanyComponets/EstadoCuenta/TableEstadoCuenta'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import { useEffect } from 'react'

export default function EstadoCuenta() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(39)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  return (
    <div>
      <Grid item xs={12}>
        <TableEstadoCuenta param={useParams()} />
      </Grid>
    </div>
  )
}
