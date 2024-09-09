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

// Styled Component Imports
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CreateReservacion_Personal, CreateReservaciones_Disponibles, CreateReservaciones_Espacio, GetReservaciones_Disponibles, ValidReservacion } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'


import { Alert } from '@mui/material'
import { locale } from 'moment'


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

type Localidades = {
  localidad?: {ID: number, Nombre: string} []
}
type Articulos = {
  articulos?: {id: number, nombre: string, localizacion: number,  cantidad: number, precio: number} []
}


type FormDataType = {
  title: string
  StartDate: Date,
  EndDate: Date,
  description: string,
  EventType: number,
  EventTypes: {id: number, nombre:string} []
  allDay: boolean,
  QTY: number,
  price: number,
  Total: number,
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
    title:  '',
    StartDate:  new Date(),
    EndDate: new Date(),
    description: '',
    EventType: 1,
    EventTypes: [{id: 1, nombre:'Terraza'}],
    allDay: false,
    QTY: 1,
    price: 0,
    Total: 0,
    articulo: 0,
  }

  // States
  const [values, setValues] = useState<DefaultStateType>(defaultState)

  const [formData, setFormData] = useState<FormDataType>(initialData)

  const InfoUser = JSON.parse(localStorage.getItem("Values")!)


  const DataRequest:any = UseFidelizacionHook(GetLocalida, InfoUser.empresaId)
  const ArticulosRequest:any = UseFidelizacionHook(GetReservaciones_Disponibles, InfoUser.empresaId)
  const TipoNegocios = JSON.parse(localStorage.getItem("TipoNegocio")!)

  const params = useParams()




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

  const {
    setValue,
    clearErrors,
    handleSubmit
  } = useForm({ defaultValues: { title: '' } })

  const resetToStoredValues = useCallback(() => {
    if (calendars.selectedEvent !== null || calendars.selectedCalendars !== null) {
      const event = calendars.selectedEvent

      setValue('title', event?.title || '')


      setFormData({
        title: event?.title || '',
        StartDate: event?.start ?? new Date(),
        EndDate: event?.end ?? new Date(),
        description: '',
        articulo: event?.articulo ?? 1,
        EventType: event?.eventId || 1,
        EventTypes: [{id: 1, nombre:'Terraza'}],
        allDay: true,
        QTY: 1,
        price: 0,
        Total: 0
      })
    }

  }, [setFormData, calendars.selectedEvent])

  const resetToEmptyValues = useCallback(() => {
    setFormData(initialData)
  }, [setFormData])

  const handleSidebarClose = async () => {
    setFormData(initialData)
    clearErrors()
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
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
        startDate:FormateDate(formData.StartDate),
        endDate: FormateDate(formData.EndDate),
        description: formData.description,
        EventType: formData.EventType,
        allDay: formData.allDay,
        QTY: formData.QTY,
        price: parseFloat(formData.price.toString()+'.00'),                     
        executed : false,
        isEnable : true,
        total: parseFloat(formData.price.toString()+'.00'),
        usuarioId: InfoUser.usuarioid
    }
    
     await CreateReservacion_Personal(params)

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

        <Button type='submit' variant='contained'>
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

  
  const FormateDate = (fecha: Date) => {
    const dateObj = new Date(fecha);

    const year = dateObj.getUTCFullYear();
    const month = ('0' + (dateObj.getUTCMonth() + 1)).slice(-2); // Months are zero-based
    const day = ('0' + dateObj.getUTCDate()).slice(-2);
    const hour = dateObj.getHours()
    const Minutes = (dateObj.getMinutes())


    return `${year}-${month}-${day} ${hour}:${Minutes}`;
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
          {calendars.selectedEvent && calendars.selectedEvent.title.length ? 'Update Holiday' : 'Add Holiday'}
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
        <Box className='sidebar-body plb-5 pli-6'>
          <form onSubmit={handleSubmit(handleCreate)} autoComplete='off' className='flex flex-col gap-6'>
          <CustomTextField
            fullWidth
            id='country'
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
            label={'Title'}
            inputProps={{ placeholder: 'Holiday..'}}
            />
            <AppReactDatepicker
              selectsStart
              id='event-start-date'
              locale={locale.name}
              endDate={formData.EndDate as EventDateType}
              selected={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              showTimeSelect={!formData.allDay}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd'}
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
              onChange={(date: Date) => setFormData({ ...formData, EndDate:  new Date(date) })}
            />
            <FormControl>
              <FormControlLabel
                label='All Day'
                control={
                  <Switch checked={formData.allDay} onChange={e => setFormData({ ...formData, allDay: e.target.checked })} />
                }
              />
            </FormControl>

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
