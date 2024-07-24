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
import { useState } from 'react'
import { CreateReservaciones_Disponibles, UpdateReservacionDisponible } from '@/libs/ReservacionesApi/ReservacionesRequest'

type ArticulosType = {
  Nombre: string,
  Descripcion: string,
  Img_url: string,
  Cantidad: number,
  CantidadPersonas: number,
  Localidad: number,
  Localidades: {nombre: string, Id: number} [],
  Price: number
}

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: RestauranteType,
  title: string
}

const DialogCrearRestaurante = ({ open, setOpen, data, title }: RoleDialogProps) => {
  const params = useParams()
  const InfoUser = JSON.parse(localStorage.getItem("Values")!)

  const initialData: ArticulosType = {
    Nombre: data?.nombre || '',
    Descripcion: data?.descripcion || '',
    Img_url: '',
    Cantidad: data?.cantidad || 0,
    CantidadPersonas: data?.cantidad_Persona || 0,
    Localidad: 1,
    Localidades: [{Id: 1, nombre:'Terraza'}],
    Price: data?.precio || 0,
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

    if(title != null){
      await UpdateReservacionDisponible(params)
    }
    else { 
      await CreateReservaciones_Disponibles(params)
    }
    
     location.reload()
  }

  const handleClose = () => {
    setOpen(false)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setFormData(initialData)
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
    <div>
      <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
              <CustomTextField
                label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.nombre}
                variant='outlined'
                fullWidth
                placeholder='Arituclo'
                value={formData.Nombre}
                onChange={e => setFormData({...formData, Nombre: e.target.value})}
              />
                <CustomTextField
                  label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo}
                  variant='outlined'
                  fullWidth
                  placeholder='Descripcion ...'
                  value={formData.Descripcion}
                  onChange={e => setFormData({...formData, Descripcion: e.target.value})}
                />
              <CustomTextField
                label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.localizacion}
                variant='outlined'
                select
                type='number'
                placeholder='Terraza'
                value={formData.Localidad}
                onChange={e => setFormData({...formData, Localidad: Number(e.target.value)})}
              >
              {formData.Localidades.map(x=> (              
                <MenuItem key={x.Id} value={x.Id}>
                  {x.nombre}
                </MenuItem>
                ))}
            </CustomTextField>
            <CustomTextField
                  label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo}
                  variant='outlined'
                  type={'file'}
                  fullWidth
                  placeholder='Descripcion ...'
                  value={formData.Img_url}
                  onChange={e => setFormData({...formData, Img_url: e.target.value})}
                />
              <CustomTextField
                label={'Cantidad'}//TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.cantidadMesas}
                variant='outlined'
                fullWidth
                type='number'
                placeholder='0'
                value={formData.Cantidad}
                onChange={e => setFormData({...formData, Cantidad: Number(e.target.value)})}
              />
              <CustomTextField
                label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.cantidadPersonas}
                variant='outlined'
                fullWidth
                type='number'
                placeholder='0'
                value={formData.CantidadPersonas}
                onChange={e => setFormData({...formData, CantidadPersonas: Number(e.target.value)})}
              />
              
              <CustomTextField
                label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio}
                variant='outlined'
                type='number'
                fullWidth
                placeholder='$0'
                value={formData.Price}
                onChange={e => setFormData({...formData, Price: Number(e.target.value)})}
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
