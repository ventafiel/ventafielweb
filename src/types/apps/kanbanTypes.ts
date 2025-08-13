export type TaskType = {
  id: number
  title: string
  description?: string
  PlanPrice?: number
  badgeText?: string[]
  attachments?: number
  comments?: number
  assigned?: { src: string; name: string }[]
  image?: string
  dueDate?: Date
  phaseId?: number
}

export type ColumnType = {
  id: number
  title: string
  taskIds: number[]
  color?: "primary" | "secondary" | "error" | "warning" | "info" | "success"
  icon?: string
}

export type KanbanType = {
  columns: ColumnType[]
  tasks: TaskType[]
  currentTaskId?: number
}
