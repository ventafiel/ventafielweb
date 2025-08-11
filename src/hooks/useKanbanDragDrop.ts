import { useCallback } from 'react'
import type { TaskType, ColumnType, KanbanType } from '@/types/apps/kanbanTypes'

// Tipo para la información del drag and drop
export type DragDropInfo = {
  draggedTask: TaskType
  sourceColumn: ColumnType
  targetColumn: ColumnType
  sourceIndex: number
  targetIndex: number
}

// Tipo para la respuesta de la API
export type DragDropResponse = {
  success: boolean
  message: string
  data?: {
    taskId: number
    newColumnId: number
    newPosition: number
    movementId: number
  }
  error?: string
}

export const useKanbanDragDrop = () => {
  // Función para guardar en base de datos
  const saveDragDropToDatabase = useCallback(async (dragDropInfo: DragDropInfo): Promise<DragDropResponse> => {
    try {
      const response = await fetch('/api/kanban/update-task-position', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taskId: dragDropInfo.draggedTask.id,
          taskTitle: dragDropInfo.draggedTask.title,
          sourceColumnId: dragDropInfo.sourceColumn.id,
          sourceColumnTitle: dragDropInfo.sourceColumn.title,
          targetColumnId: dragDropInfo.targetColumn.id,
          targetColumnTitle: dragDropInfo.targetColumn.title,
          sourceIndex: dragDropInfo.sourceIndex,
          targetIndex: dragDropInfo.targetIndex,
          timestamp: new Date().toISOString(),
          taskData: dragDropInfo.draggedTask
        })
      })

      const result = await response.json()

      if (response.ok) {
        // console.log('✅ Información del drag and drop guardada en la base de datos')
        // console.log('Resultado:', result)
        return result
      } else {
        console.error('❌ Error al guardar en la base de datos')

        return result
      }
    } catch (error) {
      console.error('❌ Error en la petición:', error)

      return {
        success: false,
        message: 'Error en la petición',
        error: error instanceof Error ? error.message : 'Error desconocido'
      }
    }
  }, [])

  // Función para obtener información del drag and drop
  const getDragDropInfo = useCallback((
    data: any,
    column: ColumnType,
    store: KanbanType,
    columns: ColumnType[]
  ): DragDropInfo | null => {
    // console.log("🔍 Debugging getDragDropInfo:")
    // console.log("Data:", data)
    // console.log("Column:", column)
    // console.log("Store tasks:", store?.tasks || [])
    // console.log("Columns:", columns)
    
    // Validaciones básicas
    if (!data) {
      console.warn("⚠️ Data es null o undefined")

      return null
    }
    
    if (!data.dragged || !data.dropped) {
      console.warn("⚠️ Data incompleta - falta dragged o dropped:", data)

      return null
    }

    if (!store?.tasks || store.tasks.length === 0) {
      console.warn("⚠️ No hay tasks en el store")

      return null
    }

    const draggedTaskId = parseInt(data.dragged.id)

    // console.log("🎯 Dragged task ID:", draggedTaskId)
    
    if (isNaN(draggedTaskId)) {
      console.warn("⚠️ ID del task no es un número válido:", data.dragged.id)

      return null
    }
    
    const draggedTask = store.tasks.find(task => task.id === draggedTaskId)

    // console.log("🎯 Found dragged task:", draggedTask)
    
    if (!draggedTask) {
      console.warn("⚠️ No se encontró el task con ID:", draggedTaskId)

      // console.log("📋 Tasks disponibles:", store.tasks.map(t => ({ id: t.id, title: t.title })))
      
      return null
    }

    // Encontrar la columna de origen (donde estaba el task antes)
    const sourceColumn = columns.find(col => 
      col.taskIds && col.taskIds.includes(draggedTaskId) && col.id !== column.id
    ) || column
    
    // console.log("📤 Source column:", sourceColumn)
    
    // Obtener índices
    const sourceIndex = sourceColumn.taskIds ? sourceColumn.taskIds.indexOf(draggedTaskId) : -1
    const targetIndex = column.taskIds ? column.taskIds.indexOf(draggedTaskId) : -1
    
    // console.log("📍 Source index:", sourceIndex, "Target index:", targetIndex)
    
    const result = {
      draggedTask,
      sourceColumn,
      targetColumn: column,
      sourceIndex,
      targetIndex
    }
    
    // console.log("✅ DragDropInfo result:", result)

    return result
  }, [])

  // Función para manejar el evento onDragend
  const handleDragEnd = useCallback(async (
    data: any,
    column: ColumnType,
    store: KanbanType,
    columns: ColumnType[]
  ) => {

    // console.log("🎯 Drag ended tasklist: ", data)
    // console.log("📋 Columna actual (destino): ", column)
    
    try {
      const dragDropInfo = getDragDropInfo(data, column, store, columns)
      
      if (dragDropInfo) {

        // console.log("📊 Información completa del drag and drop:")
        // console.log("🎯 Task arrastrado:", dragDropInfo.draggedTask)
        // console.log("📤 Columna de origen:", dragDropInfo.sourceColumn)
        // console.log("📥 Columna de destino:", dragDropInfo.targetColumn)
        // console.log("📍 Índice origen:", dragDropInfo.sourceIndex)
        // console.log("📍 Índice destino:", dragDropInfo.targetIndex)
        
        // Guardar en base de datos (opcional, comentado para evitar errores)
        // const result = await saveDragDropToDatabase(dragDropInfo)
        
        return dragDropInfo // Retornar la información del drag and drop
      } else {
        console.warn("⚠️ No se pudo obtener información del drag and drop")

        return null
      }
    } catch (error) {
      console.error("❌ Error en handleDragEnd:", error)

      return null
    }
  }, [getDragDropInfo])

  // Función para obtener el historial de movimientos
  const getMovementHistory = useCallback(async (taskId?: number, limit: number = 50) => {
    try {
      const params = new URLSearchParams()

      if (taskId) params.append('taskId', taskId.toString())
      params.append('limit', limit.toString())
      
      const response = await fetch(`/api/kanban/update-task-position?${params}`)
      const result = await response.json()
      
      if (response.ok) {
        return result
      } else {
        console.error('❌ Error al obtener historial de movimientos')

        return result
      }
    } catch (error) {
      console.error('❌ Error en la petición del historial:', error)
      
      return {
        success: false,
        message: 'Error al obtener el historial',
        error: error instanceof Error ? error.message : 'Error desconocido'
      }
    }
  }, [])

  return {
    saveDragDropToDatabase,
    getDragDropInfo,
    handleDragEnd,
    getMovementHistory
  }
}
