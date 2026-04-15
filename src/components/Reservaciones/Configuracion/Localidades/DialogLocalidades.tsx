'use client'

// React Imports

// MUI Imports
import Button from '@mui/material/Button'

import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'

// Style Imports
import { Divider, Drawer, IconButton, Typography } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'
import { useEffect, useMemo, useState } from 'react'
import { CreateLocalidad, UpdateLocalidad } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'

type ArticulosType = {
  Nombre: string
  Img_url: string
  Price: number
  Enable_Precio: boolean
}

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: ZonaType
  title: string
  onRefresh?: () => Promise<void> | void
}

const DialogCrearRestaurante = ({ open, setOpen, data, title, onRefresh }: RoleDialogProps) => {
  const { setCurrentStep } = useTour()
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (open && data == undefined) {
      setCurrentStep(17)
    } else if (open) {
      setCurrentStep(0)
    }
  })

  const params = useParams()
  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  const initialData = useMemo<ArticulosType>(() => ({
    Nombre: data?.Nombre || '',
    Img_url: data?.IMG_url || '',
    Price: data?.Precio || 0,
    Enable_Precio: data?.Enable_Precio || false
  }), [data])

  const [formData, setFormData] = useState<ArticulosType>(initialData)

  useEffect(() => {
    setFormData(initialData)
  }, [open, data, initialData])

  const handleCreate = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)

    const params = {
      id: data?.ID,
      empresaId: InfoUser.empresaId,
      nombre: formData.Nombre,
      price: formData.Price,
      image: formData.Img_url
    }


    try {
      if (title != null) {
        await UpdateLocalidad({ ...params, usuarioid: InfoUser.usuarioid })
      } else {
        await CreateLocalidad(params)
      }

      await onRefresh?.()

      setOpen(false)

      if (data == undefined || data == null) {
        setCurrentStep(18)
      } else {
        setCurrentStep(15)
      }
    } finally {
      setIsSubmitting(false)
    }

    //location.reload()
  }

  const handleClose = () => {
    setOpen(false)

    //location.reload()

    if (data == undefined || data == null) {
      setCurrentStep(18)
    } else {
      setCurrentStep(0)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    await handleCreate()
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
        <Typography variant='h5'>{title || 'Crear Zona'}</Typography>
        <IconButton onClick={handleClose}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div className={data == undefined || data == null ? 'step-18' : 'step-15'}>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          <CustomTextField
            label={'Nombre'} //TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.nombre}
            variant='outlined'
            fullWidth
            placeholder='Localizacion'
            value={formData.Nombre}
            onChange={e => setFormData({ ...formData, Nombre: e.target.value })}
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
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio}
            variant='outlined'
            type='text'
            fullWidth
            placeholder='$0'
            value={formatNumberInput(formData.Price)}
            onChange={e => setFormData({ ...formData, Price: parseNumberInput(e.target.value) })}
          />

          <div className='flex items-center justify-center gap-4'>
            <Button variant='tonal' color='error' type='reset' onClick={() => handleClose()}>
              {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
            </Button>
            <Button variant='contained' type='submit' disabled={isSubmitting}>
              {TraduccionPages(params).Compras.CategoriaDrawer.add}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default DialogCrearRestaurante
