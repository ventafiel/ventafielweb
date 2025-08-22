import { useState } from 'react'
import Typography from '@mui/material/Typography'
import { Grid, TextField, MenuItem, Button } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Alert from '@mui/material/Alert'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'

interface CreateTaskFormProps {
    newTask: boolean
    onClose: () => void
}

interface TaskFormData {
    objetivo: string
    numero: string
    descripcion: string
    tiempo: string
    responsable: string
    retraso: string
    estado: string
    avance: number
    fechaInicio: Date | null
    fechaFin: Date | null
}

const responsableOptions = [
    'LUIS DAVILA',
    'MARIA GONZALEZ',
    'CARLOS RUIZ',
    'ANA MARTINEZ'
]

const perspectiveOptions = [
    'Del cliente',
    'Del proceso interno',
    'Financiera',
    'Aprendizaje y crecimiento'
]

const tipoOptions = [
    'Operacional',
    'Estratégico',
    'Táctico'
]

const CreateTaskForm = ({ newTask, onClose }: CreateTaskFormProps) => {
    // Formulario para crear nueva tarea
    const [formData, setFormData] = useState<TaskFormData>({
        objetivo: '',
        numero: '',
        descripcion: '',
        tiempo: '',
        responsable: '',
        retraso: '',
        estado: '',
        avance: 0,
        fechaInicio: null,
        fechaFin: null
    })

    const [perspective, setPerspective] = useState('Del cliente')
    const [tipo, setTipo] = useState('Operacional')
    const [porcentaje, setPorcentaje] = useState('')
    const [tiempoEstimado, setTiempoEstimado] = useState('0')
    const [minutosHoras, setMinutosHoras] = useState('Horas')
    const [fijarReportede, setFijarReportede] = useState(false)

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    const handleInputChange = (field: keyof TaskFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    const handleSave = () => {
        console.log('Saving task:', formData)
        setAlert({
            message: 'Tarea creada exitosamente',
            severity: 'success'
        })
        
        // Reset form
        setFormData({
            objetivo: '',
            numero: '',
            descripcion: '',
            tiempo: '',
            responsable: '',
            retraso: '',
            estado: '',
            avance: 0,
            fechaInicio: null,
            fechaFin: null
        })
        
        // Close after a delay
        setTimeout(() => {
            onClose()
        }, 1500)
    }

    const handleCloseForm = () => {
        setFormData({
            objetivo: '',
            numero: '',
            descripcion: '',
            tiempo: '',
            responsable: '',
            retraso: '',
            estado: '',
            avance: 0,
            fechaInicio: null,
            fechaFin: null
        })
        onClose()
    }

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)

    return (
        <>
            {alert && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 9999,
                        padding: '10px',
                        display: 'flex',
                        justifyContent: 'center',
                        pointerEvents: 'none'
                    }}
                >
                    <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
                        {alert.message}
                    </Alert>
                </div>
            )}

            <Dialog
                onClose={handleCloseForm}
                aria-labelledby='create-task-dialog-title'
                open={newTask}
                maxWidth='lg'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        maxHeight: 'calc(100% - 64px)',
                        minWidth: '800px'
                    }
                }}
            >
                <DialogTitle
                    id='create-task-dialog-title'
                    sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        backgroundColor: '#1976d2',
                        color: 'white',
                        position: 'relative'
                    }}
                >
                    <Typography variant='h5' component='span'>
                        Obj-3192 - Tareas de Negociaciones
                    </Typography>

                    <Button
                        onClick={handleCloseForm}
                        sx={{ position: 'absolute', top: '8px', right: '8px', color: 'white' }}
                    >
                        <i className='tabler-x' />
                    </Button>
                </DialogTitle>

                <DialogContent sx={{ p: 3 }}>
                    <Grid container spacing={3}>
                        {/* Primera fila */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                select
                                label="Responsable"
                                fullWidth
                                value={formData.responsable}
                                onChange={(e) => handleInputChange('responsable', e.target.value)}
                                required
                            >
                                {responsableOptions.map((option) => (
                                    <MenuItem key={option} value={option}>
                                        {option}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Descripción"
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Please input"
                                value={formData.descripcion}
                                onChange={(e) => handleInputChange('descripcion', e.target.value)}
                                required
                            />
                        </Grid>

                        {/* Segunda fila */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                select
                                label="Perspectiva"
                                fullWidth
                                value={perspective}
                                onChange={(e) => setPerspective(e.target.value)}
                            >
                                {perspectiveOptions.map((option) => (
                                    <MenuItem key={option} value={option}>
                                        {option}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Detalles"
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Please input"
                            />
                        </Grid>

                        {/* Tercera fila */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                select
                                label="Tipo"
                                fullWidth
                                value={tipo}
                                onChange={(e) => setTipo(e.target.value)}
                            >
                                {tipoOptions.map((option) => (
                                    <MenuItem key={option} value={option}>
                                        {option}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <TextField
                                        label="Tiempo Estimado"
                                        fullWidth
                                        value={tiempoEstimado}
                                        onChange={(e) => setTiempoEstimado(e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        select
                                        label="Minutos/Horas"
                                        fullWidth
                                        value={minutosHoras}
                                        onChange={(e) => setMinutosHoras(e.target.value)}
                                    >
                                        <MenuItem value="Horas">Horas</MenuItem>
                                    </TextField>
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Cuarta fila */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Porcentaje"
                                fullWidth
                                value={porcentaje}
                                onChange={(e) => setPorcentaje(e.target.value)}
                                placeholder="Porcentaje"
                            />
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <TextField
                                        label="Fijar en Reportede tareas"
                                        fullWidth
                                        value={fijarReportede ? "Fijar" : ""}
                                        placeholder="Fijar"
                                        InputProps={{
                                            readOnly: true
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={6} sx={{ display: 'flex', alignItems: 'center' }}>
                                    <input
                                        type="checkbox"
                                        checked={fijarReportede}
                                        onChange={(e) => setFijarReportede(e.target.checked)}
                                    />
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Quinta fila */}
                        <Grid item xs={12} sm={6}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DatePicker
                                    label='Fecha Inicio'
                                    value={formData.fechaInicio ? dayjs(formData.fechaInicio) : null}
                                    onChange={(date) => handleInputChange('fechaInicio', date ? date.toDate() : null)}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            variant: 'outlined'
                                        }
                                    }}
                                />
                            </LocalizationProvider>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DatePicker
                                    label='Fecha Fin'
                                    value={formData.fechaFin ? dayjs(formData.fechaFin) : null}
                                    onChange={(date) => handleInputChange('fechaFin', date ? date.toDate() : null)}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            variant: 'outlined'
                                        }
                                    }}
                                />
                            </LocalizationProvider>
                        </Grid>
                    </Grid>

                    {/* Botones */}
                    <Grid container spacing={2} sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                        <Grid item>
                            <Button onClick={handleCloseForm} variant='outlined' color='secondary'>
                                Cancelar
                            </Button>
                        </Grid>
                        <Grid item>
                            <Button onClick={handleSave} variant='contained' color='primary'>
                                Guardar
                            </Button>
                        </Grid>
                    </Grid>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default CreateTaskForm
