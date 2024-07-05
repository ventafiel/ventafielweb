'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import DialogCrearServicio from '@/components/Reservaciones/Configuracion/Servicio/DialogCrearServicio'
import DialogCrearRestaurante from '@/components/Reservaciones/Configuracion/Restaurante/DialogCrearRestaurante'
import DialogCrearSalon from '@/components/Reservaciones/Configuracion/Salon/DialogCrearSalon'
import OpenDialogOnElementClick from '@/components/Reservaciones/Configuracion/OpenDialogOnElementClick'

const ButtonCrearSalon = () => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        Crear Restaurante
      </Button>
    )
  }

  return (
    <>
      <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearSalon} />
    </>
  )
}

export default ButtonCrearSalon
