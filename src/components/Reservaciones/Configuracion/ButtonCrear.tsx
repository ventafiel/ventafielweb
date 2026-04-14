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

/**
 * Props del boton generico para abrir dialogos de creacion por tipo de negocio.
 */
type ButtonCrearSalonProps = {
  buttonTitle: string
  tipoNegocio: string
  onRefresh?: () => Promise<void> | void
}

/**
 * Boton/fabrica que selecciona el dialogo correcto segun el modulo de Reservaciones.
 */
const ButtonCrearSalon = ({ buttonTitle, tipoNegocio, onRefresh }: ButtonCrearSalonProps) => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        {buttonTitle}
      </Button>
    )
  }

  /**
   * Retorna el dialogo correspondiente para el tipo de negocio actual.
   */
  const openDialog = () => {
    switch (tipoNegocio) {
      case 'restaurante':
        return <OpenDialogOnElementClick element={Card} elementProps={CardProps} dialog={DialogCrearRestaurante} onRefresh={onRefresh} />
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
