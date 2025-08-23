import { useState } from 'react'
import Typography from '@mui/material/Typography'
import { Grid, MenuItem, Button, Box, Paper, Divider, Checkbox, FormControlLabel, IconButton } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Alert from '@mui/material/Alert'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'
import CustomTextField from '@/@core/components/mui/TextField'
import { addTaskGantt } from '@/libs/CRMApi/NegotiationsRequests'

interface CreateTaskFormProps {
    newTask: boolean
    onClose: () => void
    negotiationId?: string | number
    onTaskCreated?: () => void // Callback para recargar datos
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

const CreateTaskForm = ({ newTask, onClose, negotiationId, onTaskCreated }: CreateTaskFormProps) => {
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
    const [isLoading, setIsLoading] = useState(false)

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    const handleInputChange = (field: keyof TaskFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    const handleSave = async () => {
        // Validar campos requeridos
        if (!formData.responsable || !formData.descripcion) {
            setAlert({
                message: 'Por favor complete los campos requeridos (Responsable y Descripción)',
                severity: 'error'
            })

            return
        }

        setIsLoading(true)

        try {
            // Mapear responsable a ID (simplificado - en producción vendría de una API)
            const responsableMapping: { [key: string]: number } = {
                'LUIS DAVILA': 1335,
                'MARIA GONZALEZ': 1336,
                'CARLOS RUIZ': 1337,
                'ANA MARTINEZ': 1338
            }

            // Mapear perspectiva a ID
            const perspectiveMapping: { [key: string]: number } = {
                'Del cliente': 1,
                'Del proceso interno': 2,
                'Financiera': 3,
                'Aprendizaje y crecimiento': 4
            }

            // Mapear tipo estratégico
            const tipoMapping: { [key: string]: number } = {
                'Operacional': 1,
                'Estratégico': 2,
                'Táctico': 3
            }

            const taskData = {
                CompanySelected: "TB",
                Description: formData.descripcion,
                Name: formData.descripcion, // Usar descripción como nombre también
                ResponsableId: responsableMapping[formData.responsable] || 1335,
                PerpectiveId: perspectiveMapping[perspective] || 2,
                Typetask: null,
                InitialDate: formData.fechaInicio ? formData.fechaInicio.toISOString() : new Date().toISOString(),
                LimitDate: formData.fechaFin ? formData.fechaFin.toISOString() : new Date().toISOString(),
                ObjetiveID: 3192, // Hardcoded como en el ejemplo
                CreatedBy: 1335, // Usuario actual
                Details: "Creado desde el formulario del kanban",
                qty: parseFloat(tiempoEstimado) || 0,
                type: "day",
                TypeStrategic: tipoMapping[tipo] || 1,
                IsFixed: fijarReportede,
                EstimatedTime: parseFloat(tiempoEstimado) || 0,
                MinuteHour: minutosHoras === 'Horas' ? 'h' : 'm',
                NegotiationId: negotiationId ? parseInt(negotiationId.toString()) : 4083,
                ProspectId: 0,
                CustomerCode: ""
            }

            console.log('Sending task data:', taskData)

            const result = await addTaskGantt(taskData, 1335, "TB")

            console.log('Task creation result:', result)

            if (result.Success) {
                setAlert({
                    message: `Tarea creada exitosamente con ID: ${result.IdTask}`,
                    severity: 'success'
                })
                
                // Llamar callback para recargar datos
                if (onTaskCreated) {
                    onTaskCreated()
                }
                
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
                setPerspective('Del cliente')
                setTipo('Operacional')
                setPorcentaje('')
                setTiempoEstimado('0')
                setMinutosHoras('Horas')
                setFijarReportede(false)
                
                // Close after a delay
                setTimeout(() => {
                    onClose()
                }, 2000)
            } else {
                setAlert({
                    message: `Error al crear la tarea: ${result.Message || 'Error desconocido'}`,
                    severity: 'error'
                })
            }
        } catch (error) {
            console.error('Error creating task:', error)
            setAlert({
                message: 'Error al crear la tarea. Por favor intente nuevamente.',
                severity: 'error'
            })
        } finally {
            setIsLoading(false)
        }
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
                        borderRadius: 3,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                        overflow: 'visible',
                        maxHeight: 'calc(100vh - 32px)',
                        minWidth: '900px',
                        maxWidth: '1000px'
                    }
                }}
            >
                <DialogTitle
                    id='create-task-dialog-title'
                    sx={{ 
                        background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                        color: 'white',
                        position: 'relative',
                        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)',
                        m: 0,
                        p: 3
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <i className='tabler-target' style={{ marginRight: '12px', fontSize: '24px' }} />
                        <Typography variant='h5' component='span' sx={{ fontWeight: 600 }}>
                            Obj-3192 - Tareas de Negociaciones
                        </Typography>
                    </Box>

                    <IconButton
                        onClick={handleCloseForm}
                        sx={{ 
                            position: 'absolute', 
                            top: '12px', 
                            right: '12px', 
                            color: 'white',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 255, 255, 0.1)'
                            }
                        }}
                    >
                        <i className='tabler-x' />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: 0 }}>
                    <Box sx={{ p: 4 }}>
                        {/* Información del Responsable */}
                        <Paper 
                            elevation={3} 
                            sx={{ 
                                p: 3, 
                                mb: 3, 
                                borderRadius: 2,
                                border: '1px solid rgba(25, 118, 210, 0.1)',
                                backgroundColor: '#fafafa'
                            }}
                        >
                            <Typography variant="h6" sx={{ mb: 2, color: '#1976d2', fontWeight: 600 }}>
                                <i className='tabler-user-circle' style={{ marginRight: '8px' }} />
                                Información del Responsable
                            </Typography>
                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={6}>
                                    <CustomTextField
                                        select
                                        label="* Responsable"
                                        fullWidth
                                        value={formData.responsable}
                                        onChange={(e) => handleInputChange('responsable', e.target.value)}
                                        required
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: 'white'
                                            }
                                        }}
                                    >
                                        {responsableOptions.map((option) => (
                                            <MenuItem key={option} value={option}>
                                                {option}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <CustomTextField
                                        label="* Descripción"
                                        fullWidth
                                        multiline
                                        rows={3}
                                        placeholder="Ingrese una descripción detallada"
                                        value={formData.descripcion}
                                        onChange={(e) => handleInputChange('descripcion', e.target.value)}
                                        required
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: 'white'
                                            }
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Paper>

                        {/* Configuración de la Tarea */}
                        <Paper 
                            elevation={3} 
                            sx={{ 
                                p: 3, 
                                mb: 3, 
                                borderRadius: 2,
                                border: '1px solid rgba(25, 118, 210, 0.1)',
                                backgroundColor: '#fafafa'
                            }}
                        >
                            <Typography variant="h6" sx={{ mb: 2, color: '#1976d2', fontWeight: 600 }}>
                                <i className='tabler-settings' style={{ marginRight: '8px' }} />
                                Configuración de la Tarea
                            </Typography>
                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={6}>
                                    <CustomTextField
                                        select
                                        label="Perspectiva"
                                        fullWidth
                                        value={perspective}
                                        onChange={(e) => setPerspective(e.target.value)}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: 'white'
                                            }
                                        }}
                                    >
                                        {perspectiveOptions.map((option) => (
                                            <MenuItem key={option} value={option}>
                                                {option}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <CustomTextField
                                        label="Detalles"
                                        fullWidth
                                        multiline
                                        rows={3}
                                        placeholder="Detalles adicionales"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: 'white'
                                            }
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <CustomTextField
                                        select
                                        label="Tipo"
                                        fullWidth
                                        value={tipo}
                                        onChange={(e) => setTipo(e.target.value)}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: 'white'
                                            }
                                        }}
                                    >
                                        {tipoOptions.map((option) => (
                                            <MenuItem key={option} value={option}>
                                                {option}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Grid container spacing={2}>
                                        <Grid item xs={7}>
                                            <CustomTextField
                                                label="Tiempo Estimado"
                                                fullWidth
                                                value={tiempoEstimado}
                                                onChange={(e) => setTiempoEstimado(e.target.value)}
                                                type="number"
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: 'white'
                                                    }
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={5}>
                                            <CustomTextField
                                                select
                                                label="Unidad"
                                                fullWidth
                                                value={minutosHoras}
                                                onChange={(e) => setMinutosHoras(e.target.value)}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: 'white'
                                                    }
                                                }}
                                            >
                                                <MenuItem value="Horas">Horas</MenuItem>
                                                <MenuItem value="Minutos">Minutos</MenuItem>
                                            </CustomTextField>
                                        </Grid>
                                    </Grid>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <CustomTextField
                                        label="Porcentaje"
                                        fullWidth
                                        value={porcentaje}
                                        onChange={(e) => setPorcentaje(e.target.value)}
                                        placeholder="0-100"
                                        type="number"
                                        InputProps={{
                                            endAdornment: '%'
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: 'white'
                                            }
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={fijarReportede}
                                                    onChange={(e) => setFijarReportede(e.target.checked)}
                                                    color="primary"
                                                />
                                            }
                                            label="Fijar en Reporte de tareas"
                                            sx={{ 
                                                backgroundColor: 'white',
                                                borderRadius: 1,
                                                border: '1px solid #e0e0e0',
                                                px: 2,
                                                py: 1,
                                                m: 0,
                                                width: '100%'
                                            }}
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </Paper>

                        {/* Fechas */}
                        <Paper 
                            elevation={3} 
                            sx={{ 
                                p: 3, 
                                mb: 3, 
                                borderRadius: 2,
                                border: '1px solid rgba(25, 118, 210, 0.1)',
                                backgroundColor: '#fafafa'
                            }}
                        >
                            <Typography variant="h6" sx={{ mb: 2, color: '#1976d2', fontWeight: 600 }}>
                                <i className='tabler-calendar' style={{ marginRight: '8px' }} />
                                Fechas de la Tarea
                            </Typography>
                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={6}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DatePicker
                                            label='Fecha de Inicio'
                                            value={formData.fechaInicio ? dayjs(formData.fechaInicio) : null}
                                            onChange={(date) => handleInputChange('fechaInicio', date ? date.toDate() : null)}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    variant: 'outlined',
                                                    sx: {
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'white'
                                                        }
                                                    }
                                                }
                                            }}
                                        />
                                    </LocalizationProvider>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DatePicker
                                            label='Fecha de Fin'
                                            value={formData.fechaFin ? dayjs(formData.fechaFin) : null}
                                            onChange={(date) => handleInputChange('fechaFin', date ? date.toDate() : null)}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    variant: 'outlined',
                                                    sx: {
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'white'
                                                        }
                                                    }
                                                }
                                            }}
                                        />
                                    </LocalizationProvider>
                                </Grid>
                            </Grid>
                        </Paper>

                        <Divider sx={{ my: 3 }} />

                        {/* Botones */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 3 }}>
                            <Button 
                                onClick={handleCloseForm} 
                                variant='outlined' 
                                size="large"
                                startIcon={<i className='tabler-x' />}
                                sx={{ 
                                    minWidth: 120,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontSize: '16px'
                                }}
                            >
                                Cancelar
                            </Button>
                            <Button 
                                onClick={handleSave} 
                                variant='contained' 
                                size="large"
                                disabled={isLoading}
                                startIcon={isLoading ? <i className='tabler-loader-2' /> : <i className='tabler-check' />}
                                sx={{ 
                                    minWidth: 120,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontSize: '16px',
                                    background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)',
                                    },
                                    '&:disabled': {
                                        background: '#ccc',
                                    }
                                }}
                            >
                                {isLoading ? 'Guardando...' : 'Guardar'}
                            </Button>
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default CreateTaskForm
