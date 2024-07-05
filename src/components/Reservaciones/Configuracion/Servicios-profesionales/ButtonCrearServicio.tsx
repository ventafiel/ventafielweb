'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import DialogCrearServicio from '@/components/Reservaciones/Configuracion/Servicios-profesionales/DialogCrearServicio'
import OpenDialogOnElementClick from '@/components/Reservaciones/Configuracion/OpenDialogOnElementClick'

const ButtonCrearServicio = () => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        Crear servicio
      </Button>
    )
  }

  return (
    <>
      <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearServicio} />
    </>
  )
}

export default ButtonCrearServicio
