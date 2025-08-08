import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable,type DropResult } from '@hello-pangea/dnd';
import CustomChip from '@core/components/mui/Chip';
import CustomAvatar from '@core/components/mui/Avatar';
import CustomTextField from '@core/components/mui/TextField';
import { Box, Paper, Card, CardContent, Grid, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

// import type { ThemeColor } from '@core/types';
import { useSelector, useDispatch } from 'react-redux';
import {type RootState } from '@/redux-store';
import { addTask, updateColumnTaskIds } from '@/redux-store/slices/kanban';

const KanbanBoard: React.FC = () => {
  const dispatch = useDispatch();
  const kanban = useSelector((state: RootState) => state.kanbanReducer);
  const [newTasks, setNewTasks] = useState<{ [key: number]: string }>({});

  // Drag and drop entre columnas
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination } = result;

    if (source.droppableId === destination.droppableId) {
      // Mismo columna: reordenar
      const column = kanban.columns.find(col => col.id.toString() === source.droppableId);

      if (!column) return;
      const newTaskIds = Array.from(column.taskIds);
      const [removed] = newTaskIds.splice(source.index, 1);

      newTaskIds.splice(destination.index, 0, removed);
      dispatch(updateColumnTaskIds({ id: column.id, tasksList: newTaskIds.map(id => kanban.tasks.find(t => t.id === id)).filter(Boolean) }));
    } else {
      // Entre columnas
      const sourceColumn = kanban.columns.find(col => col.id.toString() === source.droppableId);
      const destColumn = kanban.columns.find(col => col.id.toString() === destination.droppableId);

      if (!sourceColumn || !destColumn) return;
      const sourceTaskIds = Array.from(sourceColumn.taskIds);
      const destTaskIds = Array.from(destColumn.taskIds);
      const [removed] = sourceTaskIds.splice(source.index, 1);

      destTaskIds.splice(destination.index, 0, removed);
      dispatch(updateColumnTaskIds({ id: sourceColumn.id, tasksList: sourceTaskIds.map(id => kanban.tasks.find(t => t.id === id)).filter(Boolean) }));
      dispatch(updateColumnTaskIds({ id: destColumn.id, tasksList: destTaskIds.map(id => kanban.tasks.find(t => t.id === id)).filter(Boolean) }));
    }
  };

  // Manejar input de nueva tarea
  const handleInputChange = (columnId: number, value: string) => {
    setNewTasks({ ...newTasks, [columnId]: value });
  };

  // Agregar nueva tarea
  const handleAddTask = (columnId: number) => {
    const value = newTasks[columnId]?.trim();

    if (!value) return;
    dispatch(addTask({ columnId, title: value }));
    setNewTasks({ ...newTasks, [columnId]: '' });
  };

  return (
    <Box className="w-full p-4">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Kanban Board</h2>
      <DragDropContext onDragEnd={onDragEnd}>
        <Grid container spacing={4}>
          {kanban.columns.map(column => (
            <Grid item xs={12} md={4} key={column.id}>
              <Paper elevation={3} className="bg-white rounded-lg shadow-md flex flex-col min-h-[500px] p-0">
                <div className="flex items-center justify-between px-4 pt-4 pb-2">
                  <CustomChip
                    label={column.title}
                    color="primary"
                    variant="filled"
                    className="font-semibold text-base"
                  />
                </div>
                <div className="px-4 pb-2 flex items-center gap-2">
                  <CustomTextField
                    value={newTasks[column.id] || ''}
                    onChange={e => handleInputChange(column.id, e.target.value)}
                    placeholder="Nueva tarea..."
                    size="small"
                    fullWidth
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddTask(column.id);
                    }}
                  />
                  <IconButton
                    color="primary"
                    size="small"
                    aria-label="Agregar"
                    onClick={() => handleAddTask(column.id)}
                  >
                    <AddIcon fontSize="small" />
                  </IconButton>
                </div>
                <Droppable droppableId={column.id.toString()}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 px-4 pb-4 pt-2 transition-colors duration-200 min-h-[350px] rounded-b-lg ${snapshot.isDraggingOver ? 'bg-blue-50' : ''}`}
                    >
                      {column.taskIds.map((taskId, index) => {
                        const item = kanban.tasks.find(t => t.id === taskId);

                        if (!item) return null;

                        return (
                          <Draggable key={item.id} draggableId={item.id.toString()} index={index}>
                            {(provided, snapshot) => (
                              <Card
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`mb-3 shadow-sm border border-gray-100 ${snapshot.isDragging ? 'ring-2 ring-primary-500' : ''}`}
                                sx={{ background: '#fff' }}
                              >
                                <CardContent className="flex items-center gap-3 py-3 px-2">
                                  <CustomAvatar
                                    color="primary"
                                    skin="light"
                                    size={36}
                                  >
                                    {item.title.charAt(0).toUpperCase()}
                                  </CustomAvatar>
                                  <span className="text-gray-800 text-base font-medium truncate">
                                    {item.title}
                                  </span>
                                </CardContent>
                              </Card>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </DragDropContext>
    </Box>
  );
};

export default KanbanBoard;
