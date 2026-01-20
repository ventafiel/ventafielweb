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
  IconButton,
  Typography
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { createAseguradora, updateAseguradora } from '@/libs/Autorizaciones/AutorizacionesApi'

type DialogCrearAseguradoraProps = {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  editData?: {
    aseguradoraID?: number
    nombreComercial?: string
    razonSocial?: string
    rnc?: string
    correoElectronicoSoporte?: string
    sitioWebPortal?: string
    telefonoGeneral?: string
    telefonoAutorizaciones?: string
    empresaID?: number
    estatus?: string
  } | null
}

const DialogCrearAseguradora = ({ open, onClose, onSuccess, editData }: DialogCrearAseguradoraProps) => {
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    nombreComercial: '',
    razonSocial: '',
    rnc: '',
    correoElectronicoSoporte: '',
    sitioWebPortal: '',
    telefonoGeneral: '',
    telefonoAutorizaciones: '',
    estatus: 'ACT'
  })

  useEffect(() => {
    if (open) {
      if (editData) {
        // Cargar datos para edición
        setFormData({
          nombreComercial: editData.nombreComercial || '',
          razonSocial: editData.razonSocial || '',
          rnc: editData.rnc || '',
          correoElectronicoSoporte: editData.correoElectronicoSoporte || '',
          sitioWebPortal: editData.sitioWebPortal || '',
          telefonoGeneral: editData.telefonoGeneral || '',
          telefonoAutorizaciones: editData.telefonoAutorizaciones || '',
          estatus: editData.estatus || 'ACT'
        })
      } else {
        // Limpiar formulario para creación
        setFormData({
          nombreComercial: '',
          razonSocial: '',
          rnc: '',
          correoElectronicoSoporte: '',
          sitioWebPortal: '',
          telefonoGeneral: '',
          telefonoAutorizaciones: '',
          estatus: 'ACT'
        })
      }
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
      // Obtener empresaId del localStorage
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      if (!empresaId) {
        alert('Error: No se encontró el ID de la empresa')
        setLoading(false)

        return
      }

      const aseguradoraData = {
        nombreComercial: formData.nombreComercial,
        razonSocial: formData.razonSocial,
        rnc: formData.rnc,
        correoElectronicoSoporte: formData.correoElectronicoSoporte,
        sitioWebPortal: formData.sitioWebPortal,
        telefonoGeneral: formData.telefonoGeneral,
        telefonoAutorizaciones: formData.telefonoAutorizaciones,
        empresaID: empresaId,
        estatus: editData && editData.aseguradoraID ? editData.estatus || 'ACT' : 'ACT' // En crear siempre ACT, en editar mantiene el estado existente
      }

      if (editData && editData.aseguradoraID) {
        // Modo edición
        const result = await updateAseguradora(editData.aseguradoraID, aseguradoraData)

        if (!result) {
          alert('Error al actualizar la aseguradora')
          setLoading(false)

          return
        }
      } else {
        // Modo creación
        const result = await createAseguradora(aseguradoraData)

        if (!result) {
          alert('Error al crear la aseguradora')
          setLoading(false)

          return
        }
      }

      // Limpiar formulario
      setFormData({
        nombreComercial: '',
        razonSocial: '',
        rnc: '',
        correoElectronicoSoporte: '',
        sitioWebPortal: '',
        telefonoGeneral: '',
        telefonoAutorizaciones: '',
        estatus: 'ACT'
      })

      onSuccess()
      onClose()
    } catch (error) {
      alert(editData ? 'Error al actualizar la aseguradora' : 'Error al crear la aseguradora')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant='h5'>{editData ? 'Editar Aseguradora' : 'Crear Aseguradora'}</Typography>
        <IconButton onClick={onClose} size="small">
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          {/* Primera fila: Tres campos */}
          <Grid item xs={12} sm={4}>
            <CustomTextField
              fullWidth
              label='Nombre Comercial'
              placeholder='Mesa Familiar'
              value={formData.nombreComercial}
              onChange={handleChange('nombreComercial')}
              required
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <CustomTextField
              fullWidth
              label='Razón Social'
              placeholder='Razón Social'
              value={formData.razonSocial}
              onChange={handleChange('razonSocial')}
              required
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <CustomTextField
              fullWidth
              label='RNC'
              placeholder='RNC'
              value={formData.rnc}
              onChange={handleChange('rnc')}
            />
          </Grid>

          {/* Segunda fila: Correo y Teléfonos (3 campos) */}
          <Grid item xs={12} sm={4}>
            <CustomTextField
              fullWidth
              label='Correo Electrónico (Soporte)'
              type='email'
              placeholder='VIP'
              value={formData.correoElectronicoSoporte}
              onChange={handleChange('correoElectronicoSoporte')}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <CustomTextField
              fullWidth
              label='Teléfono (General)'
              placeholder='Teléfono General'
              value={formData.telefonoGeneral}
              onChange={handleChange('telefonoGeneral')}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <CustomTextField
              fullWidth
              label='Teléfono (Autorizaciones)'
              placeholder='Teléfono Autorizaciones'
              value={formData.telefonoAutorizaciones}
              onChange={handleChange('telefonoAutorizaciones')}
            />
          </Grid>

          {/* Última fila: Solo Sitio Web */}
          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Sitio Web / Portal'
              placeholder='VIP'
              value={formData.sitioWebPortal}
              onChange={handleChange('sitioWebPortal')}
            />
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
          disabled={loading || !formData.nombreComercial || !formData.razonSocial}
        >
          {loading ? <CircularProgress size={20} /> : 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearAseguradora

