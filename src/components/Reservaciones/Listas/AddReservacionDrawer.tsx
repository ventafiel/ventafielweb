// React Imports
import { useState, forwardRef } from 'react'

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
import { FormControl, FormControlLabel, MenuItem, Switch } from '@mui/material'
import { CreateReservaciones_Espacio } from '@/libs/ReservacionesApi/ReservacionesRequest'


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

const AddReservacionDrawer = ({ open, setOpen, titulo, data }: Props) => {

  const InfoUser = JSON.parse(localStorage.getItem("Values")!)
  const TipoNegocios = JSON.parse(localStorage.getItem("Tipo_negocio_Reservas")!)


  const params = useParams()

  const initialData: FormDataType = {
    title: data?.categoria || '',
    StartDate: new Date(),
    EndDate: new Date(),
    description: data?.categoriaDescripcion || '',
    EventType: 1,
    EventTypes: [{id: 1, nombre:'Terraza'}],
    allDay: false,
    QTY: 0,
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
      StartDate: new Date(),
      EndDate: new Date(),
      description: '',
      EventType: 1,
      EventTypes: [{id: 1, nombre:''}],
      allDay: false,
      QTY: 0,
      price: 0,
      Total: 0
    })
  }

  const handleCreate = async () => {
    const params = {
        empresaid: InfoUser.empresaId,
        tipoNegocio: TipoNegocios,
        title: formData.title,
        startDate:formData.StartDate,
        endDate: formData.EndDate,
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
     location.reload()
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
            label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
            fullWidth
            placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
          />
            <AppReactDatepicker
              selectsStart
              id='event-start-date'
              endDate={formData.EndDate as EventDateType}
              selected={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              showTimeSelect={!formData.allDay}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd hh:mm' : 'yyyy-MM-dd'}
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
              dateFormat={!formData.allDay ? 'yyyy-MM-dd hh:mm' : 'yyyy-MM-dd'}
              customInput={<PickersComponent label='End Date' registername='endDate' />}
              onChange={(date: Date) => setFormData({ ...formData, EndDate: new Date(date) })}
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
            select
            fullWidth
            id='country'
            value={formData.EventType}
            onChange={e => setFormData({ ...formData, EventType: Number(e.target.value) })}
            label={'Localidad'}
            inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
             ({formData.EventTypes.map(x=> (
                <MenuItem key={x.id} value={x.id}>
                {x.nombre}
                </MenuItem>
             ))})
          </CustomTextField>
          <CustomTextField
            type={'number'}
            fullWidth
            id='country'
            value={formData.QTY}
            onChange={e => setFormData({ ...formData, QTY: Number(e.target.value) })}
            label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY}
            inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
          >
          </CustomTextField>

          <CustomTextField
            fullWidth
            type={'number'}
            id='country'
            value={formData.price}
            onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
            label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.price}
            inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.price }}
          >
          </CustomTextField>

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
            <Button variant='contained' type='submit' onClick={handleCreate}>
              {TraduccionPages(params).Compras.CategoriaDrawer.add}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default AddReservacionDrawer
