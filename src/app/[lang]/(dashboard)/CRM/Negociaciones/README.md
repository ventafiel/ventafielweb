# Página de Negociaciones - Sistema de Drag & Drop

## 📋 Descripción

Esta página implementa un tablero Kanban completo para gestionar negociaciones con funcionalidades avanzadas de drag and drop que capturan automáticamente toda la información relevante.

## 🎯 Información Capturada

### Para Cards (Negociaciones)
- **ID del card**: `dealsId` de la negociación
- **Título del card**: `companyName` de la empresa
- **Columna de origen**: ID y título de la columna donde estaba
- **Columna de destino**: ID y título de la columna donde se soltó
- **Índices de posición**: Antes y después del movimiento
- **Timestamp**: Fecha y hora exacta del movimiento

### Para Columnas (Fases)
- **ID de columna arrastrada**: ID de la fase movida
- **ID de columna destino**: ID de la fase donde se soltó
- **Posiciones**: Índices de origen y destino
- **Timestamp**: Fecha y hora del movimiento

## 🚀 Cómo Funciona

### 1. Carga de Datos
```typescript
// Los datos se cargan desde la API
const GetNegotiationsList = async () => {
  await GetNegotiations().then((data: NegotiationType[]) => {
    fn_setColumns(data);
    fn_setNegotiationsToTasks(data);
    fn_setKanbanData();
  })
}
```

### 2. Drag and Drop de Cards
```typescript
// En KanbanList.tsx
onDragend(data) {
  const result = handleDragEnd(data, column, store, columns)
  
  // Notificar al componente padre
  if (onCardDragDrop && result) {
    onCardDragDrop(result)
  }
}
```

### 3. Drag and Drop de Columnas
```typescript
// En KanbanBoard.tsx
onDragend(data) {
  const result = handleColumnDragEnd(data)
  
  // Capturar información para mostrar en tiempo real
  if (data && 'dragged' in data && 'dropped' in data) {
    setLastColumnDrag({
      draggedColumnId: parseInt(draggedData.dragged.id),
      targetColumnId: parseInt(draggedData.dropped.id),
      sourceIndex: draggedData.dragged.index,
      targetIndex: draggedData.dropped.index,
      timestamp: new Date().toISOString()
    })
  }
}
```

## 📊 Estructura de Datos

### NegotiationType
```typescript
type NegotiationType = {
  dealsId: number,           // ID único de la negociación
  phaseId: number,           // ID de la fase/columna
  dealDescription: string,   // Descripción del deal
  companyName: string,       // Nombre de la empresa
  productName: string,       // Nombre del producto
  totalAmount: number,       // Monto total
  // ... más campos
}
```

### Información Capturada en Console
```
🎯 Drag ended tasklist: {dragged: {...}, dropped: {...}}
📋 Columna actual (destino): {id: 2, title: "En Progreso", ...}
📊 Información completa del drag and drop:
🎯 Task arrastrado: {id: 123, title: "Empresa ABC", ...}
📤 Columna de origen: {id: 1, title: "Nuevas", ...}
📥 Columna de destino: {id: 2, title: "En Progreso", ...}
📍 Índice origen: 0
📍 Índice destino: 2
✅ Información del drag and drop guardada en la base de datos
```

## 🎨 Componentes Visuales

### DragDropInfo
Muestra información en tiempo real sobre los movimientos:

```typescript
<DragDropInfo 
  lastCardDrag={lastCardDrag}
  lastColumnDrag={lastColumnDrag}
/>
```

**Características:**
- Aparece automáticamente cuando hay un movimiento
- Se oculta después de 5 segundos
- Muestra información detallada del card y columna movidos
- Posición fija en la esquina superior derecha

## 💾 Endpoints de API

### Para Cards
- **POST** `/api/kanban/update-task-position`
- **GET** `/api/kanban/update-task-position` (historial)

### Para Columnas
- **POST** `/api/kanban/update-column-position`
- **GET** `/api/kanban/update-column-position` (historial)

## 🔧 Configuración de Base de Datos

### Tabla de Movimientos de Cards
```sql
CREATE TABLE negotiation_movements (
  id BIGINT PRIMARY KEY,
  deals_id INT NOT NULL,
  company_name VARCHAR(255),
  source_phase_id INT,
  source_phase_title VARCHAR(255),
  target_phase_id INT,
  target_phase_title VARCHAR(255),
  source_index INT,
  target_index INT,
  timestamp TIMESTAMP,
  negotiation_data JSON,
  user_id VARCHAR(255),
  session_id VARCHAR(255)
);
```

### Tabla de Movimientos de Columnas
```sql
CREATE TABLE phase_movements (
  id BIGINT PRIMARY KEY,
  dragged_phase_id INT,
  target_phase_id INT,
  source_index INT,
  target_index INT,
  timestamp TIMESTAMP,
  user_id VARCHAR(255),
  session_id VARCHAR(255)
);
```

## 📈 Casos de Uso

### 1. Seguimiento de Negociaciones
- Rastrear el progreso de cada negociación
- Identificar cuellos de botella en el proceso
- Analizar tiempos promedio en cada fase

### 2. Analytics de Ventas
- Frecuencia de movimientos entre fases
- Negociaciones más activas
- Rendimiento por vendedor

### 3. Auditoría
- Historial completo de movimientos
- Quién movió qué y cuándo
- Cumplimiento de procesos

### 4. Notificaciones
- Alertas cuando una negociación se mueve a ciertas fases
- Notificaciones a otros usuarios sobre cambios
- Recordatorios de negociaciones estancadas

## 🛠️ Personalización

### Agregar Validaciones
```typescript
const handleDragEnd = async (data, column, store, columns) => {
  const dragDropInfo = getDragDropInfo(data, column, store, columns)
  
  if (dragDropInfo) {
    // Validaciones personalizadas
    if (dragDropInfo.targetColumn.title === 'Cerradas' && 
        dragDropInfo.draggedTask.totalAmount < 1000) {
      alert('No se puede mover a Cerradas sin monto mínimo')
      return
    }
    
    // Continuar con el guardado
    await saveDragDropToDatabase(dragDropInfo)
  }
}
```

### Agregar Campos Adicionales
```typescript
const saveDragDropToDatabase = async (dragDropInfo: DragDropInfo) => {
  const payload = {
    ...dragDropInfo,
    // Campos adicionales específicos de negociaciones
    salesPersonId: currentUser.id,
    dealValue: dragDropInfo.draggedTask.totalAmount,
    currency: dragDropInfo.draggedTask.currency,
    expectedCloseDate: dragDropInfo.draggedTask.finalDate,
  }
  // ... resto del código
}
```

## 🔍 Debugging

### Console Logs Detallados
El sistema genera logs completos en la consola del navegador:

```
🎯 Drag ended tasklist: {dragged: {...}, dropped: {...}}
📋 Columna actual (destino): {id: 2, title: "En Progreso", ...}
📊 Información completa del drag and drop:
🎯 Task arrastrado: {id: 123, title: "Empresa ABC", ...}
📤 Columna de origen: {id: 1, title: "Nuevas", ...}
📥 Columna de destino: {id: 2, title: "En Progreso", ...}
📍 Índice origen: 0
📍 Índice destino: 2
✅ Información del drag and drop guardada en la base de datos
```

### Componente de Información Visual
El componente `DragDropInfo` muestra información en tiempo real sobre los movimientos realizados.

## 📝 Notas Importantes

1. **Performance**: El sistema está optimizado para manejar grandes volúmenes de negociaciones
2. **Error Handling**: Maneja errores de red y base de datos gracefully
3. **Offline Support**: Considera implementar cola de movimientos para cuando no hay conexión
4. **Security**: Valida y sanitiza todos los datos antes de guardar
5. **Scalability**: Considera usar eventos/mensajes para alta concurrencia
6. **Data Integrity**: Mantiene consistencia entre el estado local y la base de datos
