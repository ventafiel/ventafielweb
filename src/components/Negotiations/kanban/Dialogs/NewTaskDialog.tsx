import Typography from '@mui/material/Typography'
import { Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material'
import { useState, useEffect } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import Alert from '@mui/material/Alert'
import CreateTaskForm from './CreateTaskForm'
import { getTasksDetailsObjectivesReport } from '@/libs/CRMApi/NegotiationsRequests'


type Prop = {
    open: boolean
    onClose: () => void
    negotiationId?: string | number
}

interface TaskData {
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

const NewTaskDialog = ({ open, onClose, negotiationId }: Prop) => {

    const [taskData, setTaskData] = useState<TaskData[]>([])
    const [loading, setLoading] = useState<boolean>(false)

    const [newTask, setNewTask] = useState<boolean>(false)

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )


    const loadTasksData = async () => {
        setLoading(true)

        try {
            const parameters = {
                taskCode: 'TT',
                objectiveId: '3192',
                negotiationId: negotiationId?.toString() || '4083', // Usar el negotiationId pasado como prop
                prospectId: '0',
                customerCode: '',
                currentUserId: '10',
                companySelected: 'TB'
            }

            const response = await getTasksDetailsObjectivesReport(parameters)

            console.log('API Response:', response)

            if (response && Array.isArray(response)) {
                const mappedData = response.map((item, index) => {
                    const fechaLimite = item.limiteDate ? new Date(item.limiteDate) : null
                    const hoy = new Date()
                    let retraso = ''
                    
                    // Calcular retraso si la fecha límite ha pasado y el estado no es completado
                    if (fechaLimite && fechaLimite < hoy && item.status !== 'Completada') {
                        const diferenciaDias = Math.floor((hoy.getTime() - fechaLimite.getTime()) / (1000 * 60 * 60 * 24))
                        
                        retraso = `${diferenciaDias} día${diferenciaDias !== 1 ? 's' : ''}`
                    }

                    return {
                        objetivo: item.objetivesGanttID?.toString() || '',
                        numero: item.combinedTaskId || `Task-${index + 1}`,
                        descripcion: item.shortDescription || 'Sin descripción',
                        tiempo: item.estimatedTime ? `${item.estimatedTime} ${item.minuteHour || 'h'}` : `${item.time || 0} ${item.minuteHour || 'h'}`,
                        responsable: item.responsibleName || 'Sin asignar',
                        retraso: retraso,
                        estado: item.status || 'Pendiente',
                        avance: Math.round(item.percentageProsposal || 0),
                        fechaInicio: item.initialDate ? new Date(item.initialDate) : new Date(),
                        fechaFin: item.limiteDate ? new Date(item.limiteDate) : new Date()
                    }
                })

                setTaskData(mappedData)
            } else {
                // Si no hay datos, mostrar un elemento vacío
                setTaskData([])
            }

            setAlert({
                message: 'Datos cargados exitosamente',
                severity: 'success'
            })
        } catch (error) {
            console.error('Error loading tasks data:', error)
            setAlert({
                message: 'Error al cargar los datos de las tareas',
                severity: 'error'
            })

            
            setTaskData([])
        } finally {
            setLoading(false)
        }
    }

    // Cargar datos cuando se abre el diálogo
    useEffect(() => {
        if (open && negotiationId) {
            loadTasksData()
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, negotiationId])

    const formatDate = (date: Date | null) => {
        if (!date) return '-'

        return date.toLocaleDateString('es-ES')
    }

    const getEstadoText = (estado: string) => {
        switch (estado.toLowerCase()) {
            case 'oot':
                return 'Fuera de Tiempo'
            case 'completed':
                return 'Completada'
            case 'in progress':
                return 'En Progreso'
            case 'pending':
                return 'Pendiente'
            default:
                return estado
        }
    }

    const getEstadoColor = (estado: string) => {
        switch (estado.toLowerCase()) {
            case 'oot': // Out of Time - Fuera de tiempo
                return 'error'
            case 'completada':
            case 'completed':
                return 'success'
            case 'en progreso':
            case 'in progress':
                return 'info'
            case 'pendiente':
            case 'pending':
                return 'warning'
            case 'abierta retrasada':
                return 'warning'
            default:
                return 'default'
        }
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
                onClose={onClose}
                aria-labelledby='customized-dialog-title'
                open={open}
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
                    id='customized-dialog-title'
                    sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
                ><Grid container spacing={2} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 2, pb: 2, position: 'relative' }}>
                        <Grid item>
                            <Typography variant='h4' component='span'>
                                Lista de Tareas
                            </Typography>
                        </Grid>
                        <Button 
                            onClick={() => setNewTask(true)} 
                            variant='outlined' 
                            color='primary'
                            sx={{ position: 'absolute', right: 0 }}
                        >
                            + Nueva Tarea
                        </Button>
                    </Grid>

                    <DialogCloseButton
                        onClick={onClose}
                        disableRipple
                        sx={{ position: 'absolute', top: '8px', right: '8px' }}
                    >
                        <i className='tabler-x' />
                    </DialogCloseButton>
                </DialogTitle>
                    

                <DialogContent>
                    <TableContainer component={Paper} className="mt-4">
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Objetivo</TableCell>
                                    <TableCell>Número</TableCell>
                                    <TableCell>Descripción</TableCell>
                                    <TableCell>Tiempo</TableCell>
                                    <TableCell>Responsable</TableCell>
                                    <TableCell>Retraso</TableCell>
                                    <TableCell>Estado</TableCell>
                                    <TableCell>Avance</TableCell>
                                    <TableCell>Fecha Inicio</TableCell>
                                    <TableCell>Fecha Fin</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                                            <Typography variant="body1">
                                                Cargando datos de las tareas...
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : taskData.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                                            <Typography variant="body1" color="text.secondary">
                                                No se encontraron tareas para mostrar
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    taskData.map((task, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{task.objetivo}</TableCell>
                                            <TableCell>{task.numero}</TableCell>
                                            <TableCell>{task.descripcion}</TableCell>
                                            <TableCell>{task.tiempo}</TableCell>
                                            <TableCell>{task.responsable}</TableCell>
                                            <TableCell>{task.retraso || '-'}</TableCell>
                                            <TableCell>
                                                <Chip 
                                                    label={getEstadoText(task.estado)}
                                                    color={getEstadoColor(task.estado) as any}
                                                    variant="outlined"
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell>{task.avance}%</TableCell>
                                            <TableCell>{formatDate(task.fechaInicio)}</TableCell>
                                            <TableCell>{formatDate(task.fechaFin)}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {/* Botones */}
                    <Grid container spacing={2} sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, pb: 2 }}>
                        <Grid item>
                            <Button 
                                onClick={loadTasksData} 
                                variant='outlined' 
                                color='primary'
                                disabled={loading}
                                startIcon={<i className='tabler-refresh' />}
                            >
                                Actualizar
                            </Button>
                        </Grid>
                        <Grid item>
                            <Button onClick={onClose} variant='outlined' color='secondary'>
                                Cerrar
                            </Button>
                        </Grid>
                    </Grid>
                </DialogContent>
            </Dialog>

            {/* Componente para crear nueva tarea */}
            <CreateTaskForm 
                newTask={newTask} 
                onClose={() => setNewTask(false)} 
            />
        </>
    )
}

export default NewTaskDialog;
