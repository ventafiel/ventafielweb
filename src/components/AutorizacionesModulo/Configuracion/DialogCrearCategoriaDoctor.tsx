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
import { createCategoriaDoctor, updateCategoriaDoctor } from '@/libs/Autorizaciones/AutorizacionesApi'
import type { CategoriaDoctorType } from './TableCategoriaDoctores'

type DialogCrearCategoriaDoctorProps = {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  editData?: CategoriaDoctorType | null
}

const DialogCrearCategoriaDoctor = ({ open, onClose, onSuccess, editData }: DialogCrearCategoriaDoctorProps) => {
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    activo: 'ACT' // Usar 'ACT' o 'INA' directamente
  })

  // Cargar datos cuando se abre el diálogo en modo edición
  useEffect(() => {
    if (open && editData) {
      // Obtener el valor de activoString o convertir desde activo
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const editDataAny = editData as any
      const activoValue = editDataAny.activoString || (editData.activo === true ? 'ACT' : 'INA')

      setFormData({
        nombre: editData.nombre || '',
        descripcion: editData.descripcion || '',
        activo: activoValue
      })
    } else if (open && !editData) {
      // Limpiar formulario cuando se abre para crear
      setFormData({
        nombre: '',
        descripcion: '',
        activo: 'ACT'
      })
    }
  }, [open, editData])

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    })
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      let result

      if (editData && editData.id) {
        // Modo edición
        result = await updateCategoriaDoctor(editData.id, formData)

        if (!result) {
          throw new Error('Error al actualizar la categoría')
        }
      } else {
        // Modo creación
        result = await createCategoriaDoctor(formData)

        if (!result) {
          throw new Error('Error al crear la categoría')
        }
      }

      // Limpiar formulario
      setFormData({
        nombre: '',
        descripcion: '',
        activo: 'ACT'
      })

      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error al guardar categoría:', error)
      alert(editData ? 'Error al actualizar la categoría' : 'Error al crear la categoría')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{editData ? 'Editar Categoría de Doctor' : 'Crear Nueva Categoría de Doctor'}</DialogTitle>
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

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              select
              label='Estado'
              value={formData.activo}
              onChange={handleChange('activo')}
            >
              <MenuItem value="ACT">Activo</MenuItem>
              <MenuItem value="INA">Inactivo</MenuItem>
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
          {loading ? <CircularProgress size={20} /> : editData ? 'Actualizar Categoría' : 'Crear Categoría'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearCategoriaDoctor
