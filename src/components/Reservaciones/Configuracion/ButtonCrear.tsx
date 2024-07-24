'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import DialogCrearRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/DialogCrearRestaurante'

import DialogCrearServicio from '@/components/Reservaciones/Configuracion/Servicios-profesionales/DialogCrearServicio'

import DialogCrearEmpresaServicio from '@/components/Reservaciones/Configuracion/Empresas-de-servicios/DialogCrearEmpresaServicio'

import OpenDialogOnElementClick from '@/components/Reservaciones/Configuracion/OpenDialogOnElementClick'

const ButtonCrearSalon = ({ buttonTitle, tipoNegocio, data }: { buttonTitle: string; tipoNegocio: string, data:any }) => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        {buttonTitle}
      </Button>
    )
  }

  const openDialog = () => {
    switch (tipoNegocio) {
      case 'restaurante':
        return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearRestaurante} data={data} />
      case 'servicios-profesionales':
        return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearServicio} data={data} />
      case 'empresa-servicios':
        return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearEmpresaServicio} data={data} />
    }
  }

  return <>{openDialog()}</>
}

export default ButtonCrearSalon
