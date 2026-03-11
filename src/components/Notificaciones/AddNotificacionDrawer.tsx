'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import InputAdornment from '@mui/material/InputAdornment'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

type Props = {
    open: boolean
    setOpen: (open: boolean) => void
    onSuccess?: () => void
}

type NotificacionForm = {
    titulo: string
    mensaje: string
    imagen: string
    deeplink: string
    audiencia: string
    sucursal: string
    programacion: 'inmediata' | 'programada'
    fecha: Date | null
    hora: string
}

const AddNotificacionDrawer = ({ open, setOpen, onSuccess }: Props) => {
    const [formData, setFormData] = useState<NotificacionForm>({
        titulo: '',
        mensaje: '',
        imagen: '',
        deeplink: '',
        audiencia: '',
        sucursal: '',
        programacion: 'inmediata',
        fecha: null,
        hora: ''
    })

    const audienciaOptions = [
        { value: 'todos', label: 'Todos los usuarios' },
        { value: 'inactivos_30', label: 'Usuarios Inactivos (30 días)' },
        { value: 'inactivos_21', label: 'Usuarios Inactivos (21 días)' },
        { value: 'inactivos_14', label: 'Usuarios Inactivos (14 días)' },
        { value: 'nuevos', label: 'Nuevos usuarios' }
    ]

    const sucursalOptions = [
        { value: 'naco', label: 'Naco' },
        { value: 'plaza_lama', label: 'Plaza Lama' },
        { value: 'bella_vista', label: 'Bella Vista' },
        { value: 'todas', label: 'Todas las sucursales' }
    ]

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        // Aquí iría la lógica para enviar la notificación
        console.log('Datos del formulario:', formData)

        // Simular llamada a API
        // await NotificationFirebaseApps(formData)

        // Cerrar drawer y notificar éxito
        setOpen(false)

        if (onSuccess) {
            onSuccess()
        }

        // Reset form
        setFormData({
            titulo: '',
            mensaje: '',
            imagen: '',
            deeplink: '',
            audiencia: '',
            sucursal: '',
            programacion: 'inmediata',
            fecha: null,
            hora: ''
        })
    }

    const handleReset = () => {
        setOpen(false)
        setFormData({
            titulo: '',
            mensaje: '',
            imagen: '',
            deeplink: '',
            audiencia: '',
            sucursal: '',
            programacion: 'inmediata',
            fecha: null,
            hora: ''
        })
    }

    return (
        <Drawer
            open={open}
            anchor='right'
            variant='temporary'
            onClose={handleReset}
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: { xs: '100%', sm: 900 } } }}
        >
            <div className='flex items-center justify-between plb-5 pli-6'>
                <div>
                    <Typography variant='h5'>Crear Nueva Notificación</Typography>
                    <Typography variant='body2' color='text.secondary'>
                        Configura tus notificaciones
                    </Typography>
                </div>
                <IconButton onClick={handleReset}>
                    <i className='tabler-x text-textPrimary' />
                </IconButton>
            </div>
            <Divider />

            <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
                {/* Botones de acción en la parte superior */}
                <div className='flex justify-end gap-4'>
                    <Button
                        variant='tonal'
                        color='secondary'
                        onClick={handleReset}
                        size='large'
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant='contained'
                        color='error'
                        type='submit'
                        size='large'
                    >
                        Guardar
                    </Button>
                </div>

                <Grid container spacing={6}>
                    {/* Sección: Datos Generales */}
                    <Grid item xs={12} md={6}>
                        <div className='border rounded p-6'>
                            <Typography variant='h6' className='mbe-4'>
                                Datos Generales
                            </Typography>

                            <div className='flex flex-col gap-4'>
                                <CustomTextField
                                    label='Titulo'
                                    fullWidth
                                    placeholder='Titulo'
                                    value={formData.titulo}
                                    onChange={e => setFormData({ ...formData, titulo: e.target.value })}
                                    required
                                />

                                <CustomTextField
                                    label='Mensaje (Body)'
                                    fullWidth
                                    multiline
                                    rows={4}
                                    placeholder='Descripción'
                                    value={formData.mensaje}
                                    onChange={e => setFormData({ ...formData, mensaje: e.target.value })}
                                    required
                                />

                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <CustomTextField
                                            label='Imagen (Opcional)'
                                            fullWidth
                                            placeholder='https://...'
                                            value={formData.imagen}
                                            onChange={e => setFormData({ ...formData, imagen: e.target.value })}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position='start'>
                                                        <i className='tabler-photo' />
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <CustomTextField
                                            label='Deeplink / Acción'
                                            fullWidth
                                            placeholder='app://products/123'
                                            value={formData.deeplink}
                                            onChange={e => setFormData({ ...formData, deeplink: e.target.value })}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position='start'>
                                                        <i className='tabler-link' />
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </div>
                        </div>
                    </Grid>

                    {/* Sección: Segmentación y Envío */}
                    <Grid item xs={12} md={6}>
                        <div className='border rounded p-6'>
                            <Typography variant='h6' className='mbe-4'>
                                Segmentación y Envío
                            </Typography>

                            <div className='flex flex-col gap-4'>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <CustomTextField
                                            select
                                            label='Audiencia'
                                            fullWidth
                                            value={formData.audiencia}
                                            onChange={e => setFormData({ ...formData, audiencia: e.target.value })}
                                            required
                                        >
                                            {audienciaOptions.map(option => (
                                                <MenuItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <CustomTextField
                                            select
                                            label='Sucursal'
                                            fullWidth
                                            value={formData.sucursal}
                                            onChange={e => setFormData({ ...formData, sucursal: e.target.value })}
                                            required
                                        >
                                            {sucursalOptions.map(option => (
                                                <MenuItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>
                                </Grid>

                                <div className='mbs-2'>
                                    <Typography variant='body2' color='text.primary' className='mbe-2'>
                                        Programacion
                                    </Typography>
                                    <FormControl>
                                        <RadioGroup
                                            value={formData.programacion}
                                            onChange={e => setFormData({ ...formData, programacion: e.target.value as 'inmediata' | 'programada' })}
                                        >
                                            <FormControlLabel
                                                value='inmediata'
                                                control={<Radio />}
                                                label='Enviar inmediatamente'
                                            />
                                            <FormControlLabel
                                                value='programada'
                                                control={<Radio />}
                                                label='Programar para después'
                                            />
                                        </RadioGroup>
                                    </FormControl>
                                </div>

                                {formData.programacion === 'programada' && (
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={6}>
                                            <Typography variant='body2' color='text.primary' className='mbe-2'>
                                                Desde
                                            </Typography>
                                            <AppReactDatepicker
                                                selected={formData.fecha}
                                                onChange={(date: Date | null) => setFormData({ ...formData, fecha: date })}
                                                placeholderText='17/06/2024'
                                                dateFormat='dd/MM/yyyy'
                                                customInput={
                                                    <CustomTextField
                                                        fullWidth
                                                        InputProps={{
                                                            startAdornment: (
                                                                <InputAdornment position='start'>
                                                                    <i className='tabler-calendar' />
                                                                </InputAdornment>
                                                            )
                                                        }}
                                                    />
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <CustomTextField
                                                label='Hora'
                                                type='time'
                                                fullWidth
                                                value={formData.hora}
                                                onChange={e => setFormData({ ...formData, hora: e.target.value })}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position='start'>
                                                            <i className='tabler-clock' />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                InputLabelProps={{
                                                    shrink: true
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                )}
                            </div>
                        </div>
                    </Grid>
                </Grid>
            </form>
        </Drawer>
    )
}

export default AddNotificacionDrawer
