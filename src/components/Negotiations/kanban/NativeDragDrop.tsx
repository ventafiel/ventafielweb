import { useState, useCallback } from 'react'

type NativeDragDropProps = {
  children: React.ReactNode
  onDragEnd?: (dragInfo: any) => void
  className?: string
  columnId?: number
  columnTitle?: string
}

const NativeDragDrop = ({ children, onDragEnd, className, columnId, columnTitle }: NativeDragDropProps) => {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    // console.log("🎯 Drop detected in column:", columnId, columnTitle)

    try {
      // Obtener datos del drag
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
            id: parseInt(columnId?.toString() || '0'),
            title: columnTitle || ''
          },
          sourceIndex: 0,
          targetIndex: 0
        }

        // console.log("🎯 Native drag and drop info:", dragInfo)

        if (onDragEnd) {
          onDragEnd(dragInfo)
        }
      } else {
        console.warn("⚠️ No se encontraron datos en el drop")
      }
    } catch (error) {
      console.error("❌ Error processing drop:", error)
    }
  }, [onDragEnd, columnId, columnTitle])

  return (
    <div
      className={className}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        minHeight: '200px',
        border: isDragOver ? '2px dashed #1976d2' : '1px solid transparent',
        borderRadius: '8px',
        padding: '8px',
        transition: 'all 0.2s ease',
        backgroundColor: isDragOver ? 'rgba(25, 118, 210, 0.1)' : 'transparent'
      }}
    >
      {children}
    </div>
  )
}

export default NativeDragDrop
