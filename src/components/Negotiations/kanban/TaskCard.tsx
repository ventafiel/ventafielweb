// React Imports
import { useState } from 'react'

// Next Imports
import { useParams } from 'next/navigation';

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

// Styles Imports
import styles from './styles.module.css'
import NewInteractionDialog from './Dialogs/NewInteractionDialog'
import NewTaskDialog from './Dialogs/NewTaskDialog'

// Util Imports
import { TraduccionPages } from '@/utils/TraduccionPages';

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
  const { task, dispatch, column, setColumns, columns, setDrawerOpen, tasksList, setTasksList /*, onClick */ } = props

  // States
  const params = useParams();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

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
  }

  // Handle Delete
  const handleDelete = () => {
    handleClose()
    handleDeleteTask()
  }

  return (
    <>
      <NewInteractionDialog open={handleNewInteraction} onClose={() => { setHandleNewInteraction(false) }} dealId={task.id} />
      <NewTaskDialog
        open={handleNewTask}
        onClose={() => { setHandleNewTask(false) }}
        negotiationId={task.id}
      />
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
              keepMounted
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              {/* <MenuItem onClick={handleClose}>Duplicate Task</MenuItem>
              <MenuItem onClick={handleClose}>Copy Task Link</MenuItem> */}
              <MenuItem onClick={() => { handleTaskClick() }}>Editar Negociación</MenuItem>
              <MenuItem onClick={() => { setHandleNewInteraction(true) }}>Nueva Iteraccion</MenuItem>
              <MenuItem onClick={() => { setHandleNewTask(true) }}>Nueva Tarea</MenuItem>
              <MenuItem
                onClick={() => {
                  handleDelete()
                }}
              >
                Delete
              </MenuItem>
            </Menu>
          </div>

          {task.image && <img src={task.image} alt='task Image' className='is-full rounded' />}
          <Typography color='text.primary' fontWeight={700} className='max-is-[100%] break-words'>
            {task.title}
          </Typography>
          <br/>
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
