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
import AddSolicitudDrawer from './AddSolicitudDrawer'
import DetallesDrawer from './DetallesDrawer'
import OpenDialogOnElementClick from './OpenDialogOnElementClick'
import type { CardProps } from '@mui/material/Card'

/* type CategoriaTypeWithAction = CategoriaTypes & {
  action?: string
  row?: object
} */

const EditDeleteDropdown = ({ titulo, data }: { titulo: string; data: object }) => {
  const params = useParams()

  // States
  const [open, setOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)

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

  const CardDetalleProps: CardProps = {
    children: (
      <MenuItem className='gap-3'>
        <i className='tabler-list-details text-textPrimary' /> Detalle
      </MenuItem>
    )
  }

  const CardEditProps: CardProps = {
    children: (
      <MenuItem className='gap-3'>
        <i className='tabler-edit text-textPrimary' /> Modificar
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
                    elementProps={CardDetalleProps}
                    dialog={DetallesDrawer}
                    titulo='Detalle de la Solicitud'
                    data={{}}
                  />
                  <OpenDialogOnElementClick
                    element={Card}
                    elementProps={CardEditProps}
                    dialog={AddSolicitudDrawer}
                    titulo={titulo}
                    data={data}
                  />
                  <Card>
                    <MenuItem className='gap-3'>
                      <i className='tabler-trash text-[22px]' /> Eliminar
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
