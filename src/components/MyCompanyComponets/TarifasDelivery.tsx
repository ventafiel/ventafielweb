'use client'

import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  InputAdornment,
  Snackbar,
  Alert,
  Typography,
  useTheme
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { GetTarifasDelivery, UpdateTarifasDelivery } from '@/libs/MiEmpresaApi/TarifasDelivery'
import type { TarifasDeliveryConfig } from '@/types/apps/MiEmpresa/TarifasDeliveryType'

const defaultValues: TarifasDeliveryConfig = {
  empresaId: 0,
  costoServicios: '',
  delivery_time: '',
  costoDelivery: ''
}

export default function TarifasDelivery() {
  const theme = useTheme()

  const [loading, setLoading] = useState(false)
  const [initialData, setInitialData] = useState<TarifasDeliveryConfig>(defaultValues)
  const [formData, setFormData] = useState<TarifasDeliveryConfig>(defaultValues)

  const [alert, setAlert] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({
    open: false,
    message: '',
    severity: 'info'
  })

  useEffect(() => {
    let empresaId = 0
    try {
      const stored = localStorage.getItem('Values')
      if (stored) {
        const parsed = JSON.parse(stored)
        empresaId = parsed.empresaId || parsed.EmpresaId || 0
      }
    } catch (err) {
      console.error('Error reading empresaId:', err)
    }

    if (empresaId) {
      setLoading(true)
      GetTarifasDelivery(empresaId)
        .then(res => {
          const loaded: TarifasDeliveryConfig = {
            empresaId,
            costoServicios: res?.costoServicios !== null && res?.costoServicios !== undefined ? String(res.costoServicios) : '',
            delivery_time: res?.delivery_time !== null && res?.delivery_time !== undefined ? String(res.delivery_time) : '',
            costoDelivery: res?.costoDelivery !== null && res?.costoDelivery !== undefined ? String(res.costoDelivery) : ''
          }
          setFormData(loaded)
          setInitialData(loaded)
        })
        .catch(error => {
          setAlert({
            open: true,
            message: error?.message || 'Error al cargar las tarifas',
            severity: 'error'
          })
          const fallback = { ...defaultValues, empresaId }
          setFormData(fallback)
          setInitialData(fallback)
        })
        .finally(() => {
          setLoading(false)
        })
    }
  }, [])

  const handleInputChange = (field: keyof TarifasDeliveryConfig, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleReset = () => {
    setFormData(initialData)
    setAlert({
      open: true,
      message: 'Valores restablecidos',
      severity: 'info'
    })
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await UpdateTarifasDelivery(formData)
      setInitialData(formData)
      setAlert({
        open: true,
        message: 'Tarifas y tiempos de delivery actualizados correctamente',
        severity: 'success'
      })
    } catch (err: any) {
      setAlert({
        open: true,
        message: err?.message || 'Error al guardar la configuración',
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCloseAlert = () => {
    setAlert(prev => ({ ...prev, open: false }))
  }

  const isDark = theme.palette.mode === 'dark'

  return (
    <Box sx={{ width: '100%', maxWidth: 1100, mx: 'auto', pb: 8 }}>
      <Snackbar
        open={alert.open}
        autoHideDuration={4000}
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseAlert} severity={alert.severity} variant='filled' sx={{ width: '100%' }}>
          {alert.message}
        </Alert>
      </Snackbar>

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h5' sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
          Tarifas y Tiempos de Delivery
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          Define el beneficio, su vigencia y cuántos clientes podrán utilizarlo.
        </Typography>
      </Box>

      {/* Main Card */}
      <Card
        sx={{
          borderRadius: '12px',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: isDark ? 'none' : '0px 2px 10px 0px rgba(47, 43, 61, 0.08)',
          backgroundColor: 'background.paper'
        }}
      >
        <CardContent sx={{ p: { xs: 5, sm: 8 } }}>
          {/* Seccion 1: Tarifa de servicio */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: '10px',
                backgroundColor: isDark ? 'rgba(115, 103, 240, 0.16)' : '#EEF2FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main',
                fontSize: '1.25rem',
                fontWeight: 700
              }}
            >
              %
            </Box>
            <Box>
              <Typography variant='subtitle1' sx={{ fontWeight: 600, color: 'text.primary' }}>
                Tarifa de servicio
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                Personaliza el cargo operativo aplicado al procesamiento de cada pedido.
              </Typography>
            </Box>
          </Box>

          <Box>
            <CustomTextField
              fullWidth
              label='Monto de Tarifa de Servicio'
              type='number'
              value={formData.costoServicios}
              onChange={e => handleInputChange('costoServicios', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>RD$</Typography>
                  </InputAdornment>
                )
              }}
              helperText='Usa un título claro para identificar esta promoción.'
              FormHelperTextProps={{ sx: { color: 'text.secondary', mt: 1 } }}
            />
          </Box>

          {/* Línea divisoria y espacio entre sección 1 y 2 */}
          <Divider sx={{ my: 7, borderColor: 'divider' }} />

          {/* Seccion 2: Tiempo de solicitud de delivery */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: '10px',
                backgroundColor: isDark ? 'rgba(115, 103, 240, 0.16)' : '#EEF2FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main',
                fontSize: '1.25rem'
              }}
            >
              <i className='tabler-clock' style={{ fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant='subtitle1' sx={{ fontWeight: 600, color: 'text.primary' }}>
                Tiempo de solicitud de delivery
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                Margen de tiempo estimado en minutos para coordinar la salida con la plataforma de entrega.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 4 }}>
            <CustomTextField
              fullWidth
              label='Tiempo de solicitud (En minutos)'
              type='number'
              value={formData.delivery_time}
              onChange={e => handleInputChange('delivery_time', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>minutos</Typography>
                  </InputAdornment>
                )
              }}
              helperText='Ingresa un porcentaje entre 1 y 100.'
              FormHelperTextProps={{ sx: { color: 'text.secondary', mt: 1 } }}
            />
          </Box>

          {/* Caja explicativa PedidosYa */}
          <Box
            sx={{
              p: 4,
              borderRadius: '8px',
              backgroundColor: isDark ? 'rgba(59, 130, 246, 0.08)' : '#F0F6FF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#E0ECFF'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <Typography component='span' sx={{ fontSize: '1rem' }}>💡</Typography>
              <Typography variant='subtitle2' sx={{ fontWeight: 600, color: '#386BF6' }}>
                Explicación del calculo
              </Typography>
            </Box>
            <Typography
              variant='body2'
              sx={{
                color: isDark ? 'info.light' : '#3366FF',
                lineHeight: 1.6,
                fontSize: '0.8125rem'
              }}
            >
              El tiempo de solicitud de delivery es el tiempo que se tomará para enviar la orden a PedidosYa desde que
              el cliente hace la orden, por ejemplo si son las 4:00 y se hace una orden y tiene configuración de 20
              minutos, la orden le llegará a PedidosYa para llevar a las 16:20.
            </Typography>
          </Box>

          {/* Línea divisoria y espacio entre sección 2 y 3 */}
          <Divider sx={{ my: 7, borderColor: 'divider' }} />

          {/* Seccion 3: Tarifa de delivery */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: '10px',
                backgroundColor: isDark ? 'rgba(115, 103, 240, 0.16)' : '#EEF2FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main',
                fontSize: '1.25rem'
              }}
            >
              <i className='tabler-moped' style={{ fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant='subtitle1' sx={{ fontWeight: 600, color: 'text.primary' }}>
                Tarifa de delivery
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                Costo estandar del delivery
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 8 }}>
            <CustomTextField
              fullWidth
              type='number'
              value={formData.costoDelivery}
              onChange={e => handleInputChange('costoDelivery', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>RD$</Typography>
                  </InputAdornment>
                )
              }}
              helperText='Esta tarifa se reflejará directamente en el desglose final del checkout.'
              FormHelperTextProps={{ sx: { color: 'text.secondary', mt: 1 } }}
            />
          </Box>

          {/* Botones de accion */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 3, pt: 2 }}>
            <Button
              variant='contained'
              sx={{
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#8C939F',
                color: '#fff',
                '&:hover': {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.25)' : '#79808C'
                },
                textTransform: 'none',
                minWidth: 130,
                borderRadius: '6px',
                boxShadow: 'none',
                fontWeight: 500
              }}
              onClick={handleReset}
              disabled={loading}
            >
              Restablecer
            </Button>
            <Button
              variant='contained'
              color='primary'
              sx={{
                textTransform: 'none',
                minWidth: 130,
                borderRadius: '6px',
                boxShadow: 'none',
                fontWeight: 500,
                backgroundColor: '#386BF6',
                '&:hover': {
                  backgroundColor: '#2756DF'
                }
              }}
              onClick={handleSave}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color='inherit' /> : null}
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
