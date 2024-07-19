'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports
import AddCategoryDrawer from './AddCategoryDrawer'

import OpenDialogOnElementClick from '@/components/E-Commerce/Categoria/OpenDialogOnElementClick'

const ButtonCrearSalon = ({ buttonTitle, Dialog }: { buttonTitle: string, Dialog:any }) => {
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
      />
    </>
  )
}

export default ButtonCrearSalon
