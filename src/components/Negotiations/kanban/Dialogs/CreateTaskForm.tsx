import { useState, useEffect } from 'react'
import Typography from '@mui/material/Typography'
import { Grid, MenuItem, Button, Box, Checkbox, FormControlLabel, IconButton, Stack } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Alert from '@mui/material/Alert'
import CloseIcon from '@mui/icons-material/Close'
import dayjs from 'dayjs'
import CustomTextField from '@/@core/components/mui/TextField'
import { addTaskGantt, getAllEmployees, GetAllEmployeesBySupervisor } from '@/libs/CRMApi/NegotiationsRequests'

interface CreateTaskFormProps {
    newTask: boolean
    onClose: () => void
    negotiationId?: string | number
    onTaskCreated: () => void
}

interface TaskFormData {
    objetivo: string
    numero: string
    descripcion: string
    tiempo: string
    responsable: string
    Details: string
    retraso: string
    estado: string
    avance: number
    fechaInicio: Date | null
    fechaFin: Date | null
}

interface Employee {
    id: number
    name: string
}

const perspectiveOptions = [
    'Financiera',
    'Del cliente',
    'procesos interno',
    'Desarrollo y Aprendizaje '
]

const tipoOptions = [
    'Operacional',
    'Estratégico',

]

const CreateTaskForm = ({ newTask, onClose, negotiationId, onTaskCreated }: CreateTaskFormProps) => {
    // Obtener userId desde localStorage
    const usuarioid = parseInt(localStorage.getItem('userId') || '0')

    // Estado para empleados
    const [employees, setEmployees] = useState<Employee[]>([])
    const [loadingEmployees, setLoadingEmployees] = useState(false)

    // Formulario para crear nueva tarea
    const [formData, setFormData] = useState<TaskFormData>({
        objetivo: '',
        numero: '',
        descripcion: '',
        Details: '',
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

    const loadEmployees = async () => {
        setLoadingEmployees(true)

        try {
            const valor = JSON.parse(localStorage.getItem('Values') || '{}')
            const supervisorID = valor.sellerId

            // sellerId === '4' es el rol "supervisor general" — debe ver a todos los empleados.
            const isSupervisorGeneral = String(supervisorID) === '4'

            const employeesData = supervisorID && !isSupervisorGeneral
                ? await GetAllEmployeesBySupervisor("TB", "ACT", supervisorID)
                : await getAllEmployees("TB", "ACT")

            setEmployees(employeesData)
        } catch (error) {
            console.error('Error loading employees:', error)

        } finally {
            setLoadingEmployees(false)
        }
    }


    useEffect(() => {
        if (newTask && employees.length === 0 && !loadingEmployees) {
            loadEmployees()
        }
    }, [newTask])

    const handleInputChange = (field: keyof TaskFormData, value: any) => {
        

        if(field =='fechaInicio' || field == 'fechaFin'){
          value.setDate(value.getDate() + 1)
        }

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


            // Mapear perspectiva a ID
            const perspectiveMapping: { [key: string]: number } = {
                'Del cliente': 2,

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
                Name: formData.descripcion,
                ResponsableId: parseInt(formData.responsable),
                PerpectiveId: perspectiveMapping[perspective] || 2,
                Typetask: null,
                InitialDate: formData.fechaInicio ? formData.fechaInicio.toISOString() : new Date().toISOString(),
                LimitDate: formData.fechaFin ? formData.fechaFin.toISOString() : new Date().toISOString(),
                ObjetiveID: 3192,
                CreatedBy: usuarioid,
                Details: formData.descripcion,
                qty: parseFloat(tiempoEstimado) || 0,
                type: "day",
                TypeStrategic: tipoMapping[tipo] || 2,
                IsFixed: fijarReportede,
                EstimatedTime: parseFloat(tiempoEstimado) || 0,
                MinuteHour: minutosHoras === 'Horas' ? 'h' : 'm',
                NegotiationId: negotiationId ? parseInt(negotiationId.toString()) : 4083,
                ProspectId: 0,
                CustomerCode: ""
            }

            const result = await addTaskGantt(taskData, usuarioid, "TB");

            


            if (result.success) {

              

              onTaskCreated();

                setAlert({
                    message: `Tarea creada exitosamente con ID: ${result.IdTask}`,
                    severity: 'success'
                })



                setFormData({
                    objetivo: '',
                    numero: '',
                    descripcion: '',
                    Details: '',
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
                    message: `Error al crear la tarea: Esta tarea ya fue creada anteriormente`,
                    severity: 'error'
                })

                setTimeout(() => {
                    onClose()
                }, 1000)
            }
        } catch (error) {
            console.error('Error saving task:', error)
            setFormData({
                objetivo: '',
                numero: '',
                descripcion: '',
                Details: '',
                tiempo: '',
                responsable: '',
                retraso: '',
                estado: '',
                avance: 0,
                fechaInicio: null,
                fechaFin: null
            })

            setTimeout(() => {
                onClose()
            }, 1000)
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
            Details: '',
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
            >
                <DialogTitle
                    id='create-task-dialog-title'
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        pb: 2
                    }}
                >
                    <Typography variant='h6' component='span'>
                        Obj-3192 - Tareas de Negociaciones
                    </Typography>
                    <IconButton
                        onClick={handleCloseForm}
                        size='small'
                        aria-label='close'
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent dividers>
                    <Grid container spacing={4}>
                        {/* Columna Izquierda - 4/12 */}
                        <Grid item xs={12} md={4}>
                            <Stack spacing={3}>
                                <CustomTextField
                                    select
                                    label="* Responsable"
                                    fullWidth
                                    value={formData.responsable}
                                    onChange={(e) => handleInputChange('responsable', e.target.value)}
                                    required
                                    disabled={loadingEmployees}
                                    size="small"
                                >
                                    {loadingEmployees ? (
                                        <MenuItem disabled>Cargando empleados...</MenuItem>
                                    ) : (
                                        employees.map((employee) => (
                                            <MenuItem key={employee.id} value={employee.id.toString()}>
                                                {employee.name}
                                            </MenuItem>
                                        ))
                                    )}
                                </CustomTextField>

                                <CustomTextField
                                    select
                                    label="* Perspectiva"
                                    fullWidth
                                    value={perspective}
                                    onChange={(e) => setPerspective(e.target.value)}
                                    size="small"
                                >
                                    {perspectiveOptions.map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>

                                <CustomTextField
                                    select
                                    label="* Tipo"
                                    fullWidth
                                    value={tipo}
                                    onChange={(e) => setTipo(e.target.value)}
                                    size="small"
                                >
                                    {tipoOptions.map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>

                                <CustomTextField
                                    select
                                    label="* Porcentaje"
                                    fullWidth
                                    value={porcentaje}
                                    onChange={(e) => setPorcentaje(e.target.value)}
                                    size="small"
                                >
                                    <MenuItem value="">Seleccionar</MenuItem>
                                    <MenuItem value="25">25%</MenuItem>
                                    <MenuItem value="50">50%</MenuItem>
                                    <MenuItem value="75">75%</MenuItem>
                                    <MenuItem value="100">100%</MenuItem>
                                </CustomTextField>

                                <CustomTextField
                                    label="* Fecha Inicio"
                                    type="date"
                                    fullWidth
                                    value={formData.fechaInicio ? dayjs(formData.fechaInicio).format('YYYY-MM-DD') : ''}
                                    onChange={(e) => {
                                        const date = e.target.value ? new Date(e.target.value) : null

                                        handleInputChange('fechaInicio', date)
                                    }}
                                    InputLabelProps={{
                                        shrink: true
                                    }}
                                    size="small"
                                />

                                <CustomTextField
                                    label="* Fecha Fin"
                                    type="date"
                                    fullWidth
                                    value={formData.fechaFin ? dayjs(formData.fechaFin).format('YYYY-MM-DD') : ''}
                                    onChange={(e) => {
                                        const date = e.target.value ? new Date(e.target.value) : null

                                        handleInputChange('fechaFin', date)
                                    }}
                                    InputLabelProps={{
                                        shrink: true
                                    }}
                                    size="small"
                                />
                            </Stack>
                        </Grid>

                        {/* Columna Derecha - 8/12 */}
                        <Grid item xs={12} md={8}>
                            <Stack spacing={3}>
                                <CustomTextField
                                    label="* Descripción"
                                    fullWidth
                                    multiline
                                    rows={3}
                                    placeholder="Please input"
                                    value={formData.descripcion}
                                    onChange={(e) => handleInputChange('descripcion', e.target.value)}
                                    required
                                    size="small"
                                />

                                <CustomTextField
                                    label="* Detalles"
                                    fullWidth
                                    multiline
                                    rows={6}
                                    placeholder="Insert text here ..."
                                    value={formData.Details}
                                    onChange={(e) => handleInputChange('Details', e.target.value)}
                                    size="small"
                                />

                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <CustomTextField
                                            select
                                            label="Tiempo Estimado"
                                            fullWidth
                                            value={tiempoEstimado}
                                            onChange={(e) => setTiempoEstimado(e.target.value)}
                                            size="small"
                                        >
                                            <MenuItem value="0">0</MenuItem>
                                            <MenuItem value="0.5">0.5</MenuItem>
                                            <MenuItem value="1">1</MenuItem>
                                            <MenuItem value="2">2</MenuItem>
                                            <MenuItem value="4">4</MenuItem>
                                            <MenuItem value="8">8</MenuItem>
                                        </CustomTextField>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <CustomTextField
                                            select
                                            label="Minutos/Horas"
                                            fullWidth
                                            value={minutosHoras}
                                            onChange={(e) => setMinutosHoras(e.target.value)}
                                            size="small"
                                        >
                                            <MenuItem value="Horas">Horas</MenuItem>
                                            <MenuItem value="Minutos">Minutos</MenuItem>
                                        </CustomTextField>
                                    </Grid>
                                </Grid>

                                <Box>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Fijar en Reportede tareas
                                    </Typography>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={fijarReportede}
                                                onChange={(e) => setFijarReportede(e.target.checked)}
                                                size="small"
                                            />
                                        }
                                        label="Fija?"
                                    />
                                </Box>
                            </Stack>
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button
                        onClick={handleCloseForm}
                        variant='outlined'
                        size="medium"
                    >
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant='contained'
                        disabled={isLoading}
                        size="medium"
                    >
                        {isLoading ? 'Guardando...' : 'Guardar'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default CreateTaskForm
