// React Imports
import { useState, forwardRef, useEffect } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import type { EventDateType } from '@/types/apps/Reservaciones/calendarTypes'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { Alert, FormControl, FormControlLabel,MenuItem, styled, Switch } from '@mui/material'
import { CreateReservaciones_Espacio, GetReservaciones_Disponibles, ValidReservacion } from '@/libs/ReservacionesApi/ReservacionesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import {
  Unstable_NumberInput as BaseNumberInput,
  numberInputClasses,
} from '@mui/base/Unstable_NumberInput';

import type {NumberInputProps} from '@mui/base/Unstable_NumberInput';
import { locale } from 'moment'



interface PickerProps {
    label?: string
    error?: boolean
    registername?: string
  }

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: CategoriaTypes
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

type Localidades = {
  localidad?: {ID: number, Nombre: string} []
}
type Articulos = {
  articulos?: {id: number, nombre: string, localizacion: number,  cantidad: number, precio: number} []
}

// Vars

const AddReservacionDrawer = ({ open, setOpen, titulo, data }: Props) => {

  const InfoUser = JSON.parse(localStorage.getItem("Values")!)
  const TipoNegocios = JSON.parse(localStorage.getItem("Tipo_negocio_Reservas")!)

  const DataRequest:any = UseFidelizacionHook(GetLocalida, InfoUser.empresaId)
  const ArticulosRequest:any = UseFidelizacionHook(GetReservaciones_Disponibles, InfoUser.empresaId)


  const [Localidad, SetLocalidades] = useState(...[DataRequest.data as Localidades])
  const [Articulo, SetArticulo] = useState(...[ArticulosRequest.data as Articulos])
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [DisableBotton, SetDisableBotton] = useState(true)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)

  const [MaxValue, SetMaxValue] = useState(0)

  const params = useParams()

  const initialData: FormDataType = {
    title: data?.categoria || '',
    Articulo: 0,
    StartDate: new Date(),
    EndDate: new Date(),
    description: data?.categoriaDescripcion || '',
    EventType: 1,
    EventTypes: [{id: 1, nombre:'Terraza'}],
    allDay: false,
    QTY: 1,
    price: 0,
    Total: 0
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setFormData(initialData)
  }

  const handleReset = () => {
    setOpen(false)
    setFormData({
      title: '',
      Articulo: 0,
      StartDate: new Date(),
      EndDate: new Date(),
      description: '',
      EventType: 0,
      EventTypes: [{id: 1, nombre:''}],
      allDay: false,
      QTY: 1,
      price: 0,
      Total: 0
    })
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

    console.log(params)

     await CreateReservaciones_Espacio(params)

     location.reload()
  }

  const handlerValidacion = async () => {

    const params = {
      empresaid: InfoUser.empresaId,
      Articulo: formData.Articulo,
      startDate:FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      EventTypeBool: Number(formData.EventType),
      ZonaId: Number(formData.EventType)
  }



  const resp:any = await ValidReservacion(params)
    const isDisponible =
      resp?.disponible === true ||
      resp?.disponible === 1 ||
      resp?.disponible === '1' ||
      String(resp?.disponible).toLowerCase() === 'true'

    console.log(resp.disponible)

      if (!isDisponible) {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)
    } else {
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)
    }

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

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hour = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');


    return `${year}-${month}-${day} ${hour}:${minutes}`;
  }

  const handleStartDate = (date: Date) => {
    if (date > formData.EndDate) {
        setFormData({ ...formData, StartDate: new Date(date), EndDate: new Date(date) })
    }
  }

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

  useEffect(()=> {
    SetLocalidades(DataRequest.data as Localidades)
    SetArticulo(ArticulosRequest.data as Articulos)
  }, [DataRequest.data, SetLocalidades, ArticulosRequest.data, SetArticulo])

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleReset}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{titulo}</Typography>
        <IconButton onClick={handleReset}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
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
              <Typography>Cantidad de Articulos Disponibles: {MaxValue}</Typography>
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

          <div className='flex items-center gap-4'>
          <Button variant='tonal' color='error' type='reset' onClick={() => handleReset()}>
              {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
            </Button>
            <Button variant='contained' disabled={VisibleTrueAlert == false} type='submit' onClick={handleCreate}>
              {TraduccionPages(params).Compras.CategoriaDrawer.add}
            </Button>
          </div>
        </form>
      </div>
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



export default AddReservacionDrawer
