'use client'

// React Imports

// MUI Imports
import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'

// Style Imports
import { Button, Divider, Drawer, IconButton, MenuItem, Typography } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'
import { useEffect, useMemo, useState } from 'react'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { CreateLocalidad, UpdateLocalidad } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'
import {
  normalizeReservacionesSucursalOptions,
  readReservacionesSucursalContext,
  resolveReservacionesEmpresaId,
  writeReservacionesSucursalContext,
  type SucursalOption
} from './sucursalContext'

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
  const values = JSON.parse(localStorage.getItem('Values')!)
  const storedSucursalContext = readReservacionesSucursalContext()

  const fallbackSucursal = useMemo(
    () => ({
      empresaId: Number(values.empresaId),
      rnc: values?.rnc,
      nombre: values?.empresaName ?? values?.empresa ?? values?.nombreEmpresa ?? 'Sucursal principal'
    }),
    [values?.empresa, values?.empresaId, values?.empresaName, values?.nombreEmpresa, values?.rnc]
  )

  const [sucursales, setSucursales] = useState<SucursalOption[]>([])
  const [selectedEmpresaId, setSelectedEmpresaId] = useState<number>(storedSucursalContext?.empresaId ?? fallbackSucursal.empresaId)

  useEffect(() => {
    if (open && data == undefined) {
      setCurrentStep(17)
    } else if (open) {
      setCurrentStep(0)
    }
  }, [data, open, setCurrentStep])

  const params = useParams()
  const InfoUser = values

  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ rnc: fallbackSucursal.rnc, status: 'ACT' })

        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions(response, fallbackSucursal))
      } catch {
        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions([], fallbackSucursal))
      }
    }

    void loadSucursales()

    return () => {
      isMounted = false
    }
  }, [fallbackSucursal])

  useEffect(() => {
    if (sucursales.length === 0) return

    const selectedSucursal = sucursales.find(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (selectedSucursal) {
      writeReservacionesSucursalContext(selectedSucursal)
    }
  }, [selectedEmpresaId, sucursales])

  useEffect(() => {
    if (sucursales.length === 0) return

    const visible = sucursales.some(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (!visible) {
      setSelectedEmpresaId(sucursales[0].empresaId)
    }
  }, [selectedEmpresaId, sucursales])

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
      empresaId: selectedEmpresaId,
      nombre: formData.Nombre,
      price: formData.Price,
      image: formData.Img_url,
      usuarioid: InfoUser.usuarioid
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

          <CustomTextField
            select
            label='Sucursal'
            variant='outlined'
            fullWidth
            value={selectedEmpresaId}
            onChange={e => setSelectedEmpresaId(resolveReservacionesEmpresaId(e.target.value, fallbackSucursal.empresaId))}
          >
            {sucursales.length === 0 ? (
              <MenuItem value={fallbackSucursal.empresaId}>{fallbackSucursal.nombre}</MenuItem>
            ) : (
              sucursales.map(sucursal => (
                <MenuItem key={sucursal.empresaId} value={sucursal.empresaId}>
                  {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
                </MenuItem>
              ))
            )}
          </CustomTextField>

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
