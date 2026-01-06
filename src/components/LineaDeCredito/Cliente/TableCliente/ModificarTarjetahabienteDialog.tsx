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
import type { TarjetahabienteData } from './TarjetahabienteTable'

interface ModificarTarjetahabienteDialogProps {
    open: boolean
    onClose: () => void
    data: TarjetahabienteData | null
    onSave: (data: TarjetahabienteData) => Promise<void>
}

const ModificarTarjetahabienteDialog: React.FC<ModificarTarjetahabienteDialogProps> = ({
    open,
    onClose,
    data,
    onSave
}) => {
    const [form, setForm] = useState({
        codigo: '',
        nombre: '',
        identificacion: '',
        correo: ''
    })

    const [errors, setErrors] = useState({
        nombre: '',
        identificacion: '',
        correo: ''
    })

    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (data && open) {
            setForm({
                codigo: data.tarjetahabienteid.toString(),
                nombre: data.nombre,
                identificacion: data.identificacion,
                correo: data.correo || ''
            })
            setErrors({
                nombre: '',
                identificacion: '',
                correo: ''
            })
        }
    }, [data, open])

    const validateForm = () => {
        const newErrors = {
            nombre: '',
            identificacion: '',
            correo: ''
        }

        let isValid = true

        if (!form.nombre.trim()) {
            newErrors.nombre = 'El nombre es requerido'
            isValid = false
        }

        if (!form.identificacion.trim()) {
            newErrors.identificacion = 'La identificación es requerida'
            isValid = false
        }

        if (form.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) {
            newErrors.correo = 'El correo electrónico no es válido'
            isValid = false
        }

        setErrors(newErrors)

        return isValid
    }

    const handleGuardar = async () => {
        if (!validateForm() || !data) return

        setIsSubmitting(true)

        try {
            await onSave({
                ...data,
                nombre: form.nombre,
                identificacion: form.identificacion,
                correo: form.correo || null
            })
            onClose()
        } catch (error) {
            console.error('Error al modificar tarjeta habiente:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>
                Tarjetahabiente
                <IconButton
                    onClick={onClose}
                    sx={{ position: 'absolute', right: 8, top: 8 }}
                >
                    <i className='tabler-x' />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={3} sx={{ mt: 1 }}>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            disabled
                            label='Código'
                            value={form.codigo}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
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
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Identificación'
                            value={form.identificacion}
                            onChange={(e) => setForm({ ...form, identificacion: e.target.value })}
                            error={!!errors.identificacion}
                            helperText={errors.identificacion}
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Correo'
                            type='email'
                            value={form.correo}
                            onChange={(e) => setForm({ ...form, correo: e.target.value })}
                            error={!!errors.correo}
                            helperText={errors.correo}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 3 }}>
                <div>
                    <Button onClick={onClose} color='secondary' sx={{ mr: 2 }}>
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleGuardar}
                        variant='contained'
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? <CircularProgress size={24} /> : 'Guardar'}
                    </Button>
                </div>
            </DialogActions>
        </Dialog>
    )
}

export default ModificarTarjetahabienteDialog
