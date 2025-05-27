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

import DetallesDrawer from './DetallesDrawer'
import OpenDialogOnElementClick from './OpenDialogOnElementClick'
import type { CardProps } from '@mui/material/Card'
import { CancelSolicitud } from '@/libs/ContactosApi/SolicitudRequestApi'
import type { RequestType } from '@/types/apps/Request'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

/* type CategoriaTypeWithAction = CategoriaTypes & {
  action?: string
  row?: object
} */

const EditDeleteDropdown = ({ data, deleteTable }: { data?: RequestType; deleteTable: () => void }) => {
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

  const handleCancelarSolicitud = () => {
    CancelSolicitud(data?.serviceRequestId)
    setOpen(false)
    deleteTable()
  }

  const CardDetalleProps: CardProps = {
    children: (
      <MenuItem className='gap-3'>
        <i className='tabler-list-details text-textPrimary' /> {TraduccionPages(params).Support.detalle}
      </MenuItem>
    )
  }

  return (
    <>
      <Tooltip
        title={TraduccionPages(params).Support.detalleCancelar}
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
                    element={MenuItem}
                    elementProps={{
                      className: 'gap-3',
                      children: (
                        <>
                          <i className='tabler-list-details text-textPrimary' /> {TraduccionPages(params).Support.detalle}
                        </>
                      )
                    }}
                    dialog={DetallesDrawer}
                    titulo={TraduccionPages(params).Support.detalleSolicitud}
                    data={data}
                    deleteTable={deleteTable}
                  />

                  <MenuItem className='gap-3' onClick={handleCancelarSolicitud}>
                    <i className='tabler-trash text-[22px]' /> {TraduccionPages(params).Support.cancelarSolicitud}
                  </MenuItem>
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
