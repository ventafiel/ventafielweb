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
import DialogLocalidades from './Localidades/DialogLocalidades'

const ButtonCrearSalon = ({ buttonTitle, tipoNegocio, onRefresh }: { buttonTitle: string; tipoNegocio: string; onRefresh?: () => Promise<void> | void }) => {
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
        return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearRestaurante} />
      case 'servicios-profesionales':
        return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearServicio} />
      case 'empresa-servicios':
        return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearEmpresaServicio} />
        case 'Localidades':
          return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogLocalidades} onRefresh={onRefresh} />
    }
  }

  return <>{openDialog()}</>
}

export default ButtonCrearSalon
