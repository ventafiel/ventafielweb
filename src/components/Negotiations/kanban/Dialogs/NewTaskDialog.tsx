import Typography from '@mui/material/Typography'
import { Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material'
import { useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import Alert from '@mui/material/Alert'
import CreateTaskForm from './CreateTaskForm'


type Prop = {
    open: boolean
    onClose: () => void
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

const NewTaskDialog = ({ open, onClose }: Prop) => {
    // Datos de muestra para la tabla
    const [taskData] = useState<TaskData[]>([
        {
            objetivo: '3192',
            numero: 'Task-87960',
            descripcion: 'Tarea de prueba',
            tiempo: 'null h',
            responsable: 'LUIS DAVILA',
            retraso: '',
            estado: 'Abierta retrasada',
            avance: 0,
            fechaInicio: new Date('2025-08-22'),
            fechaFin: new Date('2025-08-22')
        }
    ])

    const [newTask, setNewTask] = useState<boolean>(false)

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    const formatDate = (date: Date | null) => {
        if (!date) return '-'

        return date.toLocaleDateString('es-ES')
    }

    const getEstadoColor = (estado: string) => {
        switch (estado.toLowerCase()) {
            case 'abierta retrasada':
                return 'warning'
            case 'completada':
                return 'success'
            case 'en progreso':
                return 'info'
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
                                {taskData.map((task, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{task.objetivo}</TableCell>
                                        <TableCell>{task.numero}</TableCell>
                                        <TableCell>{task.descripcion}</TableCell>
                                        <TableCell>{task.tiempo}</TableCell>
                                        <TableCell>{task.responsable}</TableCell>
                                        <TableCell>{task.retraso || '-'}</TableCell>
                                        <TableCell>
                                            <Chip 
                                                label={task.estado}
                                                color={getEstadoColor(task.estado) as any}
                                                variant="outlined"
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>{task.avance}%</TableCell>
                                        <TableCell>{formatDate(task.fechaInicio)}</TableCell>
                                        <TableCell>{formatDate(task.fechaFin)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {/* Botón de cierre */}
                    <Grid container spacing={2} sx={{ display: 'flex', justifyContent: 'center', mt: 2, pb: 2 }}>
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
