import { useState, useEffect } from 'react'
import { Card, CardContent, Typography, List, ListItem, ListItemText, Chip /*, IconButton*/ } from '@mui/material'
import { useKanbanDragDrop } from '@/hooks/useKanbanDragDrop'

type MovementHistoryItem = {
  id: number
  taskId: number
  taskTitle: string
  sourceColumn: { id: number; title: string }
  targetColumn: { id: number; title: string }
  timestamp: string
}

const DragDropHistory = () => {
  const [history, setHistory] = useState<MovementHistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const { getMovementHistory } = useKanbanDragDrop()

  const loadHistory = async () => {
    setLoading(true)

    try {
      const result = await getMovementHistory()

      if (result.success && result.data) {
        setHistory(result.data)
      }
    } catch (error) {
      console.error('Error al cargar el historial:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getColumnColor = (columnTitle: string) => {
    const colors: { [key: string]: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info' } = {
      'To Do': 'primary',
      'In Progress': 'warning',
      'Done': 'success',
      'Review': 'info',
      'Backlog': 'secondary'
    }

    return colors[columnTitle] || 'default'
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          📊 Historial de Movimientos
        </Typography>

        {loading ? (
          <Typography>Cargando historial...</Typography>
        ) : (
          <List>
            {history.map((item) => (
              <ListItem key={item.id} divider>
                <ListItemText
                  primary={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Typography variant="subtitle1" component="span">
                        🎯 {item.taskTitle}
                      </Typography>
                      <Chip
                        label={`ID: ${item.taskId}`}
                        size="small"
                        variant="outlined"
                      />
                    </div>
                  }
                  secondary={
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <Chip
                          label={item.sourceColumn.title}
                          size="small"
                          color={getColumnColor(item.sourceColumn.title)}
                          variant="outlined"
                        />
                        <span>→</span>
                        <Chip
                          label={item.targetColumn.title}
                          size="small"
                          color={getColumnColor(item.targetColumn.title)}
                        />
                      </div>
                      <Typography variant="caption" color="text.secondary">
                        ⏰ {formatDate(item.timestamp)}
                      </Typography>
                    </div>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}

        {!loading && history.length === 0 && (
          <Typography variant="body2" color="text.secondary" align="center">
            No hay movimientos registrados aún
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

export default DragDropHistory
