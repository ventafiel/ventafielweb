'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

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

import DialogLocalidades from './Localidades/DialogLocalidades'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import { DeleteMesas, DeleteReservationService } from '@/libs/ReservacionesApi/Empresa_Servicio'
import Swal from 'sweetalert2'


const EditDeleteDropdown = ({ tipoNegocio, data, title, finish }: { tipoNegocio: string; data: any; title: string, finish?: (value: boolean) => void }) => {
  const { setCurrentStep } = useTour()

  const params = useParams()

  const infoUSer = JSON.parse(localStorage.getItem('Values')!)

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
    setCurrentStep(13)
  }

  const handleEditar = () => {
    handleClose()
    setModalOpen(true)
  }

  const handleEliminar = () => {
    const params = {
      ServicioId: data.Id || data.id,
      EmpresaId: infoUSer.empresaId,
      usuarioid: infoUSer.usuarioid
    }

    Swal.fire({
      title: 'Confirmacion',
      text: 'Estas seguro de eliminar este Servicio?',
      icon: 'question',
      showCancelButton: true,
      preConfirm: async () => {
        try {
          let result;

          if (tipoNegocio === 'servicios-profesionales') {
            result = await DeleteReservationService(params);
          } else {
            result = await DeleteMesas(params);
          }

          if (result) {
            Swal.fire({
              text: 'Servicio Eliminado correctamente',
              icon: 'success',
            }).then(() => {
              if (finish != undefined) {
                finish(true)
              }

              handleClose()

              // Refresh the parent component's data
              if (finish) {
                finish(true)
              }
            })
          }
        } catch (error) {
          Swal.fire({
            text: 'No se ha Podido Eliminar este Servicio',
            icon: 'error'
          })
        }
      }
    })
  }

  useEffect(() => {
    if (finish != undefined && modalOpen === false) {
      finish(true)
    }
  }, [modalOpen, finish])

  const getModeIcon = () => {
    return 'tabler-dots-vertical'
  }

  const openDialog = () => {
    switch (tipoNegocio) {
      case 'restaurante':
        return <DialogCrearRestaurante open={modalOpen} setOpen={setModalOpen} data={data} title={title} />
      case 'servicios-profesionales':
        return <DialogCrearServicio open={modalOpen} setOpen={setModalOpen} data={data} title={title} />
      case 'empresa-servicios':
        return <DialogCrearEmpresaServicio open={modalOpen} setOpen={setModalOpen} data={data} />
      case 'Localizacion':
        return <DialogLocalidades open={modalOpen} setOpen={setModalOpen} data={data} title={title} />
    }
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
        <IconButton ref={anchorRef} onClick={handleToggle} className='text-textPrimary step-13'>
          <i className={getModeIcon()} />
        </IconButton>
      </Tooltip>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-start'
        anchorEl={anchorRef.current}
        className='min-is-[160px] !mbs-3 z-[1] step-14'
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
                    {TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.modificar}
                  </MenuItem>
                  <MenuItem className='gap-3' onClick={() => handleEliminar()}>
                    <i className='tabler-trash text-[22px]' />
                    {TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.eliminar}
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
