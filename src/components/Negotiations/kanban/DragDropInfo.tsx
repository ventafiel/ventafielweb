import { useState, useEffect } from 'react'
import { Card, CardContent, Typography, Chip, Box, Divider } from '@mui/material'

type DragDropInfoProps = {
  lastCardDrag?: {
    draggedTaskId: number
    draggedTaskTitle: string
    sourceColumnId: number
    sourceColumnTitle: string
    targetColumnId: number
    targetColumnTitle: string
    timestamp: string
  }
  lastColumnDrag?: {
    draggedColumnId: number
    targetColumnId: number
    sourceIndex: number
    targetIndex: number
    timestamp: string
  }
}

const DragDropInfo = ({ lastCardDrag, lastColumnDrag }: DragDropInfoProps) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (lastCardDrag || lastColumnDrag) {
      setIsVisible(true)
      const timer = setTimeout(() => setIsVisible(false), 5000) // Ocultar después de 5 segundos

      return () => clearTimeout(timer)
    }
  }, [lastCardDrag, lastColumnDrag])

  if (!isVisible) return null

  return (
    <Card
      sx={{
        position: 'fixed',
        top: 20,
        right: 20,
        zIndex: 9999,
        minWidth: 300,
        backgroundColor: 'background.paper',
        boxShadow: 3
      }}
    >
      <CardContent>
        <Typography variant="h6" gutterBottom>
          📊 Información de Drag & Drop
        </Typography>

        {lastCardDrag && (
          <Box mb={2}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              🎯 Último Card Movido
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <Chip
                label={`ID: ${lastCardDrag.draggedTaskId}`}
                size="small"
                variant="outlined"
              />
              <Typography variant="body2">
                <strong>Task:</strong> {lastCardDrag.draggedTaskTitle}
              </Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <Chip
                  label={lastCardDrag.sourceColumnTitle}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
                <span>→</span>
                <Chip
                  label={lastCardDrag.targetColumnTitle}
                  size="small"
                  color="success"
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                ⏰ {new Date(lastCardDrag.timestamp).toLocaleString()}
              </Typography>
            </Box>
          </Box>
        )}

        {lastColumnDrag && (
          <Box>
            {lastCardDrag && <Divider sx={{ my: 1 }} />}
            <Typography variant="subtitle2" color="secondary" gutterBottom>
              📋 Última Columna Movida
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <Typography variant="body2">
                <strong>Columna ID:</strong> {lastColumnDrag.draggedColumnId}
              </Typography>
              <Typography variant="body2">
                <strong>Posición:</strong> {lastColumnDrag.sourceIndex} → {lastColumnDrag.targetIndex}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                ⏰ {new Date(lastColumnDrag.timestamp).toLocaleString()}
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default DragDropInfo
