'use client'

// React Imports
import { useRef, useState } from 'react'

// MUI Imports
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'
import Card from '@mui/material/Card'

// Type Imports

// Hook Imports

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import AddCategoryDrawer from './AddCategoryDrawer'
import OpenDialogOnElementClick from './OpenDialogOnElementClick'
import type { CardProps } from '@mui/material/Card'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import { DeleteCategory } from '@/libs/Ecommerce/CategoriaRequestApi'

/* type CategoriaTypeWithAction = CategoriaTypes & {
  action?: string
  row?: object
} */

const EditDeleteDropdown = ({
  data,
  titulo,
  deleteTable,
  updateTable
}: {
  data: CategoriaTypes
  titulo: string
  updateTable: () => void
  deleteTable: () => void
}) => {
  const params = useParams()

  // States
  const [open, setOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // Refs
  const anchorRef = useRef<HTMLButtonElement>(null)

  // Hooks

  const handleClose = () => {
    setOpen(false)
    setTooltipOpen(false)
  }

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen)
  }

  const getModeIcon = () => {
    return 'tabler-dots-vertical'
  }

  const handleEliminar = () => {
    const params = {
      empresaId: data?.empresaId,
      id: data?.id,
      usuarioid: valor.usuarioid
    }

    DeleteCategory(params)

    setOpen(false)

    deleteTable()
  }

  /* const CardDeletedProps: CardProps = {
    children: (
      <MenuItem className='gap-3'>
        <i className='tabler-trash text-[22px]' onClick={handleEliminar} />{' '}
        {TraduccionPages(params).Compras.CategoriaDropDown.eliminar}
      </MenuItem>
    )
  } */

  const CardEditProps: CardProps = {
    children: (
      <MenuItem className='gap-3'>
        <i className='tabler-edit text-textPrimary' /> {TraduccionPages(params).Compras.CategoriaDropDown.modificar}
      </MenuItem>
    )
  }

  return (
    <>
      <Tooltip
        title={TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.titulo}
        onOpen={() => setTooltipOpen(true)}
        onClose={() => setTooltipOpen(false)}
        open={open ? false : tooltipOpen ? true : false}
        PopperProps={{ className: 'capitalize' }}
      >
        <IconButton ref={anchorRef} onClick={handleToggle} className='text-textPrimary'>
          <i className={getModeIcon()} />
        </IconButton>
      </Tooltip>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-start'
        anchorEl={anchorRef.current}
        className='min-is-[160px] !mbs-3 z-[1]'
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{ transformOrigin: placement === 'bottom-start' ? 'left top' : 'right top' }}
          >
            <Paper>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList onKeyDown={handleClose}>
                  <OpenDialogOnElementClick
                    element={Card}
                    elementProps={CardEditProps}
                    dialog={AddCategoryDrawer}
                    titulo={titulo}
                    data={data}
                    updateTable={updateTable}
                  />
                  {/* <OpenDialogOnElementClick element={Card} elementProps={CardDeletedProps} dialog={ConfirmarDelete} /> */}
                  <Card onClick={handleEliminar}>
                    <MenuItem className='gap-3'>
                      <i className='tabler-trash text-[22px]' />{' '}
                      {TraduccionPages(params).Compras.CategoriaDropDown.eliminar}
                    </MenuItem>
                  </Card>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default EditDeleteDropdown
