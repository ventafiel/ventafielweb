import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

// MUI Imports
import Typography from '@mui/material/Typography'
import InputBase from '@mui/material/InputBase'
import IconButton from '@mui/material/IconButton'

// Third-party imports
import classnames from 'classnames'

// Type Imports
import type { TaskType, ColumnType, KanbanType } from '@/types/apps/kanbanTypes'
import type { AppDispatch } from '@/redux-store'

// Slice Imports
import { addTask, editColumn, deleteColumn, updateColumnTaskIds } from '@/redux-store/slices/kanban'

// import { getCurrentTask } from '@/redux-store/slices/kanban'

// Component Imports
import OptionMenu from '@core/components/option-menu'
import TaskCard from './TaskCard'
import NewTask from './NewTask'

// Styles Imports
import styles from './styles.module.css'

type SimpleKanbanListProps = {
  column: ColumnType
  tasks: (TaskType | undefined)[]
  dispatch: AppDispatch
  store: KanbanType
  setDrawerOpen: (value: boolean) => void
  columns: ColumnType[]
  setColumns: (value: ColumnType[]) => void
  currentTask: TaskType | undefined
  onCardDragDrop?: (dragInfo: any) => void
}

const SimpleKanbanList = (props: SimpleKanbanListProps) => {
  // Props
  const { column, tasks, dispatch, store, setDrawerOpen, columns, setColumns, currentTask, onCardDragDrop } = props

  // States
  const [editDisplay, setEditDisplay] = useState(false)
  const [title, setTitle] = useState(column.title)
  const [tasksList, setTasksList] = useState<(TaskType | undefined)[]>(tasks)

  // Add New Task
  const addNewTask = (title: string) => {
    dispatch(addTask({ columnId: column.id, title: title }))

    setTasksList([...tasksList, { id: store.tasks[store.tasks.length - 1].id + 1, title }])

    const newColumns = columns.map(col => {
      if (col.id === column.id) {
        return { ...col, taskIds: [...col.taskIds, store.tasks[store.tasks.length - 1].id + 1] }
      }

      return col
    })

    setColumns(newColumns)
  }

  // Handle Submit Edit
  const handleSubmitEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setEditDisplay(!editDisplay)
    dispatch(editColumn({ id: column.id, title }))

    const newColumn = columns.map(col => {
      if (col.id === column.id) {
        return { ...col, title }
      }

      return col
    })

    setColumns(newColumn)
  }

  // Cancel Edit
  const cancelEdit = () => {
    setEditDisplay(!editDisplay)
    setTitle(column.title)
  }

  // Delete Column
  const handleDeleteColumn = () => {
    dispatch(deleteColumn({ columnId: column.id }))
    setColumns(columns.filter(col => col.id !== column.id))
  }

  // Handle drag and drop
  const handleDragDrop = (dragInfo: any) => {

    // console.log("🎯 SimpleKanbanList drag drop:", dragInfo)

    if (onCardDragDrop) {
      onCardDragDrop(dragInfo)
    }
  }

  useEffect(() => {
  // Cuando cambian las columnas, actualiza la lista de tareas de la columna actual
  const col = columns.find(col => col.id === column.id);

  if (col) {
    const newTasks = col.taskIds
      .map(id => tasks.find(t => t?.id === id))
      .filter(Boolean);

    setTasksList(newTasks);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [columns]);

  useEffect(() => {
    if(tasks.length > 0 && !tasks.some(t => tasksList.some(ta => ta?.id === t?.id))) {
      setTasksList(tasks)
    }
  },[tasks])

  // Update column taskIds on drag and drop
  useEffect(() => {
    if (tasksList !== tasks) {
      dispatch(updateColumnTaskIds({ id: column.id, tasksList }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasksList])

  // To update the tasksList when a task is edited
  useEffect(() => {
    const newTasks = tasksList.map(task => {
      if (task?.id === currentTask?.id) {
        return currentTask
      }

      return task
    })

    if (currentTask !== tasksList.find(task => task?.id === currentTask?.id)) {
      setTasksList(newTasks)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTask])

  return (
    <div
      className='flex flex-col is-[18rem]'
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
      }}
      onDrop={(e) => {
        e.preventDefault()

        // console.log("🎯 Drop detected in column:", column.id, column.title)

        try {
          const jsonData = e.dataTransfer.getData('application/json')

          if (jsonData) {
            const parsedData = JSON.parse(jsonData)

            const dragInfo = {
              draggedTask: {
                id: parseInt(parsedData.taskId),
                title: parsedData.taskTitle
              },
              sourceColumn: {
                id: parseInt(parsedData.sourceColumnId || '0'),
                title: parsedData.sourceColumnTitle || ''
              },
              targetColumn: {
                id: parseInt(column.id.toString()),
                title: column.title
              },
              sourceIndex: 0,
              targetIndex: 0
            }

            // console.log("🎯 Drag and drop info:", dragInfo)
            handleDragDrop(dragInfo)
          }
        } catch (error) {
          console.error("❌ Error processing drop:", error)
        }
      }}
    >
      {editDisplay ? (
        <form
          className='flex items-center mbe-4'
          onSubmit={handleSubmitEdit}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              cancelEdit()
            }
          }}
        >
          <InputBase value={title} autoFocus onChange={e => setTitle(e.target.value)} required className='flex-auto' />
          <IconButton color='success' size='small' type='submit'>
            <i className='tabler-check' />
          </IconButton>
          <IconButton color='error' size='small' type='reset' onClick={cancelEdit}>
            <i className='tabler-x' />
          </IconButton>
        </form>
      ) : (
        <div
          id='no-drag'
          className={classnames(
            'flex items-center justify-between is-[16.5rem] bs-[2.125rem] mbe-4',
            styles.kanbanColumn
          )}
        >
          <Typography variant='h5' noWrap className='max-is-[80%]'>
            {column.title}
          </Typography>
          <div className='flex items-center'>
            <i className={classnames('tabler-arrows-move text-textSecondary list-handle', styles.drag)} />
            <OptionMenu
              iconClassName='text-xl text-textPrimary'
              options={[
                {
                  text: 'Edit',
                  icon: 'tabler-pencil',
                  menuItemProps: {
                    className: 'flex items-center gap-2',
                    onClick: () => setEditDisplay(!editDisplay)
                  }
                },
                {
                  text: 'Delete',
                  icon: 'tabler-trash',
                  menuItemProps: { className: 'flex items-center gap-2', onClick: handleDeleteColumn }
                }
              ]}
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto" style={{ maxHeight: 'calc(95vh - 10rem)' }}>
      {tasksList?.map(
        task =>
          task && (
            <div
              key={task?.id}
              draggable={true}
              data-task-id={task.id}
              data-task-title={task.title}
              className='item-draggable cursor-grab active:cursor-grabbing mbe-4'
              style={{
                cursor: 'grab',
                userSelect: 'none'
              }}
              onDragStart={(e) => {

                // console.log("🎯 Task drag start:", task.id, task.title)
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', task.id.toString())
                e.dataTransfer.setData('application/json', JSON.stringify({
                  taskId: task.id,
                  taskTitle: task.title,
                  sourceColumnId: column.id,
                  sourceColumnTitle: column.title
                }))
              }}
              onDragEnd={(/*e*/) => {
                
                // console.log("🎯 Task drag end:", task.id)
              }}
            >
              <TaskCard
                task={task}
                dispatch={dispatch}
                column={column}
                setColumns={setColumns}
                columns={columns}
                setDrawerOpen={setDrawerOpen}
                tasksList={tasksList}
                setTasksList={setTasksList}

                // onClick={() => {
                //   dispatch(getCurrentTask(task.id));;
                //   setDrawerOpen(true);
                // }}
              />
            </div>
          )
      )}
      </div>
      <NewTask addTask={addNewTask} />
    </div>
  )
}

export default SimpleKanbanList
