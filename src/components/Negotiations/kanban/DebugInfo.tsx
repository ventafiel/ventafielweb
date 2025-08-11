import { Card, CardContent, Typography, Box } from '@mui/material'

type DebugInfoProps = {
  store: any
  columns: any[]
  tasks: any[]
}

const DebugInfo = ({ store, columns, tasks }: DebugInfoProps) => {
  return (
    <Card sx={{ position: 'fixed', bottom: 20, left: 20, zIndex: 9999, maxWidth: 400, maxHeight: 300, overflow: 'auto' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          🐛 Debug Info
        </Typography>

        <Box mb={2}>
          <Typography variant="subtitle2" color="primary">
            📋 Store Tasks ({store?.tasks?.length || 0})
          </Typography>
          <Typography variant="body2" fontSize="0.8rem">
            {store?.tasks?.slice(0, 3).map((task: any) => (
              <div key={task.id}>ID: {task.id}, Title: {task.title}</div>
            ))}
            {store?.tasks?.length > 3 && <div>... y {store.tasks.length - 3} más</div>}
          </Typography>
        </Box>

        <Box mb={2}>
          <Typography variant="subtitle2" color="secondary">
            📊 Columns ({columns?.length || 0})
          </Typography>
          <Typography variant="body2" fontSize="0.8rem">
            {columns?.map((col: any) => (
              <div key={col.id}>ID: {col.id}, Title: {col.title}, Tasks: {col.taskIds?.length || 0}</div>
            ))}
          </Typography>
        </Box>

        <Box>
          <Typography variant="subtitle2" color="success.main">
            🎯 Current Tasks ({tasks?.length || 0})
          </Typography>
          <Typography variant="body2" fontSize="0.8rem">
            {tasks?.slice(0, 3).map((task: any) => (
              <div key={task.id}>ID: {task.id}, Title: {task.title}</div>
            ))}
            {tasks?.length > 3 && <div>... y {tasks.length - 3} más</div>}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}

export default DebugInfo
