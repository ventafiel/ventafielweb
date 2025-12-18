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
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'
import type { TarjetahabienteData } from './TarjetahabienteTable'

interface ModificarTarjetahabienteDialogProps {
    open: boolean
    onClose: () => void
    data: TarjetahabienteData | null
    onSave: (data: TarjetahabienteData & { imagen?: File }) => Promise<void>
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

    const [imagen, setImagen] = useState<File | null>(null)
    const [imagenPreview, setImagenPreview] = useState<string>('')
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
            setImagen(null)
            setImagenPreview('')
        }
    }, [data, open])

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]

        if (file) {
            // Validar tipo de archivo
            if (!file.type.startsWith('image/')) {
                alert('Por favor seleccione una imagen válida')

                return
            }

            // Validar tamaño (máximo 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('La imagen no debe superar los 5MB')

                return
            }

            setImagen(file)

            // Crear preview
            const reader = new FileReader()

            reader.onloadend = () => {
                setImagenPreview(reader.result as string)
            }

            reader.readAsDataURL(file)
        }
    }

    const handleRemoveImage = () => {
        setImagen(null)
        setImagenPreview('')
    }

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
                correo: form.correo || null,
                imagen: imagen || undefined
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
                    <Grid item xs={12}>
                        <Box>
                            <Typography variant='body2' sx={{ mb: 1 }}>
                                Subir imagen
                            </Typography>
                            <input
                                accept='image/*'
                                style={{ display: 'none' }}
                                id='upload-image-button'
                                type='file'
                                onChange={handleImageChange}
                            />
                            <label htmlFor='upload-image-button'>
                                <Button
                                    variant='outlined'
                                    component='span'
                                    startIcon={<i className='tabler-upload' />}
                                    fullWidth
                                >
                                    Seleccionar imagen
                                </Button>
                            </label>
                            {imagenPreview && (
                                <Box sx={{ mt: 2, position: 'relative' }}>
                                    <img
                                        src={imagenPreview}
                                        alt='Preview'
                                        style={{
                                            maxWidth: '100%',
                                            maxHeight: '200px',
                                            objectFit: 'contain',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <IconButton
                                        onClick={handleRemoveImage}
                                        sx={{
                                            position: 'absolute',
                                            top: 8,
                                            right: 8,
                                            bgcolor: 'background.paper',
                                            '&:hover': { bgcolor: 'error.light' }
                                        }}
                                        size='small'
                                    >
                                        <i className='tabler-x' />
                                    </IconButton>
                                </Box>
                            )}
                            {imagen && (
                                <Typography variant='caption' sx={{ mt: 1, display: 'block' }}>
                                    Archivo: {imagen.name} ({(imagen.size / 1024).toFixed(2)} KB)
                                </Typography>
                            )}
                        </Box>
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
