'use client'

import { useState, useEffect } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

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
  monto_itbis: '0',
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

const normalizeSN = (value: any): string => {
  const v = String(value ?? '').trim().toLowerCase()

  if (['s', 'si', 'yes', '1', 'true'].includes(v)) return 'S'
  if (['n', 'no', '0', 'false'].includes(v)) return 'N'

  return 'N'
}

const ProductosDialog = ({ open, onClose, onSave, producto, rnc }: Props) => {
  const [form, setForm] = useState<ProductsTypes>(defaultProducto)

  useEffect(() => {
    if (producto) {
      setForm({
        ...producto,
        itbis: normalizeSN(producto.itbis),
        dividir: normalizeSN(producto.dividir),
        cambio_programar: normalizeSN(producto.cambio_programar)
      })
    } else {
      setForm({ ...defaultProducto, rnc: rnc || '' })
    }
  }, [producto, rnc, open])

  const handleChange = (field: keyof ProductsTypes, value: any) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = () => {
    onSave(form)
  }

  const isEditMode = !!producto

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{isEditMode ? 'Editar Producto' : 'Crear Producto'}</DialogTitle>
      <DialogContent sx={{ pt: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            {/* <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 500 }}>
              Producto
            </Typography> */}
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              fullWidth
              label='Código'
              value={form.codigo}
              onChange={e => handleChange('codigo', e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              fullWidth
              type='number'
              label='Precio'
              value={form.precio}
              onChange={e => handleChange('precio', parseFloat(e.target.value) || 0)}
            />
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Nombre'
              value={form.nombre}
              onChange={e => handleChange('nombre', e.target.value)}
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 500, mt: 2 }}>
              Unidad de medida
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              select
              fullWidth
              label='Unidad'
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

          <Grid item xs={12} md={3}>
            <CustomTextField
              select
              fullWidth
              label='Calcula ibis'
              value={form.itbis}
              onChange={e => handleChange('itbis', e.target.value)}
            >
              <MenuItem value='S'>Si</MenuItem>
              <MenuItem value='N'>No</MenuItem>
            </CustomTextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <CustomTextField
              fullWidth
              type='number'
              label='%Ibis'
              value={form.monto_itbis}
              onChange={e => handleChange('monto_itbis', e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              select
              fullWidth
              label='Calcula la cantidad'
              value={form.dividir}
              onChange={e => handleChange('dividir', e.target.value)}
            >
              <MenuItem value='S'>Si</MenuItem>
              <MenuItem value='N'>No</MenuItem>
            </CustomTextField>
          </Grid>

          <Grid item xs={12}>
            <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 500, mt: 2 }}>
              Cambio de precio
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              select
              fullWidth
              label='Programar cambio precio'
              value={form.cambio_programar}
              onChange={e => handleChange('cambio_programar', e.target.value)}
            >
              <MenuItem value='S'>Si</MenuItem>
              <MenuItem value='N'>No</MenuItem>
            </CustomTextField>
          </Grid>

          {form.cambio_programar === 'S' && (
            <>
              <Grid item xs={12} md={6}>
                <CustomTextField
                  fullWidth
                  label='Día para cambio precio'
                  type='date'
                  InputLabelProps={{ shrink: true }}
                  value={form.cambio_dia}
                  onChange={e => handleChange('cambio_dia', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <CustomTextField
                  fullWidth
                  type='number'
                  label='Nuevo precio'
                  value={form.cambio_precio}
                  onChange={e => handleChange('cambio_precio', e.target.value)}
                />
              </Grid>
            </>
          )}

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Código Referencia'
              value={form.codigoRefencia || ''}
              onChange={e => handleChange('codigoRefencia', e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button variant='outlined' onClick={onClose}>
          Salir
        </Button>
        <Button variant='contained' onClick={handleSave}>
          Grabar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ProductosDialog
