import { useCallback } from 'react'

// Tipo para la información del drag and drop de columnas
export type ColumnDragDropInfo = {
  draggedColumnId: number
  targetColumnId: number
  sourceIndex: number
  targetIndex: number
}

// Tipo para la respuesta de la API
export type ColumnDragDropResponse = {
  success: boolean
  message: string
  data?: {
    draggedColumnId: number
    targetColumnId: number
    newPosition: number
    movementId: number
  }
  error?: string
}

export const useKanbanColumnDragDrop = () => {
  // Función para guardar en base de datos
  const saveColumnDragDropToDatabase = useCallback(async (columnDragInfo: ColumnDragDropInfo): Promise<ColumnDragDropResponse> => {
    try {
      const response = await fetch('/api/kanban/update-column-position', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...columnDragInfo,
          timestamp: new Date().toISOString()
        })
      })

      const result = await response.json()

      if (response.ok) {
        // console.log('✅ Información del drag and drop de columnas guardada en la base de datos')
        // console.log('Resultado:', result)
        return result
      } else {
        console.error('❌ Error al guardar drag and drop de columnas')

        return result
      }
    } catch (error) {
      console.error('❌ Error en la petición de columnas:', error)

      return {
        success: false,
        message: 'Error en la petición',
        error: error instanceof Error ? error.message : 'Error desconocido'
      }
    }
  }, [])

  // Función para obtener información del drag and drop de columnas
  const getColumnDragDropInfo = useCallback((
    data: any
  ): ColumnDragDropInfo | null => {
    if (!data || !data.dragged || !data.dropped) {
      return null
    }

    const draggedColumnId = parseInt(data.dragged.id)
    const targetColumnId = parseInt(data.dropped.id)
    
    return {
      draggedColumnId,
      targetColumnId,
      sourceIndex: data.dragged.index,
      targetIndex: data.dropped.index
    }
  }, [])

  // Función para manejar el evento onDragend de columnas
  const handleColumnDragEnd = useCallback(async (
    data: any
  ) => {
    // console.log("🎯 Drag ended columns: ", data)
    
    const columnDragInfo = getColumnDragDropInfo(data)
    
    if (columnDragInfo) {
      // console.log("📋 Información del drag and drop de columnas:")
      // console.log("🎯 Columna arrastrada ID:", columnDragInfo.draggedColumnId)
      // console.log("📥 Columna destino ID:", columnDragInfo.targetColumnId)
      // console.log("📍 Posición origen:", columnDragInfo.sourceIndex)
      // console.log("📍 Posición destino:", columnDragInfo.targetIndex)
      
      // Guardar en base de datos
      const result = await saveColumnDragDropToDatabase(columnDragInfo)
      
      // Aquí puedes agregar lógica adicional basada en el resultado
      if (result.success) {
        // Opcional: Mostrar notificación de éxito
        // console.log('✅ Movimiento de columna guardado exitosamente')
      } else {
        // Opcional: Mostrar notificación de error
        console.error('❌ Error al guardar el movimiento de columna:', result.message)
      }
      
      return result
    }
    
    return null
  }, [getColumnDragDropInfo, saveColumnDragDropToDatabase])

  // Función para obtener el historial de movimientos de columnas
  const getColumnMovementHistory = useCallback(async (columnId?: number, limit: number = 50) => {
    try {
      const params = new URLSearchParams()

      if (columnId) params.append('columnId', columnId.toString())
      params.append('limit', limit.toString())
      
      const response = await fetch(`/api/kanban/update-column-position?${params}`)
      const result = await response.json()
      
      if (response.ok) {
        return result
      } else {
        console.error('❌ Error al obtener historial de movimientos de columnas')

        return result
      }
    } catch (error) {
      console.error('❌ Error en la petición del historial de columnas:', error)
      
      return {
        success: false,
        message: 'Error al obtener el historial de movimientos de columnas',
        error: error instanceof Error ? error.message : 'Error desconocido'
      }
    }
  }, [])

  return {
    saveColumnDragDropToDatabase,
    getColumnDragDropInfo,
    handleColumnDragEnd,
    getColumnMovementHistory
  }
}
