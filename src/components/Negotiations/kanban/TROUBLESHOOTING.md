# Solución de Problemas - Drag & Drop Kanban

## 🚨 Error: "Cannot read properties of undefined (reading 'data')"

### Problema
El error ocurre en la librería `@formkit/drag-and-drop` cuando intenta acceder a una propiedad `data` que es `undefined` en la función `handleParentDrop`.

### Causas Posibles
1. **Configuración incorrecta del drag and drop**
2. **Datos no inicializados correctamente**
3. **Conflicto entre múltiples instancias de drag and drop**
4. **Versión incompatible de la librería**

## 🔧 Soluciones Implementadas

### 1. Validaciones Robustas
```typescript
// En KanbanBoard.tsx
onDragend(data) {
  if (data && typeof data === 'object') {
    try {
      // Procesar datos
    } catch (error) {
      console.error("❌ Error en onDragend:", error)
    }
  } else {
    console.warn("⚠️ Data inválida:", data)
  }
}
```

### 2. Componente SimpleKanbanList
Se creó una versión simplificada que usa drag and drop nativo del navegador:

```typescript
// SimpleKanbanList.tsx
const SimpleKanbanList = (props) => {
  return (
    <SimpleDragDrop onDragEnd={handleDragDrop}>
      {tasks.map(task => (
        <div
          draggable
          data-task-id={task.id}
          data-task-title={task.title}
        >
          <TaskCard task={task} />
        </div>
      ))}
    </SimpleDragDrop>
  )
}
```

### 3. Hook Simplificado
```typescript
// useKanbanDragDrop.ts
const handleDragEnd = useCallback(async (data, column, store, columns) => {
  try {
    const dragDropInfo = getDragDropInfo(data, column, store, columns)
    if (dragDropInfo) {
      return dragDropInfo
    }
  } catch (error) {
    console.error("❌ Error en handleDragEnd:", error)
    return null
  }
}, [getDragDropInfo])
```

## 🛠️ Pasos para Solucionar

### Paso 1: Verificar Dependencias
```bash
npm list @formkit/drag-and-drop
```

### Paso 2: Actualizar a Versión Estable
```bash
npm install @formkit/drag-and-drop@latest
```

### Paso 3: Limpiar Cache
```bash
npm run dev -- --clear
```

### Paso 4: Verificar Configuración
```typescript
// Configuración mínima recomendada
const [ref, items, setItems] = useDragAndDrop(initialItems, {
  plugins: [animations()],
  draggable: el => el.classList.contains('draggable'),
  onDragend(data) {
    if (data && data.dragged && data.dropped) {
      // Procesar
    }
  }
})
```

## 🔍 Debugging

### 1. Console Logs
```typescript
// console.log("🎯 Data:", data)
// console.log("📋 Column:", column)
// console.log("📊 Store:", store)
```

### 2. Componente DebugInfo
```typescript
<DebugInfo 
  store={kanbanStore}
  columns={columns}
  tasks={tasks}
/>
```

### 3. Validaciones Paso a Paso
```typescript
// Verificar cada paso
if (!data) return null
if (!data.dragged) return null
if (!data.dropped) return null
if (!store.tasks) return null
```

## 🚀 Alternativas

### Opción 1: Drag and Drop Nativo
```typescript
const handleDragStart = (e) => {
  e.dataTransfer.setData('text/plain', taskId)
}

const handleDrop = (e) => {
  const taskId = e.dataTransfer.getData('text/plain')
  // Procesar
}
```

### Opción 2: Librería Alternativa
```bash
npm install react-beautiful-dnd
```

### Opción 3: Implementación Manual
```typescript
const [isDragging, setIsDragging] = useState(false)
const [dragData, setDragData] = useState(null)

const handleDragStart = (e) => {
  setIsDragging(true)
  setDragData({ id: e.target.dataset.id })
}
```

## 📋 Checklist de Verificación

- [ ] Dependencias actualizadas
- [ ] Cache limpiado
- [ ] Validaciones implementadas
- [ ] Console logs agregados
- [ ] Componente debug activo
- [ ] Manejo de errores implementado
- [ ] Datos inicializados correctamente

## 🎯 Información Capturada

Cuando funcione correctamente, deberías ver:

```
🎯 Drag ended tasklist: {dragged: {...}, dropped: {...}}
📊 Información completa del drag and drop:
🎯 Task arrastrado: {id: 123, title: "Empresa ABC", ...}
📤 Columna de origen: {id: 1, title: "Nuevas", ...}
📥 Columna de destino: {id: 2, title: "En Progreso", ...}
📍 Índice origen: 0
📍 Índice destino: 2
```

## 📞 Soporte

Si el problema persiste:

1. **Revisar console logs** para identificar el punto exacto del error
2. **Verificar datos iniciales** en el componente DebugInfo
3. **Probar con datos de ejemplo** para aislar el problema
4. **Considerar migrar** a drag and drop nativo si es necesario

## 🔄 Rollback

Si necesitas volver a la versión anterior:

```typescript
// En KanbanBoard.tsx
import KanbanList from './KanbanList' // En lugar de SimpleKanbanList

// Y restaurar la configuración original del drag and drop
```
