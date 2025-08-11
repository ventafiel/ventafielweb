import { useState, useCallback, useRef, useEffect } from 'react'

type SimpleDragDropProps = {
  children: React.ReactNode
  onDragEnd?: (dragInfo: any) => void
  className?: string
  columnId?: number
  columnTitle?: string
}

const SimpleDragDrop = ({ children, onDragEnd, className, columnId, columnTitle }: SimpleDragDropProps) => {
  const [isDragging, setIsDragging] = useState(false)
  const [dragData, setDragData] = useState<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Función para manejar el inicio del drag
  // const handleDragStart = useCallback((e: React.DragEvent) => {
  //   console.log("🎯 Drag start detected")
  //   setIsDragging(true)

  //   const element = e.currentTarget as HTMLElement
  //   const taskId = element.getAttribute('data-task-id')
  //   const taskTitle = element.getAttribute('data-task-title')

  //   console.log("🎯 Task ID:", taskId, "Task Title:", taskTitle)

  //   if (taskId && taskTitle) {
  //     setDragData({
  //       id: taskId,
  //       title: taskTitle,
  //       element: element,
  //       sourceColumnId: columnId,
  //       sourceColumnTitle: columnTitle
  //     })
  //   }

  //   e.dataTransfer.effectAllowed = 'move'
  //   e.dataTransfer.setData('text/plain', taskId || '')
  //   e.dataTransfer.setData('application/json', JSON.stringify({
  //     taskId,
  //     taskTitle,
  //     sourceColumnId: columnId,
  //     sourceColumnTitle: columnTitle
  //   }))
  // }, [columnId, columnTitle])

  // Función para manejar el fin del drag
  // const handleDragEnd = useCallback((e: React.DragEvent) => {
  //   console.log("🎯 Drag end detected")
  //   setIsDragging(false)
  //   setDragData(null)
  // }, [])

  // Función para manejar el drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  // Función para manejar el drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()

    // console.log("🎯 Drop detected")
    setIsDragging(false)

    try {
      // Intentar obtener datos del dataTransfer
      const jsonData = e.dataTransfer.getData('application/json')
      let dragInfo = null

      if (jsonData) {
        const parsedData = JSON.parse(jsonData)

        dragInfo = {
          draggedTask: {
            id: parseInt(parsedData.taskId),
            title: parsedData.taskTitle
          },
          sourceColumn: {
            id: parseInt(parsedData.sourceColumnId || '0'),
            title: parsedData.sourceColumnTitle || ''
          },
          targetColumn: {
            id: parseInt(columnId?.toString() || '0'),
            title: columnTitle || ''
          },
          sourceIndex: 0,
          targetIndex: 0
        }
      } else if (dragData) {
        // Fallback a dragData si no hay datos en dataTransfer
        dragInfo = {
          draggedTask: {
            id: parseInt(dragData.id),
            title: dragData.title
          },
          sourceColumn: {
            id: parseInt(dragData.sourceColumnId || '0'),
            title: dragData.sourceColumnTitle || ''
          },
          targetColumn: {
            id: parseInt(columnId?.toString() || '0'),
            title: columnTitle || ''
          },
          sourceIndex: 0,
          targetIndex: 0
        }
      }

      if (dragInfo && onDragEnd) {

        // console.log("🎯 Simple drag and drop info:", dragInfo)
        onDragEnd(dragInfo)
      }
    } catch (error) {
      console.error("❌ Error processing drop:", error)
    }

    setDragData(null)
  }, [dragData, onDragEnd, columnId, columnTitle])

  // Agregar event listeners a los elementos draggable
  useEffect(() => {
    const container = containerRef.current

    if (!container) return

    const draggableElements = container.querySelectorAll('[draggable="true"]')

    draggableElements.forEach(element => {
      element.addEventListener('dragstart', (e) => {
        const target = e.target as HTMLElement
        const taskId = target.getAttribute('data-task-id')
        const taskTitle = target.getAttribute('data-task-title')

        // console.log("🎯 Native dragstart:", taskId, taskTitle)

        if (taskId && taskTitle) {
          setDragData({
            id: taskId,
            title: taskTitle,
            element: target,
            sourceColumnId: columnId,
            sourceColumnTitle: columnTitle
          })
        }
      })
    })

    return () => {
      draggableElements.forEach(element => {
        element.removeEventListener('dragstart', () => {})
      })
    }
  }, [columnId, columnTitle])

  return (
    <div
      ref={containerRef}
      className={className}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      data-column-id={columnId}
      data-column-title={columnTitle}
      style={{
        minHeight: '200px',
        border: isDragging ? '2px dashed #1976d2' : '1px solid transparent',
        borderRadius: '8px',
        padding: '8px',
        transition: 'all 0.2s ease',
        backgroundColor: isDragging ? 'rgba(25, 118, 210, 0.1)' : 'transparent'
      }}
    >
      {children}
    </div>
  )
}

export default SimpleDragDrop
