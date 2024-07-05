'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import DialogCrearRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/DialogCrearRestaurante'
import OpenDialogOnElementClick from '@/components/Reservaciones/Configuracion/OpenDialogOnElementClick'

const ButtonCrearRestaurante = () => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        Crear Restaurante
      </Button>
    )
  }

  return (
    <>
      <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearRestaurante} />
    </>
  )
}

export default ButtonCrearRestaurante
