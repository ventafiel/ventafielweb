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
import { styled, type Theme } from '@mui/material/styles'

// Third-party Imports
import { useForm, Controller } from 'react-hook-form'
import PerfectScrollbar from 'react-perfect-scrollbar'

// Type Imports
import type { EventDateType, AddEventSidebarType } from '@/types/apps/Reservaciones/calendarTypes'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CreateReservaciones_Espacio, GetReservaciones_Disponibles, ValidReservacion } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { TraduccionPages } from '@/utils/TraduccionPages'
import type {NumberInputProps} from '@mui/base/Unstable_NumberInput';
import { useParams } from 'next/navigation'

import {
  Unstable_NumberInput as BaseNumberInput,
  numberInputClasses,
} from '@mui/base/Unstable_NumberInput';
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
  Articulo: number,
  EndDate: Date,
  description: string,
  EventType: number,
  EventTypes: {id: number, nombre:string} []
  allDay: boolean,
  QTY: number,
  price: number,
  Total: number
}


// Vars
const capitalize = (string: string) => string && string[0].toUpperCase() + string.slice(1)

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
    handleAddEvent,
    handleUpdateEvent,
    handleDeleteEvent,
    handleSelectEvent,
    addEventSidebarOpen,
    handleAddEventSidebarToggle
  } = props

  const initialData: FormDataType = {
    title: String(calendars.events.map(x=> x.title)) || '',
    Articulo: 0,
    StartDate: new Date(),
    EndDate: new Date(),
    description: '',
    EventType: 1,
    EventTypes: [{id: 1, nombre:'Terraza'}],
    allDay: false,
    QTY: 1,
    price: 0,
    Total: 0
  }

  // States
  const [values, setValues] = useState<DefaultStateType>(defaultState)

  const [formData, setFormData] = useState<FormDataType>(initialData)

  const InfoUser = JSON.parse(localStorage.getItem("Values")!)


  const DataRequest:any = UseFidelizacionHook(GetLocalida, InfoUser.empresaId)
  const ArticulosRequest:any = UseFidelizacionHook(GetReservaciones_Disponibles, InfoUser.empresaId)
  const TipoNegocios = JSON.parse(localStorage.getItem("Tipo_negocio_Reservas")!)


  const [Localidad, SetLocalidades] = useState(...[DataRequest.data as Localidades])
  const [Articulo, SetArticulo] = useState(...[ArticulosRequest.data as Articulos])
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [DisableBotton, SetDisableBotton] = useState(true)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)

  const params = useParams()


  const [MaxValue, SetMaxValue] = useState(0)

  useEffect(()=> {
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

  const {
    control,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors }
  } = useForm({ defaultValues: { title: '' } })

  const resetToStoredValues = useCallback(() => {
    if (calendars.selectedEvent !== null) {
      const event = calendars.selectedEvent

      setValue('title', event.title || '')
      setValues({
        url: event.url || '',
        title: event.title || '',
        allDay: event.allDay,
        guests: event.extendedProps.guests || [],
        description: event.extendedProps.description || '',
        calendar: event.extendedProps.calendar || 'Business',
        endDate: event.end !== null ? event.end : event.start,
        startDate: event.start !== null ? event.start : new Date()
      })
    }
  }, [setValue, calendars.selectedEvent])

  const resetToEmptyValues = useCallback(() => {
    setValue('title', '')
    setValues(defaultState)
  }, [setValue])

  const handleSidebarClose = async () => {
    setValues(defaultState)
    clearErrors()
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
  }

  const onSubmit = (data: { title: string }) => {
    const modifiedEvent = {
      url: values.url,
      display: 'block',
      title: data.title,
      end: values.endDate,
      allDay: values.allDay,
      start: values.startDate,
      extendedProps: {
        calendar: capitalize(values.calendar),
        guests: values.guests && values.guests.length ? values.guests : undefined,
        description: values.description.length ? values.description : undefined
      }
    }

    if (
      calendars.selectedEvent === null ||
      (calendars.selectedEvent !== null && !calendars.selectedEvent.title.length)
    ) {
      handleAddEvent(modifiedEvent)
    } else {
      handleUpdateEvent({ id: parseInt(calendars.selectedEvent.id), ...modifiedEvent })
    }

    calendarApi.refetchEvents()
    handleSidebarClose()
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
        Articulo: formData.Articulo,
        startDate:FormateDate(formData.StartDate),
        endDate: FormateDate(formData.EndDate),
        description: formData.description,
        EventType: formData.EventType,
        allDay: formData.allDay,
        QTY: formData.QTY,
        price: parseFloat(formData.price.toString()+'.00'),                     
        executed : false,
        isEnable : true,
        total: parseFloat((formData.QTY * formData.price).toString()+'.00')
    }
    
     await CreateReservaciones_Espacio(params)

     calendarApi.refetchEvents()
     handleSidebarClose()
  }

  const RenderSidebarFooter = () => {
    if (calendars.selectedEvent === null || (calendars.selectedEvent && !calendars.selectedEvent.title.length)) {
      return (
        <div className='flex gap-4'>

          <Button variant='outlined' color='secondary' onClick={resetToEmptyValues}>
            Reset
          </Button>

          <Button type='submit' variant='contained' disabled={VisibleTrueAlert == false} onClick={handleCreate}>
            Add
          </Button>
        </div>
      )
    } else {
      return (
        <div className='flex gap-4'>
          <Button type='submit' variant='contained'>
            Update
          </Button>
          <Button variant='outlined' color='secondary' onClick={resetToStoredValues}>
            Reset
          </Button>
        </div>
      )
    }
  }

  const CustomNumberInput = forwardRef(function CustomNumberInput(
    props: NumberInputProps,
    ref: React.ForwardedRef<HTMLDivElement>,
  ) {
    return (
      <BaseNumberInput
        slots={{
           root: StyledInputRoot,
           input: StyledInputElement,
        }}
        {...props}
        ref={ref}
      />
    );
  });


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
    const Values = {articulos: Data.articulos?.filter(x => x.localizacion == Number(event))}

     if(Values != null)
     SetArticulo(Values as Articulos)
  }

  
  const handlerChangeArticulo = (event: any) => {
    setFormData({ ...formData, Articulo: event, QTY: 0 })
    const Articulovalues = Articulo.articulos?.find(x=> x.id == Number(event))

    SetMaxValue(Number(Articulovalues?.cantidad))
  }

  const alert = () => {
    if (VisibleFalseAlert) {
      return <Alert severity='error'>Reservacion no Disponible</Alert>
    } 
    else if(VisibleTrueAlert){
      return <Alert severity='success'>Reservacion Disponible</Alert>
    }
  }

  const FormateDate = (fecha: Date) => {
    const dateObj = new Date(fecha);

    const year = dateObj.getUTCFullYear();
    const month = ('0' + (dateObj.getUTCMonth() + 1)).slice(-2); // Months are zero-based
    const day = ('0' + dateObj.getUTCDate()).slice(-2);
    const hour = dateObj.getHours()
    const Minutes = (dateObj.getMinutes())


    return `${year}-${month}-${day} ${hour}:${Minutes}`;
  }


  const handlerValidacion = async () => {

    const params = {
      empresaid: InfoUser.empresaId,
      Articulo: formData.Articulo,
      startDate:FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate)
  }
  const resp:any = await ValidReservacion(params)

  console.log(resp.disponible)

  SetMaxValue(MaxValue - Number(resp.disponible))
  
    if (MaxValue == 0) {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)
    } else {
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)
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
        <Box className='sidebar-body plb-5 pli-6'>
          <form onSubmit={handleSubmit(onSubmit)} autoComplete='off' className='flex flex-col gap-6'>
          <CustomTextField
            select
            fullWidth
            id='country'
            value={formData.EventType}
            onChange={e => handleChangeLocalidad(Number(e.target.value))}
            label={'Localidad'}
            inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              {Localidad.localidad?.map(x=> (              
                <MenuItem key={x.ID} value={x.ID}>
                  {x.Nombre}
                </MenuItem>
                ))}
          </CustomTextField>
          <CustomTextField
            label={'Articulo'}//TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
            fullWidth
            required={true}
            select
            disabled={formData.EventType == 0}
            placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}

           // value={formData.title}

            onChange={e => {handlerChangeArticulo(e.target.value), SetDisableBotton(false)}}
          >
            {Articulo.articulos?.map(x=> (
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
            {alert()}
              <Button id='button' variant='contained' disabled={DisableBotton} onClick={()=> handlerValidacion()} startIcon={<i className='tabler-success' />} className='is-full sm:is-auto' >
                Validar Reservacion
              </Button>
            <FormControl>
              <FormControlLabel
                label='All Day'
                control={
                  <Switch checked={formData.allDay} onChange={e => setFormData({ ...formData, allDay: e.target.checked })} />
                }
              />
            </FormControl>

            <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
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
            </div>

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

const blue = {
  100: '#DAECFF',
  200: '#80BFFF',
  400: '#3399FF',
  500: '#007FFF',
  600: '#0072E5',
  700: '#0059B2',
};

const grey = {
  50: '#F3F6F9',
  100: '#E5EAF2',
  200: '#DAE2ED',
  300: '#C7D0DD',
  400: '#B0B8C4',
  500: '#9DA8B7',
  600: '#6B7A90',
  700: '#434D5B',
  800: '#303740',
  900: '#1C2025',
};

const StyledInputRoot = styled('div')(
  ({ theme }) => `
  font-family: 'IBM Plex Sans', sans-serif;
  font-weight: 400;
  border-radius: 8px;
  color: ${theme.palette.mode === 'dark' ? grey[300] : grey[900]};
  background: ${theme.palette.mode === 'dark' ? grey[900] : '#fff'};
  border: 1px solid ${theme.palette.mode === 'dark' ? grey[700] : grey[200]};
 

  padding: 4px;

  &.${numberInputClasses.focused} {
    border-color: ${blue[400]};
    box-shadow: 0 0 0 3px ${theme.palette.mode === 'dark' ? blue[700] : blue[200]};
  }

  &:hover {
    border-color: ${blue[400]};
  }

  // firefox
  &:focus-visible {
    outline: 0;
  }
`,
);

const StyledInputElement = styled('input')(
  ({ theme }) => `
  font-size: 0.875rem;
  font-family: inherit;
  font-weight: 400;
  width: 200px;

  color: ${theme.palette.mode === 'dark' ? grey[300] : grey[900]};
  background: inherit;
  border: none;
  border-radius: inherit;

`,
);


export default AddEventSidebar
