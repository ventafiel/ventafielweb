'use client'

import React, { useState, useEffect } from 'react'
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
import { createDoctor, getCategoriasDoctores } from '@/libs/Autorizaciones/AutorizacionesApi'

type DialogCrearDoctorProps = {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

type CategoriaType = {
  id: number
  nombre: string
}

const DialogCrearDoctor = ({ open, onClose, onSuccess }: DialogCrearDoctorProps) => {
  const [loading, setLoading] = useState(false)
  const [categorias, setCategorias] = useState<CategoriaType[]>([])

  const [formData, setFormData] = useState({
    nombre: '',
    especialidad: '',
    telefono: '',
    email: '',
    categoriaId: '',
    activo: true
  })

  useEffect(() => {
    if (open) {
      loadCategorias()
    }
  }, [open])

  const loadCategorias = async () => {
    try {
      const response = await getCategoriasDoctores()
      
      setCategorias(response || [])
    } catch (error) {
      console.error('Error al cargar categorías:', error)
    }
  }

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    })
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      // Obtener empresaId del localStorage
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      const doctorData = {
        ...formData,
        empresaId,
        categoriaId: parseInt(formData.categoriaId)
      }

      await createDoctor(doctorData)

      // Limpiar formulario
      setFormData({
        nombre: '',
        especialidad: '',
        telefono: '',
        email: '',
        categoriaId: '',
        activo: true
      })

      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error al crear doctor:', error)
      alert('Error al crear el doctor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>Crear Nuevo Doctor</DialogTitle>
      <DialogContent>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              label='Nombre Completo'
              placeholder='Dr. Juan Pérez'
              value={formData.nombre}
              onChange={handleChange('nombre')}
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              label='Especialidad'
              placeholder='Cardiología'
              value={formData.especialidad}
              onChange={handleChange('especialidad')}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              select
              label='Categoría'
              value={formData.categoriaId}
              onChange={handleChange('categoriaId')}
              required
            >
              {categorias.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.nombre}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              label='Teléfono'
              placeholder='809-555-1234'
              value={formData.telefono}
              onChange={handleChange('telefono')}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              label='Email'
              type='email'
              placeholder='doctor@hospital.com'
              value={formData.email}
              onChange={handleChange('email')}
            />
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
          disabled={loading || !formData.nombre || !formData.categoriaId}
        >
          {loading ? <CircularProgress size={20} /> : 'Crear Doctor'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearDoctor
