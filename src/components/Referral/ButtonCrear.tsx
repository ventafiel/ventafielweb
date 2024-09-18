'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import type { CardProps } from '@mui/material/Card'

// Component Imports

import OpenDialogOnElementClick from '@/components/Referral/OpenDialogOnElementClick'

const ButtonCrearReferidor = ({
  buttonTitle,
  Dialog,
  updateTable,
  code
}: {
  buttonTitle: string
  Dialog: any
  updateTable: () => void,
  code:string
}) => {
  const CardProps: CardProps = {
    children: (
      <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
        {buttonTitle}
      </Button>
    )
  }

  console.log("Viendo la mielda", code)

  return (
    <>
      <OpenDialogOnElementClick
        element={Card}
        elementProps={CardProps}
        dialog={Dialog}
        titulo={buttonTitle}
        updateTable={updateTable}
        code={code}
      />
    </>
  )
}

export default ButtonCrearReferidor
