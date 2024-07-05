'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import DialogCrearEmpresaServicio from '@/components/Reservaciones/Configuracion/Empresas-de-servicios/DialogCrearEmpresaServicio'
import OpenDialogOnElementClick from '@/components/Reservaciones/Configuracion/OpenDialogOnElementClick'

const ButtonCrearEmpresaServicios = () => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        Crear Servicio
      </Button>
    )
  }

  return (
    <>
      <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearEmpresaServicio} />
    </>
  )
}

export default ButtonCrearEmpresaServicios
