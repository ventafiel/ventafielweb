import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { ColumnType, NegotiationType } from '../src/types/apps/kanbanTypes'
import {
  filterNegotiations,
  indexColumnTasks,
  negotiationsToTasks,
  populateKanbanColumns
} from '../src/components/Negotiations/kanban/kanbanData'

const columns: ColumnType[] = [
  { id: 1, title: 'Nueva', taskIds: [], color: 'secondary', icon: 'tabler-plus' },
  { id: 2, title: 'Presentadas', taskIds: [] }
]

const negotiation = (changes: Partial<NegotiationType> = {}): NegotiationType => ({
  dealsId: 1,
  companyName: 'Example Company',
  dealDescription: 'Example negotiation',
  totalAmount: 4000,
  productName: 'VentaFiel',
  salesPersonName: 'Example Seller',
  salesPersonPhoto: '/avatar.png',
  initialDate: '2026-04-15T12:00:00',
  finalDate: '2026-11-20T12:00:00',
  phaseId: 1,
  sellerId: 9,
  appStatusProspect: 1,
  ...changes
} as NegotiationType)

test('seller and case-insensitive search preserve server results from earlier creation years', () => {
  const items = [
    negotiation(),
    negotiation({ dealsId: 2, sellerId: 10 }),
    negotiation({ dealsId: 3, initialDate: '2025-04-15T12:00:00' }),
    negotiation({ dealsId: 4, companyName: 'Another Company' })
  ]

  assert.deepEqual(filterNegotiations(items, 9, 'EXAMPLE').map(item => item.dealsId), [1, 3])
  assert.equal(filterNegotiations(items, 0, '').length, 4)
  assert.equal(filterNegotiations(items, 9, 'no match').length, 0)
})

test('all phases receive their server-returned cards, regardless of creation year', () => {
  const phaseIds = [1, 2, 3, 4, 9, 10, 11, 12, 13, 5, 6, 7, 8]
  const allColumns = phaseIds.map(id => ({ id, title: 'Phase ' + id, taskIds: [] }))
  const serverResults = phaseIds.map((phaseId, index) => negotiation({
    dealsId: index + 1,
    phaseId,
    initialDate: index === 0 ? '2026-04-15T12:00:00' : '2025-04-15T12:00:00',
    finalDate: '2026-11-20T12:00:00'
  }))
  const visibleTasks = negotiationsToTasks(filterNegotiations(serverResults, 9, ''))
  const populated = populateKanbanColumns(allColumns, visibleTasks)
  const indexed = indexColumnTasks(populated, visibleTasks)

  assert.equal(visibleTasks.length, serverResults.length)
  assert.deepEqual(populated.map(column => column.taskIds), phaseIds.map((_, index) => [index + 1]))

  for (const column of populated) {
    assert.equal(indexed.get(column.id)?.length, 1)
    assert.equal(indexed.get(column.id)?.[0].phaseId, column.id)
  }
})

test('searching and clearing the search restores cards in every populated phase', () => {
  const allColumns = [...columns, { id: 3, title: 'Cotizadas', taskIds: [] }]
  const serverResults = [
    negotiation(),
    negotiation({ dealsId: 2, phaseId: 2, companyName: 'Presented Company', initialDate: '2025-04-15T12:00:00' }),
    negotiation({ dealsId: 3, phaseId: 3, companyName: 'Quoted Company', initialDate: '2024-04-15T12:00:00' })
  ]
  const searchTasks = negotiationsToTasks(filterNegotiations(serverResults, 9, 'Quoted'))
  const searchColumns = populateKanbanColumns(allColumns, searchTasks)
  const restoredTasks = negotiationsToTasks(filterNegotiations(serverResults, 9, ''))
  const restoredColumns = populateKanbanColumns(searchColumns, restoredTasks)

  assert.deepEqual(searchColumns.map(column => column.taskIds), [[], [], [3]])
  assert.deepEqual(restoredColumns.map(column => column.taskIds), [[1], [2], [3]])
})

test('cards retain the fields needed for editing and app-status badges', () => {
  const [task] = negotiationsToTasks([negotiation()])

  assert.equal(task.id, 1)
  assert.equal(task.title, 'Example Company')
  assert.equal(task.description, 'Example negotiation')
  assert.equal(task.PlanPrice, 4000)
  assert.deepEqual(task.badgeText, ['VentaFiel', '4000'])
  assert.equal(task.appStatus, 1)
  assert.equal(task.dueDate?.getTime(), new Date('2026-11-20T12:00:00').getTime())
})

test('a refreshed negotiation replaces its old amount and phase without duplicate cards', () => {
  const original = negotiation()
  const updated = negotiation({ phaseId: 2, totalAmount: 7000, dealDescription: 'Updated' })
  const tasks = negotiationsToTasks([original, updated])
  const result = populateKanbanColumns(columns, tasks)

  assert.equal(tasks.length, 1)
  assert.equal(tasks[0].description, 'Updated')
  assert.equal(tasks[0].PlanPrice, 7000)
  assert.deepEqual(result.map(column => column.taskIds), [[], [1]])
  assert.deepEqual(columns[0].taskIds, [])
  assert.equal(result[0].color, 'secondary')
})

test('filtering to zero results clears every column, including previously populated columns', () => {
  const populated = populateKanbanColumns(columns, negotiationsToTasks([negotiation()]))
  const cleared = populateKanbanColumns(populated, [])

  assert.deepEqual(cleared.map(column => column.taskIds), [[], []])
  assert.deepEqual(Array.from(indexColumnTasks(cleared, []).values()), [[], []])
})

test('phases loaded after negotiations receive their existing cards', () => {
  const tasks = negotiationsToTasks([negotiation({ phaseId: 3 })])

  assert.deepEqual(populateKanbanColumns([], tasks), [])
  assert.deepEqual(populateKanbanColumns([{ id: 3, title: 'Cotizadas', taskIds: [] }], tasks)[0].taskIds, [1])
})

test('column lookups preserve membership and order, omit deleted cards and ignore missing IDs', () => {
  const tasks = negotiationsToTasks([negotiation(), negotiation({ dealsId: 2, totalAmount: 7000 })])
  const movedColumns = [
    { ...columns[0], taskIds: [] },
    { ...columns[1], taskIds: [2, 1, 999] }
  ]
  const indexed = indexColumnTasks(movedColumns, tasks)

  assert.deepEqual(indexed.get(1), [])
  assert.deepEqual(indexed.get(2)?.map(task => task.id), [2, 1])
  assert.equal(indexed.get(2)?.reduce((amount, task) => amount + (task.PlanPrice ?? 0), 0), 11000)
  assert.deepEqual(indexColumnTasks(movedColumns, tasks.filter(task => task.id !== 1)).get(2)?.map(task => task.id), [2])
})
