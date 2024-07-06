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

// Type Imports

// Hook Imports
import DialogCrearServicio from '@/components/Reservaciones/Configuracion/Servicios-profesionales/DialogCrearServicio'

import DialogCrearRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/DialogCrearRestaurante'

import DialogCrearEmpresaServicio from '@/components/Reservaciones/Configuracion/Empresas-de-servicios/DialogCrearEmpresaServicio'

const EditDeleteDropdown = ({ tipoNegocio }: { tipoNegocio: string }) => {
  // States
  const [open, setOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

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

  const handleEditar = () => {
    handleClose()
    setModalOpen(true)
  }

  const handleEliminar = () => {
    handleClose()
  }

  const getModeIcon = () => {
    return 'tabler-dots-vertical'
  }

  const openDialog = () => {
    switch (tipoNegocio) {
      case 'restaurante':
        return <DialogCrearRestaurante open={modalOpen} setOpen={setModalOpen} data={{ hola: 'hola' }} />
      case 'servicios-profesionales':
        return <DialogCrearServicio open={modalOpen} setOpen={setModalOpen} data={{ hola: 'hola' }} />
      case 'empresa-servicios':
        return <DialogCrearEmpresaServicio open={modalOpen} setOpen={setModalOpen} data={{ hola: 'hola' }} />
    }
  }

  return (
    <>
      <Tooltip
        title={'Modificar / Eliminar'}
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
                  <MenuItem className='gap-3' onClick={() => handleEditar()}>
                    <i className='tabler-edit  text-[22px]' />
                    Modificar
                  </MenuItem>
                  <MenuItem className='gap-3' onClick={() => handleEliminar()}>
                    <i className='tabler-trash text-[22px]' />
                    Eliminar
                  </MenuItem>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
      {openDialog()}
    </>
  )
}

export default EditDeleteDropdown
