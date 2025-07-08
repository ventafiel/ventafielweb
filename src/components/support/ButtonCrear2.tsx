'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import AgregarSolicitud from '@/components/support/SolicitudesClientes'

import OpenDialogOnElementClick from '@/components/support/OpenDialogOnElementClick'

const crearSolicitud = ({ buttonTitle, updateTable }: { buttonTitle: string; updateTable: () => void }) => {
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
        dialog={AgregarSolicitud}
        titulo={buttonTitle}
        updateTable={updateTable}
      />
    </>
  )
}

export default crearSolicitud
