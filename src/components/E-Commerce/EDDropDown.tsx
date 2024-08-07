'use client'

// React Imports
import { useRef, useState } from 'react'

// MUI Imports
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'

// import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'
import Card from '@mui/material/Card'

// Type Imports

// Hook Imports

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import ConfirmarDelete from './Categoria/ConfirmarDelete'
import OpenDialogOnElementClick from './Categoria/OpenDialogOnElementClick'
import type { CardProps } from '@mui/material/Card'
import type { ProductosTypes } from '@/types/apps/Shopping/ProductosTypes'
import EditDrawer from './EditDrawer'

/* type CategoriaTypeWithAction = CategoriaTypes & {
  action?: string
  row?: object
} */

const EDDropDown = ({ data, titulo }: { data: ProductosTypes; titulo: string }) => {
  const params = useParams()

  console.log(data)

  // States
  const [open, setOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)

  const [editProduct, seteditProduct] = useState(false)

  // Refs
  const anchorRef = useRef<HTMLButtonElement>(null)

  // Hooks

  const handleClose = () => {
    setOpen(false) //true no cierra el toolTip
    setTooltipOpen(false)
  }

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen)
  }

  const getModeIcon = () => {
    return 'tabler-dots-vertical'
  }

  const CardDeletedProps: CardProps = {
    children: (
      <MenuItem className='gap-3'>
        <i className='tabler-trash text-[22px]' /> {TraduccionPages(params).Compras.CategoriaDropDown.eliminar}
      </MenuItem>
    )
  }

  const CardEditProps: CardProps = {
    children: (
      <MenuItem className='gap-3' onClick={() => seteditProduct(!editProduct)}>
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
            <div>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList>
                  <OpenDialogOnElementClick
                    element={Card}
                    elementProps={CardEditProps}
                    dialog={EditDrawer}
                    titulo={titulo}
                    data={data}
                  />
                  <OpenDialogOnElementClick element={Card} elementProps={CardDeletedProps} dialog={ConfirmarDelete} />
                </MenuList>
              </ClickAwayListener>
            </div>
          </Fade>
        )}
      </Popper>
      {/* <EditDrawer open={editProduct} handleClose={() => seteditProduct(!editProduct)} titulo={'Editar Producto'} /> */}
    </>
  )
}

export default EDDropDown
