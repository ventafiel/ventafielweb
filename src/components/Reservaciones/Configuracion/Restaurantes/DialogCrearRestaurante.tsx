'use client'

// React Imports

// MUI Imports
import Button from '@mui/material/Button'

import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import { Divider, Drawer, IconButton, MenuItem, Typography } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { RestauranteType } from '@/types/apps/Reservaciones/restauranteTypes'
import { useEffect, useState } from 'react'
import {
  CreateReservaciones_Disponibles,
  UpdateReservacionDisponible
} from '@/libs/ReservacionesApi/ReservacionesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'

type ArticulosType = {
  Nombre: string
  Descripcion: string
  Img_url: string
  Cantidad: number
  CantidadPersonas: number
  Localidad: number
  Price: number
}

type Localidades = {
  localidad?: { ID: number; Nombre: string }[]
}

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: RestauranteType
  title: string
}

const DialogCrearRestaurante = ({ open, setOpen, data, title }: RoleDialogProps) => {
  const { setIsOpen, setCurrentStep } = useTour()

  useEffect(() => {
    if (open && data == undefined) {
      setCurrentStep(10)
    } else if (open) {
      setCurrentStep(14)
    }
  })
  const params = useParams()
  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest: any = UseFidelizacionHook(GetLocalida, InfoUser.empresaId)

  const [Localidad, SetLocalidades] = useState(...[DataRequest.data as Localidades])

  useEffect(() => {
    SetLocalidades(DataRequest.data as Localidades)
  }, [DataRequest.data, SetLocalidades])

  const initialData: ArticulosType = {
    Nombre: data?.nombre || '',
    Descripcion: data?.descripcion || '',
    Img_url: '',
    Cantidad: data?.cantidad || 0,
    CantidadPersonas: data?.cantidad_Persona || 0,
    Localidad: 1,
    Price: data?.precio || 0
  }

  const [formData, setFormData] = useState<ArticulosType>(initialData)

  const handleCreate = async () => {
    const params = {
      Id: data?.id,
      empresaid: InfoUser.empresaId,
      Nombre: formData.Nombre,
      Descripcion: formData.Descripcion,
      imgUrl: formData.Img_url,
      Cantidad: formData.Cantidad,
      CantidadPersona: formData.CantidadPersonas,
      Localidad: formData.Localidad,
      Price: formData.Price
    }

    if (title != null) {
      await UpdateReservacionDisponible(params)
    } else {
      await CreateReservaciones_Disponibles(params)
    }

    location.reload()
    if (data == undefined || null) {
      setCurrentStep(11)
    } else {
      setCurrentStep(15)
    }
  }

  const handleClose = () => {
    setOpen(false)
    if (data == undefined || null) {
      setCurrentStep(11)
    } else {
      setCurrentStep(15)
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setFormData(initialData)
    if (data == undefined || null) {
      setCurrentStep(11)
    } else {
      setCurrentStep(15)
    }
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{title || 'Crear Articulo'}</Typography>
        <IconButton onClick={handleClose}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div className={data == undefined || null ? 'step-11' : 'step-15'}>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          <CustomTextField
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.localizacion}
            variant='outlined'
            select
            type='number'
            placeholder='Terraza'
            value={formData.Localidad}
            onChange={e => setFormData({ ...formData, Localidad: Number(e.target.value) })}
          >
            {Localidad.localidad?.map(x => (
              <MenuItem key={x.ID} value={x.ID}>
                {x.Nombre}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.nombre}
            variant='outlined'
            fullWidth
            placeholder='Articulo'
            value={formData.Nombre}
            onChange={e => setFormData({ ...formData, Nombre: e.target.value })}
          />
          <CustomTextField
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo}
            variant='outlined'
            fullWidth
            placeholder='Descripcion ...'
            value={formData.Descripcion}
            onChange={e => setFormData({ ...formData, Descripcion: e.target.value })}
          />

          {/* <CustomTextField
                  label={'Imagen'}//TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo}
                  variant='outlined'
                  type={'file'}
                  fullWidth
                  placeholder=''
                  value={formData.Img_url}
                  onChange={e => setFormData({...formData, Img_url: e.target.value})}
                /> */}

          <CustomTextField
            label={'Cantidad de Sillas'} //TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.cantidadMesas}
            variant='outlined'
            fullWidth
            type='number'
            placeholder='0'
            value={formData.Cantidad}
            onChange={e => setFormData({ ...formData, Cantidad: Number(e.target.value) })}
          />
          <CustomTextField
            label={'Capacidad de personas'} //TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.cantidadPersonas}
            variant='outlined'
            fullWidth
            type='number'
            placeholder='0'
            value={formData.CantidadPersonas}
            onChange={e => setFormData({ ...formData, CantidadPersonas: Number(e.target.value) })}
          />

          <CustomTextField
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio}
            variant='outlined'
            type='number'
            fullWidth
            placeholder='$0'
            value={formData.Price}
            onChange={e => setFormData({ ...formData, Price: Number(e.target.value) })}
          />

          <div className='flex items-center gap-4'>
            <Button variant='tonal' color='error' type='reset' onClick={() => handleClose()}>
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

export default DialogCrearRestaurante
