'use client'

import React, { useState, useEffect } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CircularProgress from '@mui/material/CircularProgress'
import CustomTextField from '@core/components/mui/TextField'
import { ModificarGrupo } from '@/libs/CreditcLine/Cliente/Tarjeta'
import Alert from '@mui/material/Alert'

interface ModificarGrupoDialogProps {
  open: boolean
  onClose: () => void
  data: { grupoid: number; nombre: string } | null
  onSuccess?: () => void
}

const ModificarGrupoDialog: React.FC<ModificarGrupoDialogProps> = ({
  open,
  onClose,
  data,
  onSuccess
}) => {
  const [form, setForm] = useState({
    codigo: '',
    nombre: ''
  })

  const [errors, setErrors] = useState({
    nombre: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (data && open) {
      setForm({
        codigo: data.grupoid.toString(),
        nombre: data.nombre
      })
      setErrors({ nombre: '' })
      setAlert(null)
    }
  }, [data, open])

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null)
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [alert])

  const handleClose = () => {
    setForm({
      codigo: '',
      nombre: ''
    })
    setErrors({ nombre: '' })
    setAlert(null)
    onClose()
  }

  const validateForm = () => {
    const newErrors = {
      nombre: ''
    }

    let isValid = true

    if (!form.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido'
      isValid = false
    }

    setErrors(newErrors)

    return isValid
  }

  const handleGuardar = async () => {
    if (!validateForm() || !data) return

    setIsSubmitting(true)

    try {
      const valor = JSON.parse(localStorage.getItem('Values') || '{}')

      const response = await ModificarGrupo({
        nombre: form.nombre,
        clienteid: valor.clienteId,
        areaid: data.grupoid
      })

      // Verificar si la respuesta contiene 'correctamente'
      const responseText = JSON.stringify(response).toLowerCase()

      const isSuccess =
        response.success ||
        responseText.includes('correctamente') ||
        responseText.includes('exitosamente') ||
        responseText.includes('modificado')

      if (isSuccess) {
        console.log('Grupo modificado exitosamente:', response)
        setAlert({
          message: 'Grupo modificado exitosamente',
          severity: 'success'
        })

        // Esperar un momento para que el usuario vea el mensaje
        setTimeout(() => {
          handleClose()
          onSuccess?.()
        }, 1500)
      } else {
        throw new Error(response.message || 'Error al modificar grupo')
      }
    } catch (error) {
      console.error('Error al modificar grupo:', error)
      setAlert({
        message: 'Error al modificar grupo. Por favor, intenta de nuevo.',
        severity: 'error'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>
        Modificar Grupo
        <IconButton
          onClick={handleClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {alert && (
          <Alert severity={alert.severity} sx={{ mb: 2 }}>
            {alert.message}
          </Alert>
        )}
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              disabled
              label='Código'
              value={form.codigo}
            />
          </Grid>
          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Nombre'
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              error={!!errors.nombre}
              helperText={errors.nombre}
              required
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          onClick={handleGuardar}
          variant='contained'
          color='primary'
          disabled={isSubmitting}
          fullWidth
          sx={{ mr: 1 }}
        >
          {isSubmitting ? <CircularProgress size={24} /> : 'Grabar'}
        </Button>
        <Button
          onClick={handleClose}
          variant='outlined'
          color='secondary'
          fullWidth
        >
          Salir
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ModificarGrupoDialog
