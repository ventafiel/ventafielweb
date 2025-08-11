# Sistema de Drag and Drop para Kanban

## 📋 Descripción

Este sistema captura automáticamente toda la información relevante cuando un usuario arrastra y suelta una tarjeta (task) entre columnas en el tablero Kanban.

## 🎯 Información Capturada

### Datos del Task Arrastrado
- **ID del task**: Identificador único de la tarea
- **Título del task**: Nombre de la tarea
- **Datos completos del task**: Toda la información de la tarea (badges, attachments, comments, assigned users, etc.)

### Datos de las Columnas
- **Columna de origen**: 
  - ID de la columna
  - Título de la columna
  - Índice donde estaba el task
- **Columna de destino**:
  - ID de la columna
  - Título de la columna
  - Índice donde se soltó el task

### Metadatos
- **Timestamp**: Fecha y hora exacta del movimiento
- **User Agent**: Información del navegador
- **IP Address**: Dirección IP del usuario (si está disponible)

## 🚀 Cómo Funciona

### 1. Hook Personalizado (`useKanbanDragDrop`)

```typescript
import { useKanbanDragDrop } from '@/hooks/useKanbanDragDrop'

const { handleDragEnd, getMovementHistory } = useKanbanDragDrop()
```

### 2. En el Componente KanbanList

```typescript
const [tasksListRef, tasksList, setTasksList] = useDragAndDrop(tasks, {
  group: 'tasksList',
  plugins: [animations()],
  draggable: el => el.classList.contains('item-draggable'),
  onDragend(data) {
    // Usar el hook personalizado para manejar el drag and drop
    handleDragEnd(data, column, store, columns)
  },
})
```

### 3. API Endpoint

El sistema hace una llamada POST a `/api/kanban/update-task-position` con toda la información del movimiento.

## 📊 Estructura de Datos

### DragDropInfo
```typescript
type DragDropInfo = {
  draggedTask: TaskType
  sourceColumn: ColumnType
  targetColumn: ColumnType
  sourceIndex: number
  targetIndex: number
}
```

### Payload enviado a la API
```typescript
{
  taskId: number,
  taskTitle: string,
  sourceColumnId: number,
  sourceColumnTitle: string,
  targetColumnId: number,
  targetColumnTitle: string,
  sourceIndex: number,
  targetIndex: number,
  timestamp: string,
  taskData: TaskType
}
```

## 💾 Base de Datos

### Tabla de Movimientos (ejemplo)
```sql
CREATE TABLE task_movements (
  id BIGINT PRIMARY KEY,
  task_id INT NOT NULL,
  task_title VARCHAR(255),
  source_column_id INT,
  source_column_title VARCHAR(255),
  target_column_id INT,
  target_column_title VARCHAR(255),
  source_index INT,
  target_index INT,
  timestamp TIMESTAMP,
  task_data JSON,
  user_id VARCHAR(255),
  session_id VARCHAR(255),
  user_agent TEXT,
  ip_address VARCHAR(45)
);
```

### Tabla de Tasks (actualización)
```sql
ALTER TABLE tasks ADD COLUMN column_id INT;
ALTER TABLE tasks ADD COLUMN position INT;
ALTER TABLE tasks ADD COLUMN updated_at TIMESTAMP;
```

## 🔧 Implementación en Base de Datos

### 1. Actualizar la posición del task
```sql
UPDATE tasks 
SET column_id = ?, position = ?, updated_at = NOW()
WHERE id = ?;
```

### 2. Registrar el movimiento
```sql
INSERT INTO task_movements (
  task_id, task_title, source_column_id, source_column_title,
  target_column_id, target_column_title, source_index, target_index,
  timestamp, task_data, user_id, session_id, user_agent, ip_address
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
```

## 📈 Casos de Uso

### 1. Auditoría
- Rastrear todos los movimientos de tasks
- Identificar patrones de flujo de trabajo
- Detectar bottlenecks en el proceso

### 2. Analytics
- Tiempo promedio en cada columna
- Frecuencia de movimientos
- Tasks más movidos
- Usuarios más activos

### 3. Notificaciones
- Notificar a otros usuarios sobre cambios
- Alertas cuando un task se mueve a ciertas columnas
- Recordatorios de tasks estancados

### 4. Automatización
- Triggers automáticos basados en movimientos
- Integración con sistemas externos
- Workflows automáticos

## 🎨 Componentes Adicionales

### DragDropHistory
Componente para mostrar el historial de movimientos:

```typescript
import DragDropHistory from './DragDropHistory'

// En tu componente
<DragDropHistory />
```

## 🔍 Debugging

### Console Logs
El sistema genera logs detallados en la consola:

```
🎯 Drag ended tasklist: {dragged: {...}, dropped: {...}}
📋 Columna actual (destino): {id: 2, title: "In Progress", ...}
📊 Información completa del drag and drop:
🎯 Task arrastrado: {id: 123, title: "Implementar login", ...}
📤 Columna de origen: {id: 1, title: "To Do", ...}
📥 Columna de destino: {id: 2, title: "In Progress", ...}
📍 Índice origen: 0
📍 Índice destino: 2
✅ Información del drag and drop guardada en la base de datos
```

## 🛠️ Personalización

### Agregar campos adicionales
```typescript
// En el hook useKanbanDragDrop
const saveDragDropToDatabase = async (dragDropInfo: DragDropInfo) => {
  const payload = {
    ...dragDropInfo,
    // Campos adicionales
    projectId: currentProject.id,
    sprintId: currentSprint.id,
    priority: dragDropInfo.draggedTask.priority,
    estimatedHours: dragDropInfo.draggedTask.estimatedHours,
  }
  // ... resto del código
}
```

### Validaciones personalizadas
```typescript
const handleDragEnd = async (data, column, store, columns) => {
  const dragDropInfo = getDragDropInfo(data, column, store, columns)
  
  if (dragDropInfo) {
    // Validaciones personalizadas
    if (dragDropInfo.targetColumn.title === 'Done' && !dragDropInfo.draggedTask.assigned) {
      alert('No se puede mover a Done sin asignar')
      return
    }
    
    // Continuar con el guardado
    await saveDragDropToDatabase(dragDropInfo)
  }
}
```

## 📝 Notas Importantes

1. **Performance**: El sistema está optimizado para no afectar la experiencia del usuario
2. **Error Handling**: Maneja errores de red y base de datos gracefully
3. **Offline Support**: Considera implementar cola de movimientos para cuando no hay conexión
4. **Security**: Valida y sanitiza todos los datos antes de guardar
5. **Scalability**: Considera usar eventos/mensajes para alta concurrencia
