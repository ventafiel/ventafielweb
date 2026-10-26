'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports

import OpenDialogOnElementClick from '@/components/E-Commerce/Categoria/OpenDialogOnElementClick'

const ButtonCrearSalon = ({
  buttonTitle,
  Dialog,
  updateTable,
  dialogProps
}: {
  buttonTitle: string
  Dialog: any
  updateTable?: () => void
  dialogProps?: Record<string, unknown>
}) => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        {buttonTitle}
      </Button>
    )
  }

  return (
    <>
      <OpenDialogOnElementClick
        element={Card}
        elementProps={CardProps}
        dialog={Dialog}
        titulo={buttonTitle}
        updateTable={updateTable}

        // Se usa para que el drawer de categoria reciba el empresaId de la sucursal seleccionada.
        dialogProps={dialogProps}
      />
    </>
  )
}

export default ButtonCrearSalon
