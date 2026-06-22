'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  FormControlLabel,
  Grid,
  MenuItem,
  Select,
  Slider,
  Switch,
  Typography
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { GetFirstUserDiscountConfig, UpsertFirstUserDiscountConfig } from '@/libs/Ecommerce/FirstUserDiscountRequestApi'

type DiscountType = 'PORCENTAJE' | 'MONTO_FIJO'

const FirstUserDiscountTab = () => {
  const onlyDigits = (value: string) => value.replace(/\D/g, '')

  const [enabled, setEnabled] = useState(true)
  const [discountType, setDiscountType] = useState<DiscountType>('PORCENTAJE')
  const [discountValue, setDiscountValue] = useState('15')
  const [minimumAmount, setMinimumAmount] = useState('0')
  const [maximumDiscount, setMaximumDiscount] = useState('500')
  const [expiresInDays, setExpiresInDays] = useState(14)
  const [showSavedAlert, setShowSavedAlert] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoadingConfig, setIsLoadingConfig] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const values = localStorage.getItem('Values')

    if (!values) {
      setErrorMessage('No se encontraron datos de empresa en la sesion.')
      setIsLoadingConfig(false)

      return
    }

    const { empresaId } = JSON.parse(values)

    if (!empresaId) {
      setErrorMessage('No se encontro el empresaId para cargar la configuracion.')
      setIsLoadingConfig(false)

      return
    }

    const loadConfig = async () => {
      try {
        const config = await GetFirstUserDiscountConfig(empresaId)

        if (config) {
          setEnabled(Boolean(config.isEnabled))
          setDiscountType(config.discountType === 'MONTO_FIJO' ? 'MONTO_FIJO' : 'PORCENTAJE')
          setDiscountValue(String(config.discountValue ?? '0'))
          setMinimumAmount(String(config.minimumAmount ?? '0'))
          setMaximumDiscount(String(config.maximumDiscount ?? '0'))
          setExpiresInDays(Number(config.expiresInDays ?? 14))
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'No se pudo cargar la configuracion.'

        setErrorMessage(message)
      } finally {
        setIsLoadingConfig(false)
      }
    }

    loadConfig()
  }, [])

  const estimatedText = useMemo(() => {
    const parsedDiscountValue = Number(discountValue || 0)
    const parsedMaximumDiscount = Number(maximumDiscount || 0)

    if (discountType === 'PORCENTAJE') {
      return `${parsedDiscountValue}% de descuento${parsedMaximumDiscount > 0 ? ` (tope RD$${parsedMaximumDiscount})` : ''}`
    }

    return `RD$${parsedDiscountValue} de descuento fijo`
  }, [discountType, discountValue, maximumDiscount])

  const handleSave = async () => {
    const parsedDiscountValue = Number(discountValue || 0)
    const parsedMinimumAmount = Number(minimumAmount || 0)
    const parsedMaximumDiscount = Number(maximumDiscount || 0)
    const values = localStorage.getItem('Values')

    if (!values) {
      setErrorMessage('No se encontraron datos de empresa en la sesion.')

      return
    }

    const { empresaId } = JSON.parse(values)

    const payload = {
      empresaId,
      isEnabled: enabled,
      discountType,
      discountValue: discountType === 'PORCENTAJE' ? Math.min(parsedDiscountValue, 100) : parsedDiscountValue,
      minimumAmount: parsedMinimumAmount,
      maximumDiscount: discountType === 'PORCENTAJE' ? parsedMaximumDiscount : 0,
      expiresInDays
    }

    try {
      setIsSaving(true)
      setErrorMessage('')
      await UpsertFirstUserDiscountConfig(payload)
      setShowSavedAlert(true)
      window.setTimeout(() => setShowSavedAlert(false), 3000)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo guardar la configuracion.'

      setErrorMessage(message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Grid container spacing={4}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardHeader
            title='Descuento para primeros usuarios'
            subheader='Configura una regla promocional para la primera compra en Ecommerce.'
          />
          <CardContent>
            <Box className='flex flex-col gap-6'>
              {showSavedAlert && <Alert severity='success'>Configuracion guardada correctamente.</Alert>}
              {errorMessage && <Alert severity='error'>{errorMessage}</Alert>}
              {isLoadingConfig && <Alert severity='info'>Cargando configuracion...</Alert>}

              <FormControlLabel
                control={<Switch checked={enabled} onChange={e => setEnabled(e.target.checked)} color='primary' />}
                label={enabled ? 'Promocion activa' : 'Promocion desactivada'}
                disabled={isLoadingConfig || isSaving}
              />

              <Box>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  Tipo de descuento
                </Typography>
                <Select
                  fullWidth
                  size='small'
                  value={discountType}
                  onChange={e => setDiscountType(e.target.value as DiscountType)}
                  disabled={isLoadingConfig || isSaving}
                >
                  <MenuItem value='PORCENTAJE'>Porcentaje</MenuItem>
                  <MenuItem value='MONTO_FIJO'>Monto fijo</MenuItem>
                </Select>
              </Box>

              <Box>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  Valor del descuento
                </Typography>
                <CustomTextField
                  fullWidth
                  type='text'
                  value={discountValue}
                  onChange={e => setDiscountValue(onlyDigits(e.target.value))}
                  disabled={isLoadingConfig || isSaving}
                  inputProps={{
                    inputMode: 'numeric',
                    pattern: '[0-9]*'
                  }}
                />
              </Box>

              <Box>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  Consumo minimo (RD$)
                </Typography>
                <CustomTextField
                  fullWidth
                  type='text'
                  value={minimumAmount}
                  onChange={e => setMinimumAmount(onlyDigits(e.target.value))}
                  disabled={isLoadingConfig || isSaving}
                  inputProps={{
                    inputMode: 'numeric',
                    pattern: '[0-9]*'
                  }}
                />
              </Box>

              <Box>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  Tope maximo de descuento (RD$)
                </Typography>
                <CustomTextField
                  fullWidth
                  type='text'
                  value={maximumDiscount}
                  onChange={e => setMaximumDiscount(onlyDigits(e.target.value))}
                  inputProps={{
                    inputMode: 'numeric',
                    pattern: '[0-9]*'
                  }}
                  disabled={discountType === 'MONTO_FIJO' || isLoadingConfig || isSaving}
                />
              </Box>

              <Box>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  Vigencia desde registro del usuario (dias): {expiresInDays}
                </Typography>
                <Slider
                  value={expiresInDays}
                  min={1}
                  max={60}
                  marks={[
                    { value: 1, label: '1' },
                    { value: 14, label: '14' },
                    { value: 30, label: '30' },
                    { value: 60, label: '60' }
                  ]}
                  onChange={(_, value) => setExpiresInDays(value as number)}
                  valueLabelDisplay='auto'
                  disabled={isLoadingConfig || isSaving}
                />
              </Box>

              <Box className='flex items-center gap-3'>
                <Button variant='contained' onClick={handleSave} disabled={isLoadingConfig || isSaving}>
                  Guardar configuracion
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader title='Vista rapida' subheader='Preview de como quedaria la regla.' />
          <CardContent>
            <Box className='flex flex-col gap-3'>
              <Chip
                color={enabled ? 'success' : 'default'}
                label={enabled ? 'Regla activa' : 'Regla inactiva'}
                sx={{ width: 'fit-content' }}
              />
              <Typography variant='body2'>
                <strong>Beneficio:</strong> {estimatedText}
              </Typography>
              <Typography variant='body2'>
                <strong>Aplicacion:</strong> solo a usuarios nuevos en su primera compra.
              </Typography>
              <Typography variant='body2'>
                <strong>Minimo compra:</strong> RD${minimumAmount}
              </Typography>
              <Typography variant='body2'>
                <strong>Vigencia:</strong> {expiresInDays} dias despues del registro.
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default FirstUserDiscountTab
