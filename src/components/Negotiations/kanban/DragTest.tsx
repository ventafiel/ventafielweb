import { useState } from 'react'
import { Card, CardContent, Typography, Box } from '@mui/material'

const DragTest = () => {
  const [dragInfo, setDragInfo] = useState<any>(null)

  const handleDragDrop = (info: any) => {

    // console.log("🎯 Test drag drop:", info)
    setDragInfo(info)
  }

  return (
    <div style={{ display: 'flex', gap: '20px', padding: '20px' }}>
      {/* Columna 1 */}
      <div style={{
        border: '1px solid #ccc',
        padding: '10px',
        minHeight: '200px',
        minWidth: '200px'
      }}>
        <Typography variant="h6">Columna 1</Typography>

        <div
          draggable={true}
          data-task-id="1"
          data-task-title="Task 1"
          style={{
            border: '1px solid #ddd',
            padding: '10px',
            margin: '10px 0',
            cursor: 'grab',
            backgroundColor: '#f5f5f5'
          }}
          onDragStart={(e) => {

            // console.log("🎯 Drag start test")
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('application/json', JSON.stringify({
              taskId: 1,
              taskTitle: "Task 1",
              sourceColumnId: 1,
              sourceColumnTitle: "Columna 1"
            }))
          }}
        >
          Task 1
        </div>

        <div
          draggable={true}
          data-task-id="2"
          data-task-title="Task 2"
          style={{
            border: '1px solid #ddd',
            padding: '10px',
            margin: '10px 0',
            cursor: 'grab',
            backgroundColor: '#f5f5f5'
          }}
          onDragStart={(e) => {

            // console.log("🎯 Drag start test")
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('application/json', JSON.stringify({
              taskId: 2,
              taskTitle: "Task 2",
              sourceColumnId: 1,
              sourceColumnTitle: "Columna 1"
            }))
          }}
        >
          Task 2
        </div>
      </div>

      {/* Columna 2 */}
      <div
        style={{
          border: '1px solid #ccc',
          padding: '10px',
          minHeight: '200px',
          minWidth: '200px'
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'move'
        }}
        onDrop={(e) => {
          e.preventDefault()

          // console.log("🎯 Drop test")

          try {
            const jsonData = e.dataTransfer.getData('application/json')

            if (jsonData) {
              const parsedData = JSON.parse(jsonData)

              const info = {
                draggedTask: {
                  id: parseInt(parsedData.taskId),
                  title: parsedData.taskTitle
                },
                sourceColumn: {
                  id: parseInt(parsedData.sourceColumnId),
                  title: parsedData.sourceColumnTitle
                },
                targetColumn: {
                  id: 2,
                  title: "Columna 2"
                },
                sourceIndex: 0,
                targetIndex: 0
              }

              handleDragDrop(info)
            }
          } catch (error) {
            console.error("❌ Error in test drop:", error)
          }
        }}
      >
        <Typography variant="h6">Columna 2</Typography>
        <Typography variant="body2" color="text.secondary">
          Drop zone
        </Typography>
      </div>

      {/* Info Panel */}
      <Card style={{ minWidth: '300px' }}>
        <CardContent>
          <Typography variant="h6">Drag & Drop Info</Typography>
          {dragInfo ? (
            <Box mt={2}>
              <Typography variant="body2">
                <strong>Task:</strong> {dragInfo.draggedTask.title} (ID: {dragInfo.draggedTask.id})
              </Typography>
              <Typography variant="body2">
                <strong>From:</strong> {dragInfo.sourceColumn.title}
              </Typography>
              <Typography variant="body2">
                <strong>To:</strong> {dragInfo.targetColumn.title}
              </Typography>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Arrastra un task para ver la información
            </Typography>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default DragTest
