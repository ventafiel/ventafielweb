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
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {
  CreateReservaciones_Espacio,
  GetReservaciones_Disponibles,
  ValidReservacion
} from '@/libs/ReservacionesApi/ReservacionesRequest'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

import { Alert } from '@mui/material'
import { locale } from 'moment'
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

type Localidades = {
  localidad?: { ID: number; Nombre: string }[]
}
type Articulos = {
  articulos?: { id: number; nombre: string; localizacion: number; cantidad: number; precio: number }[]
}

type FormDataType = {
  title: string
  StartDate: Date
  EndDate: Date
  description: string
  EventType: number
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

const AddEventSidebar = (props: AddEventSidebarType) => {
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

  const DataRequest: any = UseFidelizacionHook(GetLocalida, InfoUser.empresaId)
  const ArticulosRequest: any = UseFidelizacionHook(GetReservaciones_Disponibles, InfoUser.empresaId)
  const TipoNegocios = JSON.parse(localStorage.getItem('TipoNegocio')!)

  const [Localidad, SetLocalidades] = useState(...[DataRequest.data as Localidades])
  const [Articulo, SetArticulo] = useState(...[ArticulosRequest.data as Articulos])
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [DisableBotton, SetDisableBotton] = useState(true)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [AvailableTime, setAvailableTime] = useState<TimeAvailable>(TimeAvalableInitialData)

  const params = useParams()

  useEffect(() => {
    SetLocalidades(DataRequest.data as Localidades)
    SetArticulo(ArticulosRequest.data as Articulos)
  }, [DataRequest.data, SetLocalidades, ArticulosRequest.data, SetArticulo])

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
    if (calendars.selectedEvent !== null || calendars.selectedCalendars !== null) {
      const event = calendars.selectedEvent

      setValue('title', event?.title || '')

      setFormData({
        title: event?.title || '',
        StartDate: event?.start ?? new Date(),
        EndDate: event?.end ?? new Date(),
        description: '',
        articulo: event?.articulo ?? 0,
        EventType: event?.eventId || 0,
        EventTypes: [{ id: 1, nombre: 'Terraza' }],
        allDay: false,
        QTY: 1,
        price: 0,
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
    setCurrentStep(5)
  }

  const handleDeleteButtonClick = () => {
    if (calendars.selectedEvent) {
      handleDeleteEvent(parseInt(calendars.selectedEvent.id))
    }

    calendarApi.getEventById(calendars.selectedEvent.id).remove()
    handleSidebarClose()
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

    await CreateReservaciones_Espacio(params)

    calendarApi.refetchEvents()
    handleSidebarClose()
    location.reload()
  }

  const RenderSidebarFooter = () => {
    return (
      <div className='flex gap-4'>
        <Button variant='outlined' color='secondary' onClick={resetToEmptyValues}>
          Reset
        </Button>

        <Button type='submit' variant='contained' disabled={VisibleTrueAlert == false}>
          Save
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

  const handleChangeLocalidad = (event: number) => {
    setFormData({ ...formData, EventType: Number(event), QTY: 0 })
    const Data = ArticulosRequest.data as Articulos
    const Values = { articulos: Data.articulos?.filter(x => x.localizacion == Number(event)) }

    if (Values != null) SetArticulo(Values as Articulos)
  }

  const handlerChangeArticulo = (event: any) => {
    const Articulovalues = Articulo.articulos?.find(x => x.id == Number(event))

    setFormData({ ...formData, articulo: event, QTY: 0, price: Number(Articulovalues?.precio) })
  }

  const alert = () => {
    if (VisibleFalseAlert) {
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
          {calendars.selectedEvent && calendars.selectedEvent.title.length ? 'Update Reservacion' : 'Add Reservacion'}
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
          <form onSubmit={handleSubmit(handleCreate)} autoComplete='off' className='flex flex-col gap-6'>
            <CustomTextField
              fullWidth
              id='country'
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              label={'Title'}
              inputProps={{ placeholder: 'Reserva..' }}
            />
            <CustomTextField
              select
              fullWidth
              id='country'
              value={formData.EventType}
              onChange={e => handleChangeLocalidad(Number(e.target.value))}
              label={'Localidad'}
              inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              {Localidad.localidad?.map(x => (
                <MenuItem key={x.ID} value={x.ID}>
                  {x.Nombre}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              label={'Mesas asignadas'} //TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
              fullWidth
              required={true}
              select
              disabled={formData.EventType == 0}
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
              value={formData.articulo}
              onChange={e => {
                handlerChangeArticulo(e.target.value), SetDisableBotton(false)
              }}
            >
              {Articulo.articulos?.map(x => (
                <MenuItem key={x.id} value={x.id}>
                  {x.nombre}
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

export default AddEventSidebar
