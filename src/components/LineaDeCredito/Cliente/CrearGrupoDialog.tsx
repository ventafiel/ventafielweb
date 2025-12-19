'use client'

import React, { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CircularProgress from '@mui/material/CircularProgress'
import CustomTextField from '@core/components/mui/TextField'
import { CrearGrupo } from '@/libs/CreditcLine/Cliente/Tarjeta'

interface CrearGrupoDialogProps {
    open: boolean
    onClose: () => void
    onSuccess?: () => void
}

const CrearGrupoDialog: React.FC<CrearGrupoDialogProps> = ({
    open,
    onClose,
    onSuccess
}) => {
    const [form, setForm] = useState({
        codigo: '[Automatico]',
        nombre: ''
    })

    const [errors, setErrors] = useState({
        nombre: ''
    })

    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleClose = () => {
        setForm({
            codigo: '[Automatico]',
            nombre: ''
        })
        setErrors({
            nombre: ''
        })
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
        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            const valor = JSON.parse(localStorage.getItem('Values') || '{}')

            const response = await CrearGrupo({
                nombre: form.nombre,
                clienteid: valor.clienteId
            })

            // Verificar si la respuesta contiene 'correctamente'
            const responseText = JSON.stringify(response).toLowerCase()

            const isSuccess =
                response.success ||
                response.grupoid ||
                responseText.includes('correctamente') ||
                responseText.includes('exitosamente')

            if (isSuccess) {
                console.log('Grupo creado exitosamente:', response)
                handleClose()
                onSuccess?.()
            } else {
                throw new Error(response.message || 'Error al crear grupo')
            }
        } catch (error) {
            console.error('Error al crear grupo:', error)
            alert('Error al crear grupo. Por favor, intenta de nuevo.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
            <DialogTitle>
                Grupo
                <IconButton
                    onClick={handleClose}
                    sx={{ position: 'absolute', right: 8, top: 8 }}
                >
                    <i className='tabler-x' />
                </IconButton>
            </DialogTitle>
            <DialogContent>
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

export default CrearGrupoDialog
