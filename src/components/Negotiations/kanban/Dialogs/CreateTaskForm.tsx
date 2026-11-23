'use client'

import { useState, useEffect } from 'react'
import Typography from '@mui/material/Typography'
import {
  Grid,
  MenuItem,
  Button,
  Box,
  Checkbox,
  FormControlLabel,
  IconButton,
  Stack,
  Switch,
  Tooltip,
  Divider,
  Chip
} from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Alert from '@mui/material/Alert'
import dayjs from 'dayjs'
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import { addTaskGantt, getAllEmployees, GetAllEmployeesBySupervisor } from '@/libs/CRMApi/NegotiationsRequests'

interface CreateTaskFormProps {
  newTask: boolean
  onClose: () => void
  negotiationId?: string | number
  onTaskCreated?: () => void
}

interface TaskFormData {
  objetivo: string
  numero: string
  descripcion: string
  Details: string
  tiempo: string
  responsable: string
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
  'Del cliente',
  'Financiera',
  'procesos interno',
  'Desarrollo y Aprendizaje '
]

const tipoOptions = [
  'Operacional',
  'Estratégico'
]

const cardStyle = {
  p: 3,
  borderRadius: '12px',
  border: '1px solid var(--mui-palette-divider)',
  backgroundColor: 'var(--mui-palette-background-paper)',
  boxShadow: '0 2px 8px 0 rgba(0, 0, 0, 0.08)',
  display: 'flex',
  flexDirection: 'column',
  height: '100%'
}

const CreateTaskForm = ({ newTask, onClose, negotiationId, onTaskCreated }: CreateTaskFormProps) => {
  const usuarioid = parseInt(localStorage.getItem('userId') || '0')

  const [employees, setEmployees] = useState<Employee[]>([])
  const [loadingEmployees, setLoadingEmployees] = useState(false)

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
    fechaInicio: new Date(),
    fechaFin: new Date()
  })

  const [perspective, setPerspective] = useState('Del cliente')
  const [tipo, setTipo] = useState('Operacional')
  const [porcentaje, setPorcentaje] = useState('')
  const [tiempoEstimado, setTiempoEstimado] = useState('1')
  const [minutosHoras, setMinutosHoras] = useState('Horas')
  const [fijarReportede, setFijarReportede] = useState(false)
  const [createNextTask, setCreateNextTask] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const loadEmployees = async () => {
    setLoadingEmployees(true)

    try {
      const valor = JSON.parse(localStorage.getItem('Values') || '{}')
      const supervisorID = valor.sellerId
      const isSupervisorGeneral = String(supervisorID) === '4'

      const employeesData = supervisorID && !isSupervisorGeneral
        ? await GetAllEmployeesBySupervisor('TB', 'ACT', supervisorID)
        : await getAllEmployees('TB', 'ACT')

      setEmployees(employeesData || [])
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newTask])

  const handleInputChange = (field: keyof TaskFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const applyFormat = (type: string) => {
    const textarea = document.getElementById('task-details-textarea') as HTMLTextAreaElement | null

    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const currentVal = formData.Details || ''
    const selected = currentVal.substring(start, end)
    let replacement = ''

    if (type === 'bold') replacement = `**${selected || 'texto'}**`
    else if (type === 'italic') replacement = `*${selected || 'texto'}*`
    else if (type === 'underline') replacement = `<u>${selected || 'texto'}</u>`
    else if (type === 'bullet') replacement = `\n• ${selected || 'item'}`
    else if (type === 'number') replacement = `\n1. ${selected || 'item'}`
    else if (type === 'link') replacement = `[${selected || 'enlace'}](url)`

    const newText = currentVal.substring(0, start) + replacement + currentVal.substring(end)

    handleInputChange('Details', newText)
  }

  const resetForm = () => {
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
      fechaInicio: new Date(),
      fechaFin: new Date()
    })
    setPerspective('Del cliente')
    setTipo('Operacional')
    setPorcentaje('')
    setTiempoEstimado('1')
    setMinutosHoras('Horas')
    setFijarReportede(false)
  }

  const handleSave = async () => {
    if (!formData.responsable || !formData.descripcion) {
      setAlert({
        message: 'Por favor complete los campos requeridos (Responsable y Descripción)',
        severity: 'error'
      })

      return
    }

    setIsLoading(true)

    try {
      const perspectiveMapping: { [key: string]: number } = {
        'Del cliente': 2,
        'Financiera': 1,
        'procesos interno': 3,
        'Desarrollo y Aprendizaje ': 4,
        'Desarrollo y Aprendizaje': 4
      }

      const tipoMapping: { [key: string]: number } = {
        'Operacional': 1,
        'Estratégico': 2,
        'Táctico': 3
      }

      const taskData = {
        CompanySelected: 'TB',
        Description: formData.descripcion,
        Name: formData.descripcion,
        ResponsableId: parseInt(formData.responsable),
        PerpectiveId: perspectiveMapping[perspective] || 2,
        Typetask: null,
        InitialDate: formData.fechaInicio ? formData.fechaInicio.toISOString() : new Date().toISOString(),
        LimitDate: formData.fechaFin ? formData.fechaFin.toISOString() : new Date().toISOString(),
        ObjetiveID: 3192,
        CreatedBy: usuarioid,
        Details: formData.Details || formData.descripcion,
        qty: parseFloat(tiempoEstimado) || 0,
        type: 'day',
        TypeStrategic: tipoMapping[tipo] || 1,
        IsFixed: fijarReportede,
        EstimatedTime: parseFloat(tiempoEstimado) || 0,
        MinuteHour: minutosHoras === 'Horas' ? 'h' : 'm',
        NegotiationId: negotiationId ? parseInt(negotiationId.toString()) : 4083,
        ProspectId: 0,
        CustomerCode: ''
      }

      const result = await addTaskGantt(taskData, usuarioid, 'TB')

      if (result.Success) {
        setAlert({
          message: `Tarea creada exitosamente con ID: ${result.IdTask}`,
          severity: 'success'
        })

        if (onTaskCreated) {
          onTaskCreated()
        }

        resetForm()

        if (!createNextTask) {
          setTimeout(() => {
            onClose()
          }, 1500)
        }
      } else {
        setAlert({
          message: 'Error al crear la tarea: Esta tarea ya fue creada anteriormente',
          severity: 'error'
        })
      }
    } catch (error) {
      console.error('Error saving task:', error)
      setAlert({
        message: 'Ocurrió un error al guardar la tarea. Intente de nuevo.',
        severity: 'error'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCloseForm = () => {
    resetForm()
    onClose()
  }

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null)
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [alert])

  const renderSectionHeader = (icon: string, title: string) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '8px',
          backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={`tabler-${icon} text-lg text-[var(--mui-palette-primary-main)]`} />
      </Box>
      <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
    </Box>
  )

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 20,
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
            borderRadius: '16px',
            overflow: 'hidden',
            backgroundColor: 'var(--mui-palette-background-paper)'
          }
        }}
      >
        <DialogTitle
          id='create-task-dialog-title'
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: { xs: 3, md: 4 },
            pt: 3.5,
            pb: 2.5,
            borderBottom: '1px solid var(--mui-palette-divider)',
            backgroundColor: 'var(--mui-palette-background-paper)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '10px',
                border: '1.5px solid var(--mui-palette-primary-main)',
                backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className='tabler-clipboard-check text-2xl text-[var(--mui-palette-primary-main)]' />
            </Box>
            <Box>
              <Typography variant='h6' sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Crear tarea de negociación
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
                Registra y programa una tarea de seguimiento para esta negociación.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Chip
              icon={<i className='tabler-target text-base text-[var(--mui-palette-primary-main)]' />}
              label='Obj-3192 · Tareas de Negociaciones'
              sx={{
                fontWeight: 600,
                borderRadius: '16px',
                backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
                color: 'var(--mui-palette-primary-main)',
                border: '1px solid var(--mui-palette-primary-main)'
              }}
            />
            <IconButton onClick={handleCloseForm} size='small' sx={{ color: 'text.secondary' }}>
              <i className='tabler-x text-xl' />
            </IconButton>
          </Box>
        </DialogTitle>

        {/* Content con espaciado equilibrado */}
        <DialogContent
          sx={{
            px: { xs: 3, md: 4 },
            pb: 4,
            pt: '24px !important',
            backgroundColor: 'var(--mui-palette-background-default)'
          }}
        >
          <Grid container spacing={3} sx={{ mt: '-24px' }}>
            {/* Fila 1 - Izquierda: Información de la tarea */}
            <Grid item xs={12} md={5}>
              <Box sx={cardStyle}>
                {renderSectionHeader('briefcase', 'Información de la tarea')}

                <Stack spacing={2.5}>
                  {/* Responsable */}
                  <CustomTextField
                    select
                    label="* Responsable"
                    fullWidth
                    value={formData.responsable}
                    onChange={(e) => handleInputChange('responsable', e.target.value)}
                    required
                    disabled={loadingEmployees}
                    size="small"
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (selected: unknown) => {
                        const val = selected as string
                        const emp = employees.find((e) => e.id.toString() === val)

                        if (!emp) {
                          return (
                            <Typography variant='body2' color='text.disabled'>
                              Selecciona un responsable
                            </Typography>
                          )
                        }

                        const initials = emp.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

                        return (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <CustomAvatar size={24} skin='light' color='primary' sx={{ fontSize: '0.75rem' }}>
                              {initials}
                            </CustomAvatar>
                            <Typography variant='body2' sx={{ fontWeight: 500 }}>
                              {emp.name}
                            </Typography>
                          </Box>
                        )
                      }
                    }}
                  >
                    {loadingEmployees ? (
                      <MenuItem disabled>Cargando empleados...</MenuItem>
                    ) : (
                      employees.map((employee) => {
                        const initials = employee.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

                        return (
                          <MenuItem key={employee.id} value={employee.id.toString()}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <CustomAvatar size={26} skin='light' color='primary' sx={{ fontSize: '0.75rem' }}>
                                {initials}
                              </CustomAvatar>
                              <Typography variant='body2'>{employee.name}</Typography>
                            </Box>
                          </MenuItem>
                        )
                      })
                    )}
                  </CustomTextField>

                  {/* Perspectiva */}
                  <CustomTextField
                    select
                    label="* Perspectiva"
                    fullWidth
                    value={perspective}
                    onChange={(e) => setPerspective(e.target.value)}
                    size="small"
                    SelectProps={{
                      renderValue: (val) => (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <i className='tabler-users text-primary' />
                          <Typography variant='body2'>{val as string}</Typography>
                        </Box>
                      )
                    }}
                  >
                    {perspectiveOptions.map((option) => (
                      <MenuItem key={option} value={option}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <i className='tabler-users text-primary text-base' />
                          <Typography variant='body2'>{option}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </CustomTextField>

                  {/* Tipo */}
                  <CustomTextField
                    select
                    label="* Tipo"
                    fullWidth
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    size="small"
                    SelectProps={{
                      renderValue: (val) => (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <i className='tabler-stack-2 text-primary' />
                          <Typography variant='body2'>{val as string}</Typography>
                        </Box>
                      )
                    }}
                  >
                    {tipoOptions.map((option) => (
                      <MenuItem key={option} value={option}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <i className='tabler-stack-2 text-primary text-base' />
                          <Typography variant='body2'>{option}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </CustomTextField>

                  {/* Porcentaje */}
                  <CustomTextField
                    select
                    label="* Porcentaje"
                    fullWidth
                    value={porcentaje}
                    onChange={(e) => setPorcentaje(e.target.value)}
                    size="small"
                    SelectProps={{
                      displayEmpty: true,
                      renderValue: (selected: unknown) => {
                        const val = selected as string

                        if (!val) {
                          return (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
                              <i className='tabler-percentage text-primary' />
                              <span>Selecciona un porcentaje</span>
                            </Box>
                          )
                        }

                        return (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <i className='tabler-percentage text-primary' />
                            <span>{val}%</span>
                          </Box>
                        )
                      }
                    }}
                  >
                    <MenuItem value="">
                      <em>Selecciona un porcentaje</em>
                    </MenuItem>
                    <MenuItem value="25">25%</MenuItem>
                    <MenuItem value="50">50%</MenuItem>
                    <MenuItem value="75">75%</MenuItem>
                    <MenuItem value="100">100%</MenuItem>
                  </CustomTextField>
                </Stack>
              </Box>
            </Grid>

            {/* Fila 1 - Derecha: Descripción y detalles */}
            <Grid item xs={12} md={7}>
              <Box sx={cardStyle}>
                {renderSectionHeader('file-description', 'Descripción y detalles')}

                <Stack spacing={2.5}>
                  {/* Descripción */}
                  <CustomTextField
                    label="* Descripción"
                    fullWidth
                    placeholder="teste para Registro de tareas"
                    value={formData.descripcion}
                    onChange={(e) => handleInputChange('descripcion', e.target.value)}
                    required
                    size="small"
                  />

                  {/* Detalles con Toolbar estilo editor */}
                  <Box>
                    <Typography
                      variant='body2'
                      sx={{
                        mb: 1,
                        color: 'var(--mui-palette-text-primary)',
                        fontSize: '0.8125rem'
                      }}
                    >
                      * Detalles
                    </Typography>
                    <Box
                      sx={{
                        border: '1px solid var(--mui-palette-customColors-inputBorder, var(--mui-palette-divider))',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        backgroundColor: 'var(--mui-palette-background-paper)',
                        '&:focus-within': {
                          borderColor: 'var(--mui-palette-primary-main)'
                        }
                      }}
                    >
                      {/* Editor Toolbar */}
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          px: 1.5,
                          py: 0.75,
                          borderBottom: '1px solid var(--mui-palette-divider)',
                          backgroundColor: 'var(--mui-palette-action-hover)'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <IconButton
                            size='small'
                            onClick={() => applyFormat('bold')}
                            sx={{ width: 28, height: 28, fontWeight: 700, fontSize: '0.875rem' }}
                            title="Negrita"
                          >
                            B
                          </IconButton>
                          <IconButton
                            size='small'
                            onClick={() => applyFormat('italic')}
                            sx={{ width: 28, height: 28, fontStyle: 'italic', fontSize: '0.875rem' }}
                            title="Cursiva"
                          >
                            I
                          </IconButton>
                          <IconButton
                            size='small'
                            onClick={() => applyFormat('underline')}
                            sx={{ width: 28, height: 28, textDecoration: 'underline', fontSize: '0.875rem' }}
                            title="Subrayado"
                          >
                            U
                          </IconButton>
                          <Divider orientation='vertical' flexItem sx={{ mx: 0.5, height: 16, my: 'auto' }} />
                          <IconButton
                            size='small'
                            onClick={() => applyFormat('bullet')}
                            sx={{ width: 28, height: 28 }}
                            title="Lista con viñetas"
                          >
                            <i className='tabler-list text-lg' />
                          </IconButton>
                          <IconButton
                            size='small'
                            onClick={() => applyFormat('number')}
                            sx={{ width: 28, height: 28 }}
                            title="Lista numerada"
                          >
                            <i className='tabler-list-numbers text-lg' />
                          </IconButton>
                          <IconButton
                            size='small'
                            onClick={() => applyFormat('link')}
                            sx={{ width: 28, height: 28 }}
                            title="Insertar enlace"
                          >
                            <i className='tabler-link text-lg' />
                          </IconButton>
                        </Box>
                        <IconButton size='small' sx={{ width: 28, height: 28 }}>
                          <i className='tabler-arrows-maximize text-base' />
                        </IconButton>
                      </Box>

                      {/* Textarea */}
                      <textarea
                        id='task-details-textarea'
                        rows={7}
                        placeholder='Insert text here ...'
                        value={formData.Details}
                        onChange={(e) => handleInputChange('Details', e.target.value)}
                        style={{
                          width: '100%',
                          border: 'none',
                          outline: 'none',
                          padding: '12px 14px',
                          fontSize: '0.875rem',
                          fontFamily: 'inherit',
                          backgroundColor: 'transparent',
                          color: 'var(--mui-palette-text-primary)',
                          resize: 'vertical',
                          display: 'block'
                        }}
                      />
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </Grid>

            {/* Fila 2 - Programación */}
            <Grid item xs={12} md={5}>
              <Box sx={cardStyle}>
                {renderSectionHeader('calendar', 'Programación')}
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <CustomTextField
                      label="* Fecha inicio"
                      type="date"
                      fullWidth
                      value={formData.fechaInicio ? dayjs(formData.fechaInicio).format('YYYY-MM-DD') : ''}
                      onChange={(e) => {
                        const date = e.target.value ? new Date(e.target.value) : null
                        handleInputChange('fechaInicio', date)
                      }}
                      InputLabelProps={{ shrink: true }}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <CustomTextField
                      label="* Fecha fin"
                      type="date"
                      fullWidth
                      value={formData.fechaFin ? dayjs(formData.fechaFin).format('YYYY-MM-DD') : ''}
                      onChange={(e) => {
                        const date = e.target.value ? new Date(e.target.value) : null
                        handleInputChange('fechaFin', date)
                      }}
                      InputLabelProps={{ shrink: true }}
                      size="small"
                    />
                  </Grid>
                </Grid>
              </Box>
            </Grid>

            {/* Fila 2 - Tiempo estimado */}
            <Grid item xs={12} md={4}>
              <Box sx={cardStyle}>
                {renderSectionHeader('clock', 'Tiempo estimado')}
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <CustomTextField
                      label="Tiempo estimado"
                      type="number"
                      inputProps={{ min: 0, step: 0.5 }}
                      fullWidth
                      value={tiempoEstimado}
                      onChange={(e) => setTiempoEstimado(e.target.value)}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <CustomTextField
                      select
                      label="Minutos/Horas"
                      fullWidth
                      value={minutosHoras}
                      onChange={(e) => setMinutosHoras(e.target.value)}
                      size="small"
                      SelectProps={{
                        renderValue: (val) => (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <i className='tabler-clock text-primary' />
                            <span>{val as string}</span>
                          </Box>
                        )
                      }}
                    >
                      <MenuItem value="Horas">Horas</MenuItem>
                      <MenuItem value="Minutos">Minutos</MenuItem>
                    </CustomTextField>
                  </Grid>
                </Grid>
              </Box>
            </Grid>

            {/* Fila 2 - Fijar en Reporte de tareas */}
            <Grid item xs={12} md={3}>
              <Box sx={cardStyle}>
                {renderSectionHeader('pinned', 'Fijar en Reporte de tareas')}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Switch
                    checked={fijarReportede}
                    onChange={(e) => setFijarReportede(e.target.checked)}
                    color='primary'
                  />
                  <Typography variant='body2' sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                    Fija esta tarea en el reporte principal.
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          sx={{
            px: { xs: 3, md: 4 },
            py: 2,
            minHeight: 64,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid var(--mui-palette-divider)',
            backgroundColor: 'var(--mui-palette-background-paper)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={createNextTask}
                  onChange={(e) => setCreateNextTask(e.target.checked)}
                  color='primary'
                  size='small'
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.secondary' }}>
                    Crear siguiente tarea al finalizar
                  </Typography>
                  <Tooltip title='Mantiene este formulario abierto para registrar otra tarea consecutivamente al guardar'>
                    <i className='tabler-info-circle text-textSecondary cursor-pointer text-sm' />
                  </Tooltip>
                </Box>
              }
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              onClick={handleCloseForm}
              variant='outlined'
              color='secondary'
              size='medium'
              sx={{
                borderRadius: '8px',
                minWidth: 100,
                height: 40,
                fontWeight: 600,
                textTransform: 'none',
                borderColor: 'var(--mui-palette-divider)'
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              variant='contained'
              color='primary'
              disabled={isLoading}
              size='medium'
              startIcon={<i className='tabler-check' />}
              sx={{
                borderRadius: '8px',
                minWidth: 130,
                height: 40,
                fontWeight: 600,
                textTransform: 'none',
                px: 3
              }}
            >
              {isLoading ? 'Guardando...' : 'Guardar tarea'}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CreateTaskForm
