import type { ColumnType, NegotiationType, TaskType } from '@/types/apps/kanbanTypes'

export const filterNegotiations = (
  negotiations: NegotiationType[],
  sellerId: number,
  search: string
): NegotiationType[] => {
  const query = search.toLowerCase()

  return negotiations.filter(negotiation =>
    (sellerId <= 0 || Number(negotiation.sellerId) === sellerId) &&
    (!query || negotiation.companyName?.toLowerCase().includes(query))
  )
}

export const negotiationsToTasks = (negotiations: NegotiationType[]): TaskType[] => {
  const tasksById = new Map<number, TaskType>()

  for (const negotiation of negotiations) {
    tasksById.set(negotiation.dealsId, {
      id: negotiation.dealsId,
      title: negotiation.companyName,
      description: negotiation.dealDescription,
      PlanPrice: negotiation.totalAmount,
      badgeText: [negotiation.productName, String(negotiation.totalAmount ?? 0)],
      attachments: 0,
      comments: 0,
      assigned: [{ src: negotiation.salesPersonPhoto, name: negotiation.salesPersonName }],
      dueDate: new Date(negotiation.finalDate),
      phaseId: negotiation.phaseId,
      appStatus: negotiation.appStatusProspect
    })
  }

  return Array.from(tasksById.values())
}

export const populateKanbanColumns = (columns: ColumnType[], tasks: TaskType[]): ColumnType[] => {
  const taskIdsByPhase = new Map(columns.map(column => [column.id, [] as number[]]))

  for (const task of tasks) {
    if (task.phaseId !== undefined) taskIdsByPhase.get(task.phaseId)?.push(task.id)
  }

  return columns.map(column => ({ ...column, taskIds: taskIdsByPhase.get(column.id) ?? [] }))
}

export const indexColumnTasks = (columns: ColumnType[], tasks: TaskType[]): Map<number, TaskType[]> => {
  const tasksById = new Map(tasks.map(task => [task.id, task]))

  return new Map(columns.map(column => [
    column.id,
    column.taskIds.map(id => tasksById.get(id)).filter((task): task is TaskType => task !== undefined)
  ]))
}
