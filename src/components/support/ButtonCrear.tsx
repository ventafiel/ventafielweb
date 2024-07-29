'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import AddSolicitudDrawer from '@/components/support/AddSolicitudDrawer'

import OpenDialogOnElementClick from '@/components/support/OpenDialogOnElementClick'

const ButtonCrearSalon = ({ buttonTitle, updateTable }: { buttonTitle: string; updateTable: () => void }) => {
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
        dialog={AddSolicitudDrawer}
        titulo={buttonTitle}
        updateTable={updateTable}
      />
    </>
  )
}

export default ButtonCrearSalon
