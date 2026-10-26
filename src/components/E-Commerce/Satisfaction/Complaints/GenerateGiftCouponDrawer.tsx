'use client'

import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Drawer,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  Switch,
  Typography
} from '@mui/material'
import { toast } from 'react-toastify'
import { format } from 'date-fns'

import CustomTextField from '@/@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { CreateCuponPlantilla, ReclamarCupon } from '@/libs/Cupones/CuponesRequest'
import type { Complaint } from './ComplaintsTypes'

type Props = {
  open: boolean
  onClose: () => void
  complaint: Complaint
}

type FormState = {
  codigoCupon: string
  titulo: string
  descripcion: string
  tipoDescuento: 'PORCENTAJE' | 'MONTO_FIJO'
  valorDescuento: string
  consumoMinimo: string
  topeMaximo: string
}

const initialForm: FormState = {
  codigoCupon: '',
  titulo: '',
  descripcion: '',
  tipoDescuento: 'PORCENTAJE',
  valorDescuento: '',
  consumoMinimo: '',
  topeMaximo: ''
}

const GenerateGiftCouponDrawer = ({ open, onClose, complaint }: Props) => {
  const [form, setForm] = useState<FormState>(initialForm)
  const [fechaInicio, setFechaInicio] = useState<Date | null>(null)
  const [fechaExpiracion, setFechaExpiracion] = useState<Date | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) {
      setForm(initialForm)
      setFechaInicio(null)
      setFechaExpiracion(null)
      setErrors({})
      setLoading(false)
    }
  }, [open])

  const generateCouponCode = () => {
    const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const CODE_LENGTH = 13
    const randomArray = new Uint8Array(CODE_LENGTH)

    window.crypto.getRandomValues(randomArray)
    const code = Array.from(randomArray, x => CHARSET[x % CHARSET.length]).join('')

    setForm(prev => ({ ...prev, codigoCupon: code }))

    if (errors.codigoCupon) {
      setErrors(prev => ({ ...prev, codigoCupon: '' }))
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (!form.codigoCupon.trim()) newErrors.codigoCupon = 'El código del cupón es requerido'
    if (!fechaInicio) newErrors.fechaInicio = 'La fecha de inicio es requerida'
    if (!fechaExpiracion) newErrors.fechaExpiracion = 'La fecha de expiración es requerida'
    if (fechaInicio && fechaExpiracion && fechaExpiracion < fechaInicio)
      newErrors.fechaExpiracion = 'La fecha de expiración debe ser mayor o igual a la de inicio'

    if (!form.valorDescuento) {
      newErrors.valorDescuento = 'El monto a descontar es requerido'
    } else if (form.tipoDescuento === 'PORCENTAJE') {
      const val = Number(form.valorDescuento)

      if (val < 1 || val > 100) newErrors.valorDescuento = 'El porcentaje debe estar entre 1 y 100'
    } else if (Number(form.valorDescuento) <= 0) {
      newErrors.valorDescuento = 'El monto debe ser mayor a 0'
    }

    return newErrors
  }

  const handleSubmit = async () => {
    const newErrors = validate()

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)

      return
    }

    setLoading(true)

    const codigoCupon = form.codigoCupon.toUpperCase()
    const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

    try {
      await CreateCuponPlantilla({
        empresaId,
        codigoCupon,
        titulo: form.titulo,
        descripcion: form.descripcion,
        tipo: form.tipoDescuento,
        tipoCupon: 'QUEJA',
        valorDescuento: Number(form.valorDescuento),
        topeMaximoDescuento: Number(form.topeMaximo) || 0,
        consumoMinimo: Number(form.consumoMinimo) || 0,
        alAcumular: 0,
        qtyCupones: 1,
        fechaInicio: format(fechaInicio!, 'yyyy-MM-dd'),
        fechaVencimiento: format(fechaExpiracion!, 'yyyy-MM-dd')
      })

      await ReclamarCupon({
        empresaId,
        clienteId: complaint.usuarioId,
        codigoCupon
      })

      toast.success('Cupón generado y asignado al cliente')
      onClose()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al generar el cupón'

      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: '100%', sm: 480 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>Generar cupón de regalo</Typography>
        <IconButton onClick={onClose}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />

      <div className='flex flex-col gap-6 p-6'>
        <Box className='flex items-center gap-4'>
          <CustomAvatar
            src={complaint?.usuarioImagerUrl || undefined}
            skin='light'
            size={48}
          />
          <div className='flex flex-col'>
            <Typography color='text.primary' className='font-medium'>
              {complaint?.nombre}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {complaint?.correo}
            </Typography>
          </div>
        </Box>

        <Card variant='outlined'>
          <CardHeader title='Datos Generales' />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <InputLabel>Código del Cupón</InputLabel>
                <CustomTextField
                  name='codigoCupon'
                  value={form.codigoCupon}
                  onChange={handleChange}
                  fullWidth
                  error={!!errors.codigoCupon}
                  helperText={errors.codigoCupon}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <Button size='small' onClick={generateCouponCode} sx={{ whiteSpace: 'nowrap' }}>
                          Generar código
                        </Button>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <InputLabel>Título Promocional</InputLabel>
                <CustomTextField
                  name='titulo'
                  value={form.titulo}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12}>
                <InputLabel>Descripción (Términos cortos)</InputLabel>
                <CustomTextField
                  name='descripcion'
                  value={form.descripcion}
                  onChange={handleChange}
                  fullWidth
                  multiline
                  rows={3}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card variant='outlined'>
          <CardHeader
            title='Valor y Restricciones'
            action={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography
                  variant='body2'
                  sx={{ fontWeight: 600, color: form.tipoDescuento === 'PORCENTAJE' ? 'error.main' : 'text.disabled' }}
                >
                  % Porcentaje
                </Typography>
                <Switch
                  checked={form.tipoDescuento === 'MONTO_FIJO'}
                  onChange={e =>
                    setForm(prev => ({ ...prev, tipoDescuento: e.target.checked ? 'MONTO_FIJO' : 'PORCENTAJE' }))
                  }
                  color='error'
                  size='small'
                />
                <Typography
                  variant='body2'
                  sx={{ fontWeight: 600, color: form.tipoDescuento === 'MONTO_FIJO' ? 'error.main' : 'text.disabled' }}
                >
                  $ Monto
                </Typography>
              </Box>
            }
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <InputLabel>
                  Valor a Descontar ({form.tipoDescuento === 'PORCENTAJE' ? 'Porcentaje' : 'Monto'})
                </InputLabel>
                <CustomTextField
                  name='valorDescuento'
                  value={form.valorDescuento}
                  onChange={handleChange}
                  fullWidth
                  type='number'
                  error={!!errors.valorDescuento}
                  helperText={errors.valorDescuento}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>
                        {form.tipoDescuento === 'PORCENTAJE' ? '%' : '$'}
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InputLabel>Consumo Mínimo (Subtotal)</InputLabel>
                <CustomTextField
                  name='consumoMinimo'
                  value={form.consumoMinimo}
                  onChange={handleChange}
                  fullWidth
                  type='number'
                  InputProps={{ startAdornment: <InputAdornment position='start'>$</InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InputLabel>Tope Máximo de Descuento</InputLabel>
                <CustomTextField
                  name='topeMaximo'
                  value={form.topeMaximo}
                  onChange={handleChange}
                  fullWidth
                  type='number'
                  disabled={form.tipoDescuento === 'MONTO_FIJO'}
                  InputProps={{ startAdornment: <InputAdornment position='start'>$</InputAdornment> }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card variant='outlined'>
          <CardHeader title='Vigencia y Límites' />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <InputLabel>Fecha de Inicio</InputLabel>
                <AppReactDatepicker
                  selected={fechaInicio}
                  onChange={(date: Date) => {
                    setFechaInicio(date)
                    setErrors(prev => ({ ...prev, fechaInicio: '' }))
                  }}
                  dateFormat='dd/MM/yyyy'
                  customInput={
                    <CustomTextField
                      fullWidth
                      error={!!errors.fechaInicio}
                      helperText={errors.fechaInicio}
                    />
                  }
                  placeholderText='dd/MM/yyyy'
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InputLabel>Fecha de Expiración</InputLabel>
                <AppReactDatepicker
                  selected={fechaExpiracion}
                  onChange={(date: Date) => {
                    setFechaExpiracion(date)
                    setErrors(prev => ({ ...prev, fechaExpiracion: '' }))
                  }}
                  dateFormat='dd/MM/yyyy'
                  customInput={
                    <CustomTextField
                      fullWidth
                      error={!!errors.fechaExpiracion}
                      helperText={errors.fechaExpiracion}
                    />
                  }
                  placeholderText='dd/MM/yyyy'
                  minDate={fechaInicio || undefined}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <div className='flex items-center gap-4'>
          <Button
            variant='contained'
            color='primary'
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
          <Button variant='tonal' color='secondary' onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
        </div>
      </div>
    </Drawer>
  )
}

export default GenerateGiftCouponDrawer
