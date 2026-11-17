'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import dynamic from 'next/dynamic'

import Alert from '@mui/material/Alert'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import LinearProgress from '@mui/material/LinearProgress'
import { useDispatch, useSelector } from 'react-redux'
import { useAtomValue, useSetAtom } from 'jotai'

import { negotiationsAtom } from '@/atoms/negotiationsAtom'
import { sellerListAtom } from '@/atoms/sellerAtom'
import { PhasesAtom } from '@/components/CRM/Negociaciones/Navigation'
import { GetNegotiations, updateNegotiationPhase } from '@/libs/CRMApi/NegotiationsRequests'
import type { RootState } from '@/redux-store'
import { addColumn, updateColumns } from '@/redux-store/slices/kanban'
import type { ColumnType, NegotiationType } from '@/types/apps/kanbanTypes'
import { isSupervisorUser, isOverdueCloseDate, OVERDUE_CREATE_MSG } from '@/utils/negotiationPermissions'

import SimpleKanbanList from './SimpleKanbanList'
import NewColumn from './NewColumn'
import DragDropInfo from './DragDropInfo'
import KanbanFilters from './KanbanFilters'
import KanbanCards from './KanbanCards'
import { filterNegotiations, indexColumnTasks, negotiationsToTasks, populateKanbanColumns } from './kanbanData'
import styles from './styles.module.css'

const KanbanDrawer = dynamic(() => import('./KanbanDrawer'))

const getLoggedInSellerId = (): number => {
  try {
    return Number(JSON.parse(localStorage.getItem('Values') || '{}')?.sellerId) || 0
  } catch {
    return 0
  }
}

const KanbanBoard = () => {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastCardDrag, setLastCardDrag] = useState<any>(null)
  const [negotiationList, setNegotiationList] = useState<NegotiationType[]>([])
  const [selectedSellerId, setSelectedSellerId] = useState(getLoggedInSellerId)
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear())
  const [globalSearchValue, setGlobalSearchValue] = useState('')
  const [whatsTheFormFor, setWhatsTheFormFor] = useState('create')
  const [refreshVersion, setRefreshVersion] = useState(0)

  const kanbanStore = useSelector((state: RootState) => state.kanbanReducer)
  const dispatch = useDispatch()
  const setNegotiations = useSetAtom(negotiationsAtom)
  const setSellerList = useSetAtom(sellerListAtom)
  const nPhases = useAtomValue(PhasesAtom)
  const [columns, setColumns] = useState<ColumnType[]>(() =>
    kanbanStore.columns.map(column => ({ ...column, taskIds: [] }))
  )
  const boardRef = useRef<HTMLDivElement>(null)

  const tasks = useMemo(() => negotiationsToTasks(negotiationList), [negotiationList])
  const tasksById = useMemo(() => new Map(tasks.map(task => [task.id, task])), [tasks])
  const currentTask = tasksById.get(kanbanStore.currentTaskId ?? 0)
  const currentNegotiation = useMemo(() =>
    negotiationList.find(negotiation => negotiation.dealsId === kanbanStore.currentTaskId),
    [negotiationList, kanbanStore.currentTaskId]
  )

  // The API filters the report year; creation dates may belong to earlier years.
  const filteredNegotiations = useMemo(() =>
    filterNegotiations(negotiationList, selectedSellerId, globalSearchValue),
    [negotiationList, selectedSellerId, globalSearchValue]
  )
  const filteredTasks = useMemo(() => {
    const visibleIds = new Set(filteredNegotiations.map(negotiation => negotiation.dealsId))

    return tasks.filter(task => visibleIds.has(task.id))
  }, [filteredNegotiations, tasks])
  const tasksByColumn = useMemo(() => indexColumnTasks(columns, filteredTasks), [columns, filteredTasks])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    setLoading(true)

    GetNegotiations({ SellerId: selectedSellerId, Year: selectedYear }, { signal: controller.signal })
      .then((response: NegotiationType[] | null) => {
        if (!active) return
        const data = response ?? []
        const sellerMap = data.map(item => ({ dealId: Number(item.dealsId), sellerId: Number(item.sellerId) }))

        setNegotiationList(data)
        setNegotiations(data)
        setSellerList(sellerMap)

        try {
          localStorage.setItem('sellerListByDeal', JSON.stringify(sellerMap))
        } catch { }
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error('Error loading negotiations:', error)
        setAlert({ message: 'No se pudieron cargar las negociaciones. Inténtalo de nuevo.', severity: 'error' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [selectedSellerId, selectedYear, refreshVersion, setNegotiations, setSellerList])

  // Phases can arrive after the board's negotiations on a first visit.
  useEffect(() => {
    if (nPhases.length === 0) return

    setColumns(previous => {
      const previousById = new Map(previous.map(column => [column.id, column]))

      return nPhases.filter(phase => phase.Id !== 0).map(phase => ({
        ...previousById.get(phase.Id),
        id: phase.Id,
        title: phase.Name,
        taskIds: previousById.get(phase.Id)?.taskIds ?? []
      }))
    })
  }, [nPhases])

  // Group all cards in one update instead of updating state once per card.
  useEffect(() => {
    setColumns(previous => populateKanbanColumns(previous, filteredTasks))
  }, [filteredTasks, nPhases])

  useEffect(() => {
    dispatch(updateColumns(columns))
  }, [columns, dispatch])

  const addNewColumn = (title: string) => {
    const maxId = Math.max(0, ...columns.map(column => column.id))

    dispatch(addColumn(title))
    setColumns(previous => [...previous, { id: maxId + 1, title, taskIds: [] }])
  }

  const handleCardDragDrop = async (dragInfo: any) => {
    if (!dragInfo?.draggedTask || !dragInfo.sourceColumn || !dragInfo.targetColumn ||
      dragInfo.sourceColumn.id === dragInfo.targetColumn.id) return

    const { draggedTask, sourceColumn, targetColumn } = dragInfo

    setLastCardDrag({
      draggedTaskId: draggedTask.id,
      draggedTaskTitle: draggedTask.title,
      sourceColumnId: sourceColumn.id,
      sourceColumnTitle: sourceColumn.title,
      targetColumnId: targetColumn.id,
      targetColumnTitle: targetColumn.title,
      timestamp: new Date().toISOString()
    })
    setNegotiationList(previous => previous.map(negotiation => negotiation.dealsId === draggedTask.id
      ? { ...negotiation, phaseId: targetColumn.id }
      : negotiation
    ))

    try {
      await updateNegotiationPhase({ DealID: draggedTask.id, PhaseID: targetColumn.id })
    } catch (error) {
      console.error('Error moving negotiation:', error)
      setNegotiationList(previous => previous.map(negotiation =>
        negotiation.dealsId === draggedTask.id && negotiation.phaseId === targetColumn.id
          ? { ...negotiation, phaseId: sourceColumn.id }
          : negotiation
      ))
      setAlert({ message: 'No se pudo cambiar la etapa de la negociación.', severity: 'error' })
    }
  }

  const handleSellerSelected = useCallback((sellerId: string) => {
    setSelectedSellerId(Number(sellerId) || 0)
  }, [])

  const onGlobalSearchChanged = useCallback((value: string | number) => {
    setGlobalSearchValue(String(value))
  }, [])

  const onDrawerOpened = (isOpen: boolean) => {
    if (isOpen && !isSupervisorUser() && negotiationList.some(negotiation => isOverdueCloseDate(negotiation.finalDate))) {
      setAlert({ message: OVERDUE_CREATE_MSG, severity: 'warning' })
      setTimeout(() => setAlert(null), 4000)

      return
    }

    if (isOpen) setWhatsTheFormFor('create')
    setDrawerOpen(isOpen)
  }

  const refreshNegotiations = useCallback(() => setRefreshVersion(previous => previous + 1), [])

  const onTaskDeleted = useCallback((taskId: number) => {
    setNegotiationList(previous => previous.filter(negotiation => negotiation.dealsId !== taskId))
  }, [])

  const openEditNegotiation = useCallback((isOpen: boolean) => {
    setDrawerOpen(isOpen)
    setWhatsTheFormFor('edit')
  }, [])

  return (
    <>
      {alert && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
          padding: '10px', display: 'flex', justifyContent: 'center', pointerEvents: 'none'
        }}>
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity} onClose={() => setAlert(null)}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Card>
        <CardContent>
          <KanbanCards columns={columns} tasks={filteredTasks} />
        </CardContent>
      </Card>
      <br />
      <Card aria-busy={loading}>
        {loading && <LinearProgress aria-label='Cargando negociaciones' />}
        <CardContent>
          <KanbanFilters
            handleSellerSelected={handleSellerSelected}
            onYearChanged={setSelectedYear}
            onGlobalSearchChanged={onGlobalSearchChanged}
            onDrawerOpened={onDrawerOpened}
          />
          <br />
          <div className={`flex items-start gap-6 overflow-x-auto w-full ${styles.scroll}`}>
            <div ref={boardRef} className='flex gap-6 min-w-max'>
              {columns.map(column => (
                <SimpleKanbanList
                  key={column.id}
                  dispatch={dispatch}
                  column={column}
                  store={kanbanStore}
                  setDrawerOpen={openEditNegotiation}
                  columns={columns}
                  setColumns={setColumns}
                  onCardDragDrop={handleCardDragDrop}
                  onTaskDeleted={onTaskDeleted}
                  tasks={tasksByColumn.get(column.id) ?? []}
                />
              ))}
            </div>
            <NewColumn addNewColumn={addNewColumn} />
            {drawerOpen && (
              <KanbanDrawer
                task={whatsTheFormFor === 'edit' ? currentTask : undefined}
                currentNegotiation={whatsTheFormFor === 'edit' ? currentNegotiation : undefined}
                drawerOpen={drawerOpen}
                setDrawerOpen={setDrawerOpen}
                dispatch={dispatch}
                columns={columns}
                setColumns={setColumns}
                NegotiantionCreated={refreshNegotiations}
                whatsFor={whatsTheFormFor}
              />
            )}
          </div>
        </CardContent>
      </Card>
      <DragDropInfo lastCardDrag={lastCardDrag} />
    </>
  )
}

export default KanbanBoard
