'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  CircularProgress,
  MenuItem
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { createCategoriaDoctor } from '@/libs/Autorizaciones/AutorizacionesApi'

type DialogCrearCategoriaDoctorProps = {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const DialogCrearCategoriaDoctor = ({ open, onClose, onSuccess }: DialogCrearCategoriaDoctorProps) => {
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    color: '#4CAF50',
    activo: true
  })

  const coloresDisponibles = [
    { value: '#4CAF50', label: 'Verde' },
    { value: '#2196F3', label: 'Azul' },
    { value: '#FF9800', label: 'Naranja' },
    { value: '#F44336', label: 'Rojo' },
    { value: '#9C27B0', label: 'Morado' },
    { value: '#00BCD4', label: 'Cian' },
    { value: '#FFEB3B', label: 'Amarillo' },
    { value: '#607D8B', label: 'Gris' }
  ]

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    })
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      await createCategoriaDoctor(formData)

      // Limpiar formulario
      setFormData({
        nombre: '',
        descripcion: '',
        color: '#4CAF50',
        activo: true
      })

      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error al crear categoría:', error)
      alert('Error al crear la categoría')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Crear Nueva Categoría de Doctor</DialogTitle>
      <DialogContent>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Nombre'
              placeholder='Medicina General'
              value={formData.nombre}
              onChange={handleChange('nombre')}
              required
            />
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Descripción'
              placeholder='Descripción de la categoría'
              value={formData.descripcion}
              onChange={handleChange('descripcion')}
              multiline
              rows={3}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              select
              label='Color'
              value={formData.color}
              onChange={handleChange('color')}
            >
              {coloresDisponibles.map((color) => (
                <MenuItem key={color.value} value={color.value}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        backgroundColor: color.value,
                        borderRadius: 4,
                        border: '1px solid #ddd'
                      }}
                    />
                    {color.label}
                  </div>
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              select
              label='Estado'
              value={formData.activo}
              onChange={handleChange('activo')}
            >
              <MenuItem value={true as any}>Activo</MenuItem>
              <MenuItem value={false as any}>Inactivo</MenuItem>
            </CustomTextField>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant='contained'
          disabled={loading || !formData.nombre}
        >
          {loading ? <CircularProgress size={20} /> : 'Crear Categoría'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearCategoriaDoctor
