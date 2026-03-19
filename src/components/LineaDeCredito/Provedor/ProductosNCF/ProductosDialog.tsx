'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import InputAdornment from '@mui/material/InputAdornment'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'

import CustomTextField from '@core/components/mui/TextField'
import type { ProductsTypes } from '@/types/apps/Comprobantes/ProductsTypes'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (producto: ProductsTypes) => void
  producto?: ProductsTypes | null
  rnc?: string
}

const defaultProducto: ProductsTypes = {
  rnc: '',
  codigo: '',
  codigoRefencia: null,
  nombre: '',
  precio: 0,
  itbis: 'N',
  monto_itbis: '0.00',
  dividir: 'N',
  unidad: 'und',
  cambio_dia: '',
  cambio_precio: '',
  cambio_programar: 'N',
  monto_genera_consurso: '0',
  propina: ''
}

const unidadOptions = [
  { value: 'und', label: 'Unidad' },
  { value: 'gal', label: 'Galón' },
  { value: 'paq', label: 'Paquete' },
  { value: 'caj', label: 'Caja' },
  { value: 'm3', label: 'Metro cúbico' }
]

const diasSemanaOptions = [
  { value: 'Lunes', label: 'Lunes' },
  { value: 'Martes', label: 'Martes' },
  { value: 'Miércoles', label: 'Miércoles' },
  { value: 'Jueves', label: 'Jueves' },
  { value: 'Viernes', label: 'Viernes' },
  { value: 'Sábado', label: 'Sábado' },
  { value: 'Domingo', label: 'Domingo' }
]

const normalizeSN = (value: any): string => {
  const v = String(value ?? '').trim().toLowerCase()

  if (['s', 'si', 'yes', '1', 'true'].includes(v)) return 'S'
  if (['n', 'no', '0', 'false'].includes(v)) return 'N'

  return 'N'
}

const ProductosDialog = ({ open, onClose, onSave, producto, rnc }: Props) => {
  const [form, setForm] = useState<ProductsTypes>(defaultProducto)
  const [error, setError] = useState<string | null>(null)
  
  // const [errorKey, setErrorKey] = useState<string | null>(null)
  const params = useParams()
  const lang = (params?.lang as string) || 'es'
  const [dict, setDict] = useState<any>(null)

  useEffect(() => {
    let mounted = true
    
    import(`@/data/dictionaries/${lang}.json`)
      .then(mod => {
        if (mounted) setDict(mod.default || mod)
      })
      .catch(() => setDict(null))

    return () => {
      mounted = false
    }
  }, [lang])

  const t = (key: string) => dict?.ProductosTabla?.[key] ?? dict?.[key] ?? key

  useEffect(() => {
    if (producto) {
      setForm({
        ...producto,
        itbis: normalizeSN(producto.itbis),
        dividir: normalizeSN(producto.dividir),
        cambio_programar: normalizeSN(producto.cambio_programar),
        monto_itbis: producto.monto_itbis ? String(producto.monto_itbis) : '0.00', // Asegurar string válido
        precio: typeof producto.precio === 'number' ? producto.precio : Number(producto.precio) || 0,
        unidad: producto.unidad ? String(producto.unidad).trim().toLowerCase() : defaultProducto.unidad
      })
    } else {
      setForm({ ...defaultProducto, rnc: rnc || '', cambio_dia: 'Sábado' })
    }
  }, [producto, rnc, open])

  const handleChange = (field: keyof ProductsTypes, value: any) => {
    setForm(prev => ({
      ...prev,
      [field]: value === '' ? '' : value
    }))
    setError(null)
  }

  const handleSave = () => {
    // Validar campos numéricos obligatorios
    const precioVacio = form.precio === null || form.precio === undefined || form.precio === 0;
    const itbisVacio = form.monto_itbis === null || form.monto_itbis === undefined || form.monto_itbis === '0';

    if (precioVacio || itbisVacio) {
      const fallback = 'Precio y porcentaje de itbis no pueden estar vacíos.'
      
      // setErrorKey('errorPrecioItbis')
      setError(fallback)

      return
    }

    onSave(form)
  }

  const handleSwitchChange = (field: keyof ProductsTypes, checked: boolean) => {
    handleChange(field, checked ? 'S' : 'N')
  }

  const isEditMode = !!producto

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='md'
      fullWidth
      PaperProps={{
        sx: {
          maxWidth: 900,
          borderRadius: 3
        }
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', pr: 9, fontSize: '1.70rem' }}>
        {isEditMode ? t('Modificar') || 'Editar Producto' : t('boton') || 'Crear Producto'}
      </DialogTitle>
      <IconButton
        onClick={onClose}
        sx={{ position: 'absolute', right: 12, top: 12 }}
        aria-label='Cerrar'
      >
        <i className='tabler-x' />
      </IconButton>
      <DialogContent sx={{ pt: 4, overflowX: 'hidden' }}>
        <Grid
          container
          spacing={3}
          alignItems='center'
          justifyContent='center'
          sx={{
            maxWidth: 860,
            mx: 'auto',
            width: '100%',
            overflowX: 'hidden'
          }}
        >
          <Grid item xs={12} md={5}>
            <CustomTextField
              fullWidth
              label={t('nombreProducto') || 'Nombre'}
              value={form.nombre}
              onChange={e => handleChange('nombre', e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={5}>
            <CustomTextField
              fullWidth
              type='text'
              inputMode='decimal'
              label={t('precio') || 'Precio'}
              value={form.precio === 0 ? '' : form.precio}
              onChange={e => handleChange('precio', e.target.value.replace(/[^0-9.]/g, ''))}
              InputProps={{ inputProps: { min: undefined, max: undefined, step: undefined }, style: { MozAppearance: 'textfield' } }}
            />
          </Grid>

          <Grid item xs={12} md={5}>
            <CustomTextField
              select
              fullWidth
              label={t('unidad') || 'Unidad'}
              value={form.unidad}
              onChange={e => handleChange('unidad', e.target.value)}
            >
              {unidadOptions.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>

          <Grid item xs={12} md={5}>
            <CustomTextField
              fullWidth
              label={t('codigoBarra') || 'Código de referencia'}
              value={form.codigoRefencia || ''}
              onChange={e => handleChange('codigoRefencia', e.target.value)}
            />
          </Grid>


          <Grid item xs={12} md={5}>
            <Grid container spacing={2} alignItems='center'>
              <Grid item xs={12} md={7} sx={{ display: 'flex', alignItems: 'center' }}>
                  <FormControlLabel
                  control={
                    <Switch
                      checked={normalizeSN(form.itbis) === 'S'}
                      onChange={event => handleSwitchChange('itbis', event.target.checked)}
                    />
                  }
                  label={t('tiene') || 'Calcular itbis'}
                />
              </Grid>

              <Grid item xs={12} md={5}>
                <CustomTextField
                  fullWidth
                  type='text'
                  inputMode='decimal'
                  label={t('porcentaje') || 'Porcentaje de itbis'}
                  value={form.monto_itbis === '' || form.monto_itbis === null || form.monto_itbis === undefined ? '0.00' : String(form.monto_itbis)}
                  onChange={e => handleChange('monto_itbis', e.target.value.replace(/[^0-9.]/g, ''))}
                  InputProps={{
                    startAdornment: <InputAdornment position='start'>%</InputAdornment>,
                    inputProps: { min: undefined, max: undefined, step: undefined },
                    style: { MozAppearance: 'textfield' }
                  }}
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} md={5}>
            <Grid container spacing={2} alignItems='center'>
              <Grid item xs={12} md={7} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={normalizeSN(form.dividir) === 'S'}
                      onChange={event => handleSwitchChange('dividir', event.target.checked)}
                    />
                  }
                  label={t('dividir') || 'Calcula la cantidad'}
                />
              </Grid>

              <Grid item xs={12} md={5}>
                <CustomTextField
                  fullWidth
                  type='text'
                  label={t('codigo') || 'Código'}
                  value={form.codigo || ''}
                  onChange={e => handleChange('codigo', e.target.value)}
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} md={5}>
            <Grid container spacing={2} alignItems='center'>
              <Grid item xs={12} md={7} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={normalizeSN(form.cambio_programar) === 'S'}
                      onChange={event => handleSwitchChange('cambio_programar', event.target.checked)}
                    />
                  }
                  label={t('programarCambio') || 'Programar cambio de precio'}
                />
              </Grid>

              <Grid item xs={12} md={5}>
                <CustomTextField
                  select
                  fullWidth
                  label={t('diaCambio') || 'Día de cambio de precio'}
                  value={form.cambio_dia}
                  onChange={e => handleChange('cambio_dia', e.target.value)}
                  disabled={normalizeSN(form.cambio_programar) !== 'S'}
                >
                  {diasSemanaOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} md={5}>
            <CustomTextField
              fullWidth
              type='text'
              inputMode='decimal'
              label={t('Nuevo precio') || 'Nuevo precio'}
              value={form.cambio_precio === '0' ? '' : form.cambio_precio}
              onChange={e => handleChange('cambio_precio', e.target.value.replace(/[^0-9.]/g, ''))}
              disabled={normalizeSN(form.cambio_programar) !== 'S'}
              InputProps={{ inputProps: { min: undefined, max: undefined, step: undefined }, style: { MozAppearance: 'textfield' } }}
            />
          </Grid>
        </Grid>
        {error && (
          <Grid item xs={12}>
            <div style={{ color: 'red', textAlign: 'center', marginTop: 8 }}>{t(error) || error}</div>
          </Grid>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, justifyContent: 'center', gap: 2 }}>
        <Button variant='tonal' onClick={onClose}>
          {t('cancelar') || 'Cancelar'}
        </Button>
        <Button variant='contained' onClick={handleSave}>
          {t('aceptar') || 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ProductosDialog
