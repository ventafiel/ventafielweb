'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'

// Component Imports
import DialogCrearServicio from '@/components/Reservaciones/Configuracion/Servicios-profesionales/DialogCrearServicio'
import DialogCrearRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/DialogCrearRestaurante'
import DialogCrearEmpresaServicio from '@/components/Reservaciones/Configuracion/Empresas-de-servicios/DialogCrearEmpresaServicio'
import DialogLocalidades from './Localidades/DialogLocalidades'

// Utils / Hooks
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import { DeleteMesas, DeleteReservationService } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { DeleteLocalidad } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { GetMesaDisponible } from '@/libs/ReservacionesApi/ReservacionesRequest'
import Swal from 'sweetalert2'

/**
 * Props extendidas del dropdown de acciones.
 *
 * @property onEdit Callback opcional para delegar la apertura del modal de edición
 * al componente padre (ej: TablaRestaurante). Esto evita que el modal dependa
 * del ciclo de vida del dropdown (que se desmonta al cerrar el Popper).
 */
type EditDeleteDropdownProps = {
  tipoNegocio: string
  data: any
  title: string
  finish?: (value: boolean) => void
  onEdit?: (data: any) => void
}

const EditDeleteDropdown = ({
  tipoNegocio,
  data,
  title,
  finish,
  onEdit
}: EditDeleteDropdownProps) => {
  const { setCurrentStep } = useTour()
  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones
  const infoUSer = JSON.parse(localStorage.getItem('Values')!)

  const [open, setOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const anchorRef = useState<HTMLButtonElement | null>(null)
  const [anchorEl, setAnchorEl] = anchorRef

  const handleClose = () => {
    setOpen(false)
    setTooltipOpen(false)
  }

  /**
   * Controla la apertura del Popper anclado al botón.
   *
   * Se ajustó el uso de `anchorEl` en lugar de `ref` directo para asegurar
   * un posicionamiento correcto del menú y evitar inconsistencias en el render.
   */
  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
    setOpen(prevOpen => !prevOpen)
    setCurrentStep(13)
  }

  /**
   * Maneja la acción de editar.
   *
   * Si se proporciona `onEdit`, delega la apertura del formulario al componente padre.
   * Esto soluciona el problema donde el modal se cerraba inmediatamente debido a que
   * el dropdown (Popper) se desmonta al cerrar, perdiendo el estado interno.
   *
   * Si no se proporciona `onEdit`, mantiene el comportamiento anterior usando estado local.
   */
  const handleEditar = () => {
    handleClose()

    if (onEdit) {
      onEdit(data)

      return
    }

    setModalOpen(true)
  }

  const handleEliminar = () => {
    // Resolver el SucursalId de la mesa/localidad actual (usar el de data si existe, sino usar empresaId)
    const dataSucursalId = data.SucursalId ?? data.sucursalId ?? data.Sucursalid
    const resolvedSucursalId = dataSucursalId ?? infoUSer.empresaId

    const requestParams =
      tipoNegocio === 'Localizacion'
        ? {
            ID: data.ID,
            EmpresaId: infoUSer.empresaId,
            SucursalId: resolvedSucursalId,
            usuarioid: infoUSer.usuarioid
          }
        : tipoNegocio === 'servicios-profesionales'
          ? {
              ServicioId: data.Id || data.id,
              EmpresaId: infoUSer.empresaId,
              SucursalId: resolvedSucursalId,
              usuarioid: infoUSer.usuarioid
            }
          : {
              // Para mesas (Restaurante)
              reservationid: data.Id || data.id,
              empresaid: infoUSer.empresaId,
              SucursalId: resolvedSucursalId,
              usuarioid: infoUSer.usuarioid
            }

    const confirmationText =
      tipoNegocio === 'Localizacion'
        ? (t?.Mensajes?.confirmarEliminarZona ?? 'Estas seguro de eliminar esta zona?')
        : tipoNegocio === 'servicios-profesionales'
          ? (t?.Mensajes?.confirmarEliminarServicioProfesional ?? 'Estas seguro de eliminar este servicio profesional?')
          : (t?.Mensajes?.confirmarEliminarMesa ?? 'Estas seguro de eliminar esta mesa?')

    const successText =
      tipoNegocio === 'Localizacion'
        ? (t?.Mensajes?.eliminadoZonaCorrectamente ?? 'Zona Eliminada correctamente')
        : tipoNegocio === 'servicios-profesionales'
          ? (t?.Mensajes?.eliminadoServicioProfesionalCorrectamente ?? 'Servicio Profesional Eliminado correctamente')
          : (t?.Mensajes?.eliminadoMesaCorrectamente ?? 'Mesa Eliminada correctamente')

    Swal.fire({
      title: 'Confirmacion',
      text: confirmationText,
      icon: 'question',
      showCancelButton: true,
      preConfirm: async () => {
        try {
          // Para mesas (Restaurante), obtén primero el registro completo para usar SucursalId correcto
          let finalRequestParams = requestParams

          if (tipoNegocio !== 'Localizacion' && tipoNegocio !== 'servicios-profesionales') {
            // Obtener la mesa completa para tener el SucursalId actualizado
            const mesaCompleta = await GetMesaDisponible(
              { empresaId: infoUSer.empresaId },
              data.Id || data.id
            )

            if (mesaCompleta) {
              // Usar el SucursalId real de la mesa (fallback a EmpresaID si no existe)
              const realSucursalId = mesaCompleta.SucursalId ?? mesaCompleta.sucursalId ?? mesaCompleta.EmpresaID ?? infoUSer.empresaId

              finalRequestParams = {
                ...requestParams,
                SucursalId: realSucursalId
              }
            }
          }

          const deleteAction = () =>
            tipoNegocio === 'Localizacion'
              ? DeleteLocalidad(finalRequestParams)
              : tipoNegocio === 'servicios-profesionales'
                ? DeleteReservationService(finalRequestParams)
                : DeleteMesas(finalRequestParams)

          const result = await deleteAction()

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
            text:
              tipoNegocio === 'Localizacion'
                ? (t?.Mensajes?.noSeHaPodidoEliminarZona ?? 'No se ha Podido Eliminar esta Zona')
                : tipoNegocio === 'servicios-profesionales'
                  ? (t?.Mensajes?.noSeHaPodidoEliminarServicioProfesional ?? 'No se ha Podido Eliminar este Servicio Profesional')
                  : (t?.Mensajes?.noSeHaPodidoEliminarMesa ?? 'No se ha Podido Eliminar esta Mesa'),
            icon: 'error'
          })
        }
      }
    })
  }

  const getModeIcon = () => {
    return 'tabler-dots-vertical'
  }

  /**
   * Renderiza el diálogo correspondiente según el tipo de negocio.
   *
   * Nota:
   * Aunque el modal de restaurante aún puede renderizarse aquí,
   * el flujo recomendado es delegar su control al componente padre mediante `onEdit`,
   * para evitar desmontajes inesperados del modal al cerrar el dropdown.
   */
  const openDialog = () => {
    switch (tipoNegocio) {
      case 'restaurante':
        return (
          <DialogCrearRestaurante
            open={modalOpen}
            setOpen={setModalOpen}
            data={data}
            title={title}
          />
        )

      case 'servicios-profesionales':
        return (
          <DialogCrearServicio
            open={modalOpen}
            setOpen={setModalOpen}
            data={data}
            title={title}
          />
        )

      case 'empresa-servicios':
        return (
          <DialogCrearEmpresaServicio
            open={modalOpen}
            setOpen={setModalOpen}
            data={data}
          />
        )

      case 'Localizacion':
        return (
          <DialogLocalidades
            open={modalOpen}
            setOpen={setModalOpen}
            data={data}
            title={title}
            onRefresh={() => finish?.(true)}
          />
        )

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
        <IconButton onClick={handleToggle} className='text-textPrimary step-13'>
          <i className={getModeIcon()} />
        </IconButton>
      </Tooltip>

      <Popper
        open={open}
        transition
        placement='bottom-start'
        anchorEl={anchorEl}
        className='min-is-[160px] !mbs-3 z-[9999] step-14'
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{
              transformOrigin: placement === 'bottom-start' ? 'left top' : 'right top'
            }}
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
