'use client'

import { useState, useEffect } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  Typography
} from '@mui/material'
import { toast } from 'react-toastify'
import { format } from 'date-fns'
import CustomTextField from '@/@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { CreateCuponPlantilla } from '@/libs/Cupones/CuponesRequest'

const CreateCuponForm = ({ onDiscard }: { onDiscard?: () => void }) => {
  const [fechaInicio, setFechaInicio] = useState<Date | null>(null)
  const [fechaExpiracion, setFechaExpiracion] = useState<Date | null>(null)
  const [establecerLimite, setEstablecerLimite] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000)
      
      return () => clearTimeout(timer)
    }
  }, [alert])

  const [form, setForm] = useState({
    codigoCupon: '',
    titulo: '',
    descripcion: '',
    tipoCupon: 'PROMOCION',
    tipoDescuento: 'PORCENTAJE',
    valorDescuento: '',
    consumoMinimo: '',
    topeMaximo: '',
    qtyCupones: ''
  })

  const generateCouponCode = () => {
    const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const CODE_LENGTH = 13

    const randomArray = new Uint8Array(CODE_LENGTH)

    window.crypto.getRandomValues(randomArray)

    const code = Array.from(randomArray, x => CHARSET[x % CHARSET.length]).join('')

    setForm(prev => ({
      ...prev,
      codigoCupon: code
    }))

    if (errors.codigoCupon) {
      setErrors(prev => ({
        ...prev,
        codigoCupon: ''
      }))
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

    if (establecerLimite && (!form.qtyCupones || Number(form.qtyCupones) <= 0))
      newErrors.qtyCupones = 'El límite global debe ser mayor a 0'
    
    return newErrors
  }

  const handleSubmit = async () => {
    const newErrors = validate()

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      
      return
    }

    setLoading(true)

    try {
      const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

      await CreateCuponPlantilla({
        empresaId,
        codigoCupon: form.codigoCupon.toUpperCase(),
        titulo: form.titulo,
        descripcion: form.descripcion,
        tipo: form.tipoDescuento,
        tipoCupon: form.tipoCupon,
        valorDescuento: Number(form.valorDescuento),
        topeMaximoDescuento: Number(form.topeMaximo) || 0,
        consumoMinimo: Number(form.consumoMinimo) || 0,
        alAcumular: 0,
        qtyCupones: establecerLimite ? Number(form.qtyCupones) : 0,
        fechaInicio: format(fechaInicio!, 'yyyy-MM-dd'),
        fechaVencimiento: format(fechaExpiracion!, 'yyyy-MM-dd')
      })
      toast.success('Cupón creado exitosamente')
      onDiscard?.()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear el cupón'

      setAlert({ message, severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth='lg' sx={{ mt: 4 }}>
      {alert && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999, padding: '10px', display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Typography variant='h5'>Crear Nuevo Cupón Promocional</Typography>
          <Typography variant='body2' color='text.secondary'>
            Configura las reglas de negocio para tus campañas.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant='contained'
            className='mr-2 bg-[#F2F2F2] text-[#9E9E9E] px-4 py-2 rounded hover:bg-[#E0E0E0]'
            onClick={onDiscard ?? (() => {})}
            disabled={loading}
          >
            Descartar
          </Button>
          <Button
            variant='contained'
            onClick={handleSubmit}
            disabled={loading}
            sx={{ bgcolor: '#4666FF', color: 'white', px: 4, '&:hover': { bgcolor: '#3d5ae8' } }}
          >
            {loading ? 'Publicando...' : 'Publicar Cupón'}
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Fila 1 - Datos Generales + Vigencia y Límites */}
        <Grid item xs={12} md={7}>
          <Card>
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
                  <InputLabel>Tipo de Cupón</InputLabel>
                  <Select
                    value={form.tipoCupon}
                    onChange={e => setForm(prev => ({ ...prev, tipoCupon: e.target.value }))}
                    fullWidth
                    size='small'
                  >
                    <MenuItem value='PROMOCION'>Promoción</MenuItem>
                    <MenuItem value='CORTESIA'>Cortesía</MenuItem>
                    <MenuItem value='QUEJA'>Queja</MenuItem>
                    <MenuItem value='COMPENSACION'>Compensación</MenuItem>
                  </Select>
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
        </Grid>

        <Grid item xs={12} md={5}>
          <Card>
            <CardHeader title='Vigencia y Límites' />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <InputLabel>Fecha de Inicio</InputLabel>
                  <AppReactDatepicker
                    selected={fechaInicio}
                    onChange={(date: Date) => { setFechaInicio(date); setErrors(prev => ({ ...prev, fechaInicio: '' })) }}
                    dateFormat='dd/MM/yyyy'
                    customInput={<CustomTextField fullWidth error={!!errors.fechaInicio} helperText={errors.fechaInicio} />}
                    placeholderText='dd/MM/yyyy'
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputLabel>Fecha de Expiración</InputLabel>
                  <AppReactDatepicker
                    selected={fechaExpiracion}
                    onChange={(date: Date) => { setFechaExpiracion(date); setErrors(prev => ({ ...prev, fechaExpiracion: '' })) }}
                    dateFormat='dd/MM/yyyy'
                    customInput={<CustomTextField fullWidth error={!!errors.fechaExpiracion} helperText={errors.fechaExpiracion} />}
                    placeholderText='dd/MM/yyyy'
                    minDate={fechaInicio || undefined}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Switch
                      checked={establecerLimite}
                      onChange={e => setEstablecerLimite(e.target.checked)}
                      color='primary'
                    />
                    <Typography variant='body1'>Establecer limite de uso</Typography>
                  </Box>
                </Grid>
                {establecerLimite && (
                  <Grid item xs={12}>
                    <InputLabel>Límite Global de Usos</InputLabel>
                    <CustomTextField
                      name='qtyCupones'
                      value={form.qtyCupones}
                      onChange={handleChange}
                      fullWidth
                      type='number'
                      error={!!errors.qtyCupones}
                      helperText={errors.qtyCupones}
                    />
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Fila 2 - Valor y Restricciones */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardHeader
              title='Valor y Restricciones'
              action={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography
                    variant='body2'
                    sx={{fontWeight: 600, color: form.tipoDescuento === 'PORCENTAJE' ? 'error.main' : 'text.disabled' }}
                  >
                    % Porcentaje
                  </Typography>
                  <Switch
                    checked={form.tipoDescuento === 'MONTO_FIJO'}
                    onChange={e => setForm(prev => ({ ...prev, tipoDescuento: e.target.checked ? 'MONTO_FIJO' : 'PORCENTAJE' }))}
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
                <Grid item xs={12} sm={6}>
                  <InputLabel>Monto a Descontar</InputLabel>
                  <CustomTextField
                    name='valorDescuento'
                    value={form.valorDescuento}
                    onChange={handleChange}
                    fullWidth
                    type='number'
                    error={!!errors.valorDescuento}
                    helperText={errors.valorDescuento}
                    InputProps={{
                      startAdornment: <InputAdornment position='start'>{form.tipoDescuento === 'PORCENTAJE' ? '%' : '$'}</InputAdornment>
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
        </Grid>
      </Grid>
    </Container>
  )
}

export default CreateCuponForm
