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
import { DeleteLocalidad } from '@/libs/ReservacionesApi/LocalidadesRequest'
import Swal from 'sweetalert2'


const EditDeleteDropdown = ({ tipoNegocio, data, title, finish }: { tipoNegocio: string; data: any; title: string; finish?: (value: boolean) => void }) => {
  const { setCurrentStep } = useTour()
  const params = useParams()
  const infoUSer = JSON.parse(localStorage.getItem('Values')!)

  const [open, setOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const previousModalOpen = useRef(modalOpen)
  const anchorRef = useRef<HTMLButtonElement>(null)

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
    const requestParams =
      tipoNegocio === 'Localizacion'
        ? {
            ID: data.ID,
            EmpresaId: infoUSer.empresaId,
            usuarioid: infoUSer.usuarioid
          }
        : {
            ServicioId: data.Id || data.id,
            EmpresaId: infoUSer.empresaId,
            usuarioid: infoUSer.usuarioid
          }

    const confirmationText =
      tipoNegocio === 'Localizacion'
        ? 'Estas seguro de eliminar esta zona?'
        : tipoNegocio === 'servicios-profesionales'
          ? 'Estas seguro de eliminar este servicio profesional?'
          : 'Estas seguro de eliminar esta mesa?'

    const successText =
      tipoNegocio === 'Localizacion'
        ? 'Zona Eliminada correctamente'
        : tipoNegocio === 'servicios-profesionales'
          ? 'Servicio Profesional Eliminado correctamente'
          : 'Mesa Eliminada correctamente'

    const deleteAction =
      tipoNegocio === 'Localizacion'
        ? DeleteLocalidad(requestParams)
        : tipoNegocio === 'servicios-profesionales'
          ? DeleteReservationService(requestParams)
          : DeleteMesas(requestParams)

    Swal.fire({
      title: 'Confirmacion',
      text: confirmationText,
      icon: 'question',
      showCancelButton: true,
      preConfirm: async () => {
        try {
          const result = await deleteAction

          if (result) {
            Swal.fire({
              text: successText,
              icon: 'success'
            }).then(() => {
              handleClose()
              finish?.(true)
            })
          }
        } catch (error) {
          Swal.fire({
            text: tipoNegocio === 'Localizacion'
              ? 'No se ha Podido Eliminar esta Zona'
              : tipoNegocio === 'servicios-profesionales'
                ? 'No se ha Podido Eliminar este Servicio Profesional'
                : 'No se ha Podido Eliminar esta Mesa',
            icon: 'error'
          })
        }
      }
    })
  }

  useEffect(() => {
    if (previousModalOpen.current && !modalOpen) {
      finish?.(true)
    }

    previousModalOpen.current = modalOpen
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
        return <DialogLocalidades open={modalOpen} setOpen={setModalOpen} data={data} title={title} onRefresh={() => finish?.(true)} />
      default:
        return null
    }
  }

  return (
    <>
      <Tooltip
        title={TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.titulo}
        onOpen={() => setTooltipOpen(true)}
        onClose={() => setTooltipOpen(false)}
        open={open ? false : tooltipOpen}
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
                  <MenuItem className='gap-3' onClick={handleEditar}>
                    <i className='tabler-edit text-[22px]' />
                    {TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.modificar}
                  </MenuItem>
                  <MenuItem className='gap-3' onClick={handleEliminar}>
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
