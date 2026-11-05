// React Imports
import { useState } from 'react'

// Next Imports
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import AvatarGroup from '@mui/material/AvatarGroup'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Alert from '@mui/material/Alert'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Button from '@mui/material/Button'

// Third-Party Imports
import classnames from 'classnames'

// Type Imports
import type { ColumnType, TaskType } from '@/types/apps/kanbanTypes'
import type { AppDispatch } from '@/redux-store'
import type { ThemeColor } from '@core/types'

// Slice Imports
import { getCurrentTask, deleteTask } from '@/redux-store/slices/kanban'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

// API Imports
import { DisableDeal } from '@/libs/CRMApi/NegotiationsRequests'

// Styles Imports
import styles from './styles.module.css'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'

// Util Imports
import { TraduccionPages } from '@/utils/TraduccionPages';

const NewInteractionDialog = dynamic(() => import('./Dialogs/NewInteractionDialog'))
const NewTaskDialog = dynamic(() => import('./Dialogs/NewTaskDialog'))
const AgendarCita = dynamic(() => import('./Dialogs/AgendarCita'))
const AgendarPresentacionDialog = dynamic(() => import('@/components/CRM/Negociaciones/Calendario/AgendarPresentacionDialog'))

type chipColorType = {
  color: ThemeColor
}

type TaskCardProps = {
  task: TaskType
  dispatch: AppDispatch
  column: ColumnType
  setColumns: (value: ColumnType[]) => void
  columns: ColumnType[]
  setDrawerOpen: (value: boolean) => void
  tasksList: (TaskType | undefined)[]
  setTasksList: (value: (TaskType | undefined)[]) => void
  onTaskDeleted?: (taskId: number) => void

  // onClick: () => void
}

export const chipColor: { [key: string]: chipColorType } = {
  'VentaFiel': { color: 'success' },
  'Code Review': { color: 'error' },
  '7000': { color: 'info' },
  '2000': { color: 'secondary' },
  "4000": { color: 'warning' },
  '10000': { color: 'primary' }
}

const TaskCard = (props: TaskCardProps) => {
  // Props
  const { task, dispatch, column, setColumns, columns, setDrawerOpen, tasksList, setTasksList, onTaskDeleted /*, onClick */ } = props

  // States
  const params = useParams();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [type, setType] = useState<'LLAMADA' | 'VISITA'>('LLAMADA')
  const [openCita, setOpenCita] = useState(false)
  const [typeAgendarCita, setTypeAgendarCita] = useState<number>(1);
  const [openAgendarPresentacion, setOpenAgendarPresentacion] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const { usuarioid } = JSON.parse(localStorage.getItem('Values')!)

  // Handle menu click
  const handleClick = (e: any) => {
    setMenuOpen(true)
    setAnchorEl(e.currentTarget)
  }

  // Handle menu close
  const handleClose = () => {
    setAnchorEl(null)
    setMenuOpen(false)
  }

  // Handle Task Click
  const handleTaskClick = () => {
    // onClick();

    // dispatch({ type: 'kanban/setCurrentTaskId', payload: task.id });
    setDrawerOpen(true)
    dispatch(getCurrentTask(task.id))

  }


  // New Interaction
  const [handleNewInteraction, setHandleNewInteraction] = useState<boolean>(false)

  // New Task
  const [handleNewTask, setHandleNewTask] = useState<boolean>(false)

  // Delete Task
  const handleDeleteTask = () => {
    dispatch(deleteTask(task.id))
    setTasksList(tasksList.filter(taskItem => taskItem?.id !== task.id))

    const newTaskIds = column.taskIds.filter(taskId => taskId !== task.id)
    const newColumn = { ...column, taskIds: newTaskIds }
    const newColumns = columns.map(col => (col.id === column.id ? newColumn : col))

    setColumns(newColumns)
    onTaskDeleted?.(task.id)
  }

  // Handle Delete
  const handleDelete = async () => {
    setConfirmDelete(false)
    handleClose()

    try {
      await DisableDeal(task.id)
      setAlert({ message: 'Negociación eliminada exitosamente', severity: 'success' })
      handleDeleteTask()

      setTimeout(() => setAlert(null), 3000)
    } catch (error) {
      console.error('Error disabling deal:', error)
      setAlert({ message: 'Error al eliminar la negociación', severity: 'error' })

      setTimeout(() => setAlert(null), 3000)
    }
  }

  const handleDeleteClick = () => {
    setConfirmDelete(true)
    handleClose()
  }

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
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Confirmar eliminación
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            {`¿Estás seguro de que deseas eliminar la negociación '${task.title}'? Esta acción no se puede deshacer.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleDelete} color="error" autoFocus>
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      {handleNewInteraction && <NewInteractionDialog open={handleNewInteraction} onClose={() => { setHandleNewInteraction(false) }} dealId={task.id} type={type} />}
      {handleNewTask && <NewTaskDialog
        open={handleNewTask}
        onClose={() => { setHandleNewTask(false) }}
        negotiationId={task.id}
      />}
      {openCita && <AgendarCita
        type={typeAgendarCita}
        open={openCita}
        onClose={() => { setOpenCita(false) }}
        title={task.title}
        calendarId={0}
        dealId={task.id}
        description={task.description || ''}
      />}
      {openAgendarPresentacion && <AgendarPresentacionDialog
        open={openAgendarPresentacion}
        onClose={() => setOpenAgendarPresentacion(false)}
        deals={[{
          number: task.id,
          clientProspectName: task.title || '',
          description: task.description || ''
        } as SupervidorNegociacionDTO]}
        defaultDealId={task.id}
      />}
      <Card
        className={classnames(
          'item-draggable is-[16.5rem] cursor-grab active:cursor-grabbing overflow-visible mbe-4',
          styles.card
        )}
        onClick={() => handleTaskClick()}
      >
        <CardContent className='flex flex-col gap-y-2 items-start relative overflow-hidden'>

          <div className='absolute block-start-4 inline-end-3' onClick={e => e.stopPropagation()}>
            <IconButton
              aria-label='more'
              size='small'
              className={classnames(styles.menu, {
                [styles.menuOpen]: menuOpen
              })}
              aria-controls='long-menu'
              aria-haspopup='true'
              onClick={handleClick}
            >
              <i className='tabler-dots-vertical' />
            </IconButton>
            <Menu
              id='long-menu'
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              <MenuItem onClick={() => { handleTaskClick() }}>
                <i className='tabler-edit text-[22px] me-2' />
                Editar Negociación
              </MenuItem>
              <MenuItem onClick={() => { setOpenCita(true); setTypeAgendarCita(1); }}>
                <i className='tabler-calendar-event text-[22px] me-2' />
                Agendar cita
              </MenuItem>
              <MenuItem onClick={() => { setOpenCita(true); setTypeAgendarCita(3); }}>
                <i className='tabler-calendar-event text-[22px] me-2' />
                Agendar Llamada
              </MenuItem>
              <MenuItem onClick={() => { setOpenAgendarPresentacion(true); handleClose(); }}>
                <i className='tabler-presentation text-[22px] me-2' />
                Agendar Presentación
              </MenuItem>
              <MenuItem onClick={() => { setHandleNewInteraction(true); setType('VISITA'); }}>
                <i className='tabler-user-check text-[22px] me-2' />
                Nueva Iteraccion de visita
              </MenuItem>
              <MenuItem onClick={() => { setHandleNewInteraction(true); setType('LLAMADA'); }}>
                <i className='tabler-phone text-[22px] me-2' />
                Nueva Iteraccion de llamada
              </MenuItem>
              <MenuItem onClick={() => { setHandleNewTask(true) }}>
                <i className='tabler-checkbox text-[22px] me-2' />
                Nueva Tarea
              </MenuItem>
              {usuarioid == 3077 && <MenuItem
                onClick={handleDeleteClick}
                style={{ color: 'red' }}
              >
                <i className='tabler-trash text-[22px] me-2' style={{ color: 'red' }} />
                Eliminar
              </MenuItem>}

            </Menu>
          </div>

          {task.image && <img src={task.image} alt='task Image' className='is-full rounded' />}
          <Typography color='text.primary' fontWeight={700} className='max-is-[100%] break-words'>
            {task.title}
          </Typography>
          <br />
          {/* <Typography color='text.primary' className='max-is-[100%] break-words' fontSize={12}>
            {task.description}
          </Typography> */}
          {task.badgeText && task.badgeText.length > 0 && (
            <div className='flex flex-wrap items-center justify-start gap-2 is-full max-is-[85%]'>
              {task.badgeText.map(
                (badge, index) =>
                  chipColor[badge]?.color && (
                    <Chip variant='tonal' key={index} label={badge} size='small' color={chipColor[badge].color} />
                  )
              )}
            </div>

          )}
          <div className='flex items-center gap-3' style={{ width: 200 }}>
            <div className='flex flex-col m2'>
              {
                task.appStatus === 5 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[1]} style={{ color: 'grey' }} variant='tonal' />

                  </>
                )
              }
              {
                task.appStatus === 0 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[2]} color='info' variant='tonal' />

                  </>
                )
              }
              {
                task.appStatus === 1 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[3]} color='warning' variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 2 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[4]} color='success' variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 3 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[5]} color='primary' variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 4 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[10]} style={{
                      backgroundColor: "#2196F3",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 6 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[6]} style={{
                      backgroundColor: "#4CAF50",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 7 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[7]} style={{
                      backgroundColor: "#FF9800",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 8 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[8]} style={{
                      backgroundColor: "#9C27B0",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 9 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[9]} style={{
                      backgroundColor: "#E91E63",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                task.appStatus === 10 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[11]} style={{
                      backgroundColor: "#ffe043",
                      color: "black"
                    }} variant='tonal' />
                  </>
                )
              }

            </div>
          </div>

          {(task.attachments !== undefined && task.attachments >= 0) ||
            (task.comments !== undefined && task.comments >= 0) ||
            (task.assigned !== undefined && task.assigned.length >= 0) ? (
            <div className='flex justify-between items-center gap-4 =is-full'>
              {(task.attachments !== undefined && task.attachments >= 0) ||
                (task.comments !== undefined && task.comments >= 0) ? (
                <div className='flex gap-4'>
                  {task.attachments !== undefined && task.attachments >= 0 && (
                    <div className='flex items-center gap-1'>
                      <i className='tabler-paperclip text-xl text-textSecondary' />
                      <Typography color='text.secondary'>{task.attachments}</Typography>
                    </div>
                  )}
                  {task.comments !== undefined && task.comments >= 0 && (
                    <div className='flex items-center gap-1'>
                      <i className='tabler-message-2 text-xl text-textSecondary' />
                      <Typography color='text.secondary'>{task.comments}</Typography>
                    </div>
                  )}
                </div>
              ) : null}
              {task.assigned !== undefined && task.assigned.length >= 0 && (
                <AvatarGroup max={4} className='pull-up'>
                  {task.assigned?.map((avatar, index) => (
                    <Tooltip title={avatar.name} key={index}>
                      <CustomAvatar
                        key={index}
                        src={avatar.src}
                        alt={avatar.name}
                        size={26}
                        className='cursor-pointer'
                      />
                    </Tooltip>
                  ))}
                </AvatarGroup>
              )}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </>
  )
}

export default TaskCard
