'use client'

// React Imports
import { useState, useEffect, forwardRef, useCallback } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import Switch from '@mui/material/Switch'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import type { Theme } from '@mui/material/styles'

// Third-party Imports
import { useForm } from 'react-hook-form'
import PerfectScrollbar from 'react-perfect-scrollbar'

// Type Imports
import type { EventDateType, AddEventSidebarType } from '@/types/apps/Reservaciones/calendarTypes'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput } from '@/utils/formatNumberInput'

// Styled Component Imports
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CreateReservacion_Personal, DeleteReservasRequest, UpdateReservacion_Personal, ValidReservacion } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

import { Alert } from '@mui/material'
import { locale } from 'moment'
import { GetService } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { GetOperadoresFiltro } from '@/libs/ReservacionesApi/OperadoresRequest'
import { useTour } from '@reactour/tour'

interface PickerProps {
  label?: string
  error?: boolean
  registername?: string
}

interface DefaultStateType {
  url: string
  title: string
  allDay: boolean
  calendar: string
  description: string
  endDate: Date | string
  startDate: Date | string
  guests: string[] | undefined
}

type TimeAvailable = {
  IsDayAvaileable: boolean
  TimeStart: Date
  TimeEnd: Date

}

type Servicios = {
  servicios?: { Id: number; Nombre: string; Duracion: number; Precio: number }[]
}

type Operadores = {
  operadores?: { OperadorId: number; Operador: string, ServicioId: number }[]
  operadoresFiltro?: { OperadorId: number; Operador: string, ServicioId: number }[]
}


type FormDataType = {
  title: string
  StartDate: Date
  EndDate: Date
  description: string
  EventType: number
  Operador: number
  EventTypes: { id: number; nombre: string }[]
  allDay: boolean
  QTY: number
  price: number
  Total: number
  articulo: number
}

// Vars

const defaultState: DefaultStateType = {
  url: '',
  title: '',
  guests: [],
  allDay: true,
  description: '',
  endDate: new Date(),
  calendar: '',
  startDate: new Date()
}

const AddEventSidebarEmpresa = (props: AddEventSidebarType) => {
  const { setCurrentStep } = useTour()

  // Props

  const {
    calendars,
    calendarApi,
    handleDeleteEvent,
    handleSelectEvent,
    addEventSidebarOpen,
    handleAddEventSidebarToggle
  } = props

  const initialData: FormDataType = {
    title: '',
    StartDate: new Date(),
    EndDate: new Date(),
    description: '',
    EventType: 1,
    Operador: 0,
    EventTypes: [{ id: 1, nombre: 'Terraza' }],
    allDay: false,
    QTY: 1,
    price: 0,
    Total: 0,
    articulo: 0
  }


  const TimeAvalableInitialData: TimeAvailable = {
    IsDayAvaileable: false,
    TimeStart: new Date(),
    TimeEnd: new Date()
  }

  // States
  const [values, setValues] = useState<DefaultStateType>(defaultState)

  const [formData, setFormData] = useState<FormDataType>(initialData)

  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest: any = UseFidelizacionHook(GetService, InfoUser.empresaId)
  const OperadoresData: any = UseFidelizacionHook(GetOperadoresFiltro, InfoUser.empresaId)


  const TipoNegocios = JSON.parse(localStorage.getItem('TipoNegocio')!)

  const [Servicio, SetServicio] = useState(...[DataRequest.data as Servicios])
  const [Operador, SetOperador] = useState(...[OperadoresData.data as Operadores])


  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [DisableBotton, SetDisableBotton] = useState(true)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [VisibleUpdateSuccessAlert, SetVisibleUpdateSuccessAlert] = useState(false)
  const [AvailableTime, setAvailableTime] = useState<TimeAvailable>(TimeAvalableInitialData)

  const params = useParams()

  useEffect(() => {
    SetServicio(DataRequest.data as Servicios)
    SetOperador(OperadoresData.data as Operadores)
  }, [DataRequest.data])

  // Refs
  const PickersComponent = forwardRef(({ ...props }: PickerProps, ref) => {
    return (
      <CustomTextField
        inputRef={ref}
        fullWidth
        {...props}
        label={props.label || ''}
        className='is-full'
        error={props.error}
      />
    )
  })

  // Hooks
  const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const { setValue, clearErrors, handleSubmit } = useForm({ defaultValues: { title: '' } })

  const resetToStoredValues = useCallback(() => {
    SetOperador({ ...Operador, operadoresFiltro: [] })

    if (calendars.selectedEvent !== null || calendars.selectedCalendars !== null) {
      const event = calendars.selectedEvent

      setValue('title', event?.title || '')

      const Articulovalues = Servicio.servicios?.find(x => x.Id == event?.eventId)
      const Operadoress = Operador.operadores?.filter(x => x.ServicioId == event?.eventId)


      if (Operadoress != null) SetOperador({ ...Operador, operadoresFiltro: Operadoress })

      // "convierte las fechas de inicio y fin a un objeto Date"
      const startDate = event?.start ? new Date(event.start) : new Date()
      const endDate = event?.end ? new Date(event.end) : new Date()

      setFormData({
        title: event?.title || '',
        StartDate: startDate,
        EndDate: endDate,
        description: '',
        articulo: event?.articulo ?? 0,
        EventType: event?.eventId || 0,
        EventTypes: [{ id: 1, nombre: 'Terraza' }],
        Operador: 0,
        allDay: false,
        QTY: 1,
        price: Number(Articulovalues?.Precio),
        Total: 0
      })
    }
  }, [setFormData, calendars.selectedEvent])

  const resetToEmptyValues = useCallback(() => {
    setFormData(initialData)
    SetDisableBotton(false)
  }, [setFormData])

  const handleSidebarClose = async () => {
    setFormData(initialData)
    SetDisableBotton(true)
    clearErrors()
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
    SetVisibleFalseAlert(false)
    SetVisibleTrueAlert(false)
    SetVisibleUpdateSuccessAlert(false)
    setCurrentStep(5)
  }

  const handleDeleteButtonClick = async () => {
    if (calendars.selectedEvent) {
      const reservationId = parseInt(calendars.selectedEvent.id)
      const empresaId = InfoUser.empresaId

      await DeleteReservasRequest(empresaId, reservationId, InfoUser.usuarioid)
      calendarApi.getEventById(calendars.selectedEvent.id).remove()
      handleDeleteEvent(reservationId)
      handleSidebarClose()
    }
  }

  const handleStartDate = (date: Date) => {
    if (date > values.endDate) {
      setValues({ ...values, startDate: new Date(date), endDate: new Date(date) })
    }
  }

  const handleCreate = async () => {
    const params = {
      empresaid: InfoUser.empresaId,
      tipoNegocio: TipoNegocios,
      title: formData.title,
      Articulo: formData.articulo,
      startDate: FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      description: formData.description,
      EventType: formData.EventType,
      allDay: formData.allDay,
      QTY: formData.QTY,
      price: parseFloat(formData.price.toString() + '.00'),
      executed: false,
      isEnable: true,
      total: parseFloat(formData.price.toString() + '.00'),
      usuarioId: InfoUser.usuarioid
    }

    await CreateReservacion_Personal(params)

    calendarApi.refetchEvents()
    handleSidebarClose()
    location.reload()
  }

  // Agregar esta función después de handleCreate
  const handleUpdate = async () => {
    if (!calendars.selectedEvent) return;

    const params = {
      reservacionId: parseInt(calendars.selectedEvent.id), // ID de la reservación a actualizar
      empresaId: InfoUser.empresaId,
      tipoNegocio: TipoNegocios,
      title: formData.title,
      Articulo: formData.articulo,
      startDate: FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      description: formData.description,
      EventType: formData.EventType.toString(),
      allDay: formData.allDay,
      QTY: formData.QTY,
      price: parseFloat(formData.price.toString() + '.00'),
      executed: false,
      isEnable: true,
      total: parseFloat(formData.price.toString() + '.00'),
      usuarioId: InfoUser.usuarioid
    }

    try {
      const result = await UpdateReservacion_Personal(params)


      if (result.success) {
        // Mostrar mensaje de éxito
        SetVisibleUpdateSuccessAlert(true)

        // Ocultar después de 3 segundos y recargar
        setTimeout(() => {
          SetVisibleUpdateSuccessAlert(false)
          calendarApi.refetchEvents()
          handleSidebarClose()
          location.reload()
        }, 3000)
      }
    } catch (error) {
      throw Error("no pudo actualizar")

    }
  }

  // Modificar la función que maneja el submit
  const handleFormSubmit = async () => {
    if (calendars.selectedEvent && calendars.selectedEvent.title.length) {
      // Si hay un evento seleccionado, actualizar
      await handleUpdate()
    } else {
      // Si no hay evento seleccionado, crear uno nuevo
      await handleCreate()
    }
  }


  const RenderSidebarFooter = () => {
    return (
      <div className='flex gap-4'>
        <Button variant='outlined' color='secondary' onClick={resetToEmptyValues}>
          Reset
        </Button>

        <Button
          type='submit'
          variant='contained'
          disabled={VisibleTrueAlert == false}
        >
          {calendars.selectedEvent && calendars.selectedEvent.title.length ? 'Update' : 'Save'}
        </Button>
      </div>
    )
  }

  const ScrollWrapper = isBelowSmScreen ? 'div' : PerfectScrollbar

  useEffect(() => {
    if (calendars.selectedEvent !== null) {
      resetToStoredValues()
    } else {
      resetToEmptyValues()
    }
  }, [addEventSidebarOpen, resetToStoredValues, resetToEmptyValues, calendars.selectedEvent])

  const handlerChangeServicio = (event: number) => {
    const Articulovalues = Servicio.servicios?.find(x => x.Id == event)

    const Operadoress = Operador.operadores?.filter(x => x.ServicioId == event)

    if (Operadoress != null) SetOperador({ ...Operador, operadoresFiltro: Operadoress })

    setFormData({ ...formData, EventType: event, QTY: 0, price: Number(Articulovalues?.Precio) })
  }

  const alert = () => {
    if (VisibleUpdateSuccessAlert) {
      return <Alert severity='success'>Se actualizó correctamente</Alert>
    } else if (VisibleFalseAlert) {
      return <Alert severity='error'>Reservacion no Disponible</Alert>
    } else if (VisibleTrueAlert) {
      return <Alert severity='success'>Reservacion Disponible</Alert>
    }
  }

  const availability = () => {

    if (VisibleFalseAlert) {
      return <Typography ><p style={{ color: 'red' }}>Horario disponible de: {AvailableTime.TimeStart.getHours()}:{AvailableTime.TimeStart.getMinutes()} a {AvailableTime.TimeEnd.getHours()}:{AvailableTime.TimeEnd.getMinutes()}</p></Typography>
    }
  }

  const FormateDate = (fecha: Date) => {
    const dateObj = new Date(fecha)

    const year = dateObj.getUTCFullYear()
    const month = ('0' + (dateObj.getUTCMonth() + 1)).slice(-2) // Months are zero-based
    const day = ('0' + dateObj.getUTCDate()).slice(-2)
    const hour = dateObj.getHours()
    const Minutes = dateObj.getMinutes()

    return `${year}-${month}-${day} ${hour}:${Minutes}`
  }

  const handlerValidacion = async () => {
    const params = {
      empresaid: InfoUser.empresaId,
      Articulo: formData.articulo,
      startDate: FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate)
    }

    const resp: any = await ValidReservacion(params)

    if (resp.disponible) {
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)
    } else {
      setAvailableTime({
        ...AvailableTime,
        TimeStart: new Date(resp.timeAvailable.timeStart),
        TimeEnd: new Date(resp.timeAvailable.timeEnd),
        IsDayAvaileable: resp.timeAvailable.isDayAvaileable
      })

      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)
    }
  }

  return (
    <Drawer
      anchor='right'
      open={addEventSidebarOpen}
      onClose={handleSidebarClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: ['100%', 400] } }}
    >
      <Box className='flex justify-between items-center sidebar-header plb-5 pli-6 border-be'>
        <Typography variant='h5'>
          {calendars.selectedEvent && calendars.selectedEvent.title.length ? 'Update Event' : 'Add Event'}
        </Typography>
        {calendars.selectedEvent && calendars.selectedEvent.title.length ? (
          <Box className='flex items-center' sx={{ gap: calendars.selectedEvent !== null ? 1 : 0 }}>
            <IconButton size='small' onClick={handleDeleteButtonClick}>
              <i className='tabler-trash text-xl text-textPrimary' />
            </IconButton>
            <IconButton size='small' onClick={handleSidebarClose}>
              <i className='tabler-x text-xl text-textPrimary' />
            </IconButton>
          </Box>
        ) : (
          <IconButton size='small' onClick={handleSidebarClose}>
            <i className='tabler-x text-xl text-textPrimary' />
          </IconButton>
        )}
      </Box>
      <ScrollWrapper
        {...(isBelowSmScreen
          ? { className: 'bs-full overflow-y-auto overflow-x-hidden' }
          : { options: { wheelPropagation: false, suppressScrollX: true } })}
      >
        <Box className='sidebar-body plb-5 pli-6 step-5'>
          <form onSubmit={handleSubmit(handleFormSubmit)} autoComplete='off' className='flex flex-col gap-6'>
            <CustomTextField
              label={'titulo'} //TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
              fullWidth
              required={true}
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            ></CustomTextField>
            <CustomTextField
              select
              fullWidth
              id='country'
              value={formData.EventType}
              onChange={e => {
                handlerChangeServicio(Number(e.target.value)), SetDisableBotton(false)
              }}
              label={'Servicio'}
              inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              {Servicio.servicios?.map(x => (
                <MenuItem key={x.Id} value={x.Id}>
                  {x.Nombre}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              select
              fullWidth
              id='country'
              disabled={formData.EventType == 0}
              value={formData.articulo}
              onChange={e => {
                setFormData({ ...formData, articulo: Number(e.target.value) })
              }}
              label={'Operador'}
              inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              {Operador.operadoresFiltro?.map(x => (
                <MenuItem key={x.OperadorId} value={x.OperadorId}>
                  {x.Operador}
                </MenuItem>
              ))}
            </CustomTextField>
            <AppReactDatepicker
              selectsStart
              id='event-start-date'
              locale={locale.name}
              endDate={formData.EndDate as EventDateType}
              selected={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              showTimeSelect={!formData.allDay}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd HH:mm'}
              customInput={<PickersComponent label='Start Date' registername='startDate' />}
              onChange={(date: Date) => setFormData({ ...formData, StartDate: new Date(date) })}
              onSelect={handleStartDate}
            />
            <AppReactDatepicker
              selectsEnd
              id='event-end-date'
              endDate={formData.EndDate as EventDateType}
              selected={formData.EndDate as EventDateType}
              minDate={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              showTimeSelect={!formData.allDay}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd'}
              customInput={<PickersComponent label='End Date' registername='endDate' />}
              onChange={(date: Date) => setFormData({ ...formData, EndDate: new Date(date) })}
            />

            {availability()}

            {alert()}
            <Button
              id='button'
              variant='contained'
              disabled={DisableBotton}
              onClick={() => handlerValidacion()}
              startIcon={<i className='tabler-success' />}
              className='is-full sm:is-auto'
            >
              Validar Reservacion
            </Button>
            <FormControl>
              <FormControlLabel
                label='All Day'
                control={
                  <Switch
                    checked={formData.allDay}
                    onChange={e => setFormData({ ...formData, allDay: e.target.checked })}
                  />
                }
              />
            </FormControl>

            {/* <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
              <div className='flex flex-col gap-2'>
              <Typography> Cantidad de Articulos Disponibles: {MaxValue}</Typography>
                  <CustomNumberInput           
                  id='country'
                  required={true}
                  max={MaxValue}
                  value={formData.QTY}
                  onChange={(event, value) => { console.log(value), setFormData({ ...formData, QTY: Number(value)}) } }
                  placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY}>
                  </CustomNumberInput>
                </div>
                <div className='flex flex-col gap-2'>
                  <Typography>TOTAL</Typography>
                  <CustomNumberInput
                    id='country'
                    disabled={true}
                    value={formData.price}
                    placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.price}
                    onChange={(event, value) => setFormData({ ...formData, price: Number(value) })}
                  >
                  </CustomNumberInput>
                </div>
            </div> */}

            <CustomTextField
              type='text'
              label='Precio'
              disabled={true}
              value={formatNumberInput(formData.price)}
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.price}
            />

            <CustomTextField
              label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.Descripcion}
              rows={4}
              multiline
              fullWidth
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.Descripcion}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
            <div className='flex items-center'>
              <RenderSidebarFooter />
            </div>
          </form>
        </Box>
      </ScrollWrapper>
    </Drawer>
  )
}

export default AddEventSidebarEmpresa
