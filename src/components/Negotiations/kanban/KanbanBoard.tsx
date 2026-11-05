'use client'

// React Imports
import type { RefObject } from 'react'
import { useEffect, useState } from 'react'

// Third-party imports
// import { useDragAndDrop } from '@formkit/drag-and-drop/react'
// import { animations } from '@formkit/drag-and-drop'
import { Card, CardContent } from '@mui/material'

import { useDispatch, useSelector } from 'react-redux'

import { useAtom, useSetAtom } from 'jotai'
import { negotiationsAtom } from '@/atoms/negotiationsAtom'

// Type Imports
import type { RootState } from '@/redux-store'

import type { KanbanType, NegotiationType, ColumnType } from '@/types/apps/kanbanTypes'

// Slice Imports
import { addColumn, updateColumns } from '@/redux-store/slices/kanban'

// Component Imports
// import KanbanList from './KanbanList'

import SimpleKanbanList from './SimpleKanbanList'
import NewColumn from './NewColumn'
import KanbanDrawer from './KanbanDrawer'
import DragDropInfo from './DragDropInfo'
import KanbanFilters from './KanbanFilters'

import KanbanCards from './KanbanCards'

// import DebugInfo from './DebugInfo'

// Hook Imports
// import { useKanbanColumnDragDrop } from '@/hooks/useKanbanColumnDragDrop'

// api requests import
import type { TaskType } from '../../../types/apps/kanbanTypes';
import { GetNegotiations, updateNegotiationPhase } from '@/libs/CRMApi/NegotiationsRequests'
import { sellerListAtom } from '@/atoms/sellerAtom'
import {PhasesAtom,PhasesColumnsAtom} from '@/components/CRM/Negociaciones/Navigation'
import {
  isSupervisorUser,
  isOverdueCloseDate,
  OVERDUE_CREATE_MSG
} from '@/utils/negotiationPermissions'
import Alert from '@mui/material/Alert'
import type {Phases} from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'


const KanbanBoard = () => {
  // Get logged-in user from localStorage
  const getLoggedInSellerId = () => {
    try {
      const values = JSON.parse(localStorage.getItem('Values') || '{}')
      
      // Return the sellerId of the logged-in user (typically a vendor/seller ID)
      return values?.sellerId ?? 0
    } catch {
      return 0
    }
  }

  // State
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const [negotiationsToTasks, setNegotiationsToTasks] = useState<TaskType[]>([])

  // const [negotiationsToTasksFixed, setNegotiationsToTasksFixed] = useState<TaskType[]>([])
  const [KanbanData, setKanbanData] = useState<KanbanType>({ columns: [], tasks: [] })
  const [lastCardDrag, setLastCardDrag] = useState<any>(null)
  const [lastColumnDrag /*, setLastColumnDrag*/] = useState<any>(null)
  const [negotiationList, setNegotiationList] = useState<NegotiationType[]>([])
  const [negotiationListFiltered, setNegotiationListFiltered] = useState<NegotiationType[]>([])
  const [selectedSellerId, setSelectedSellerId] = useState<string | number | null>(() => getLoggedInSellerId())
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [globalSearchValue, setGlobalSearchValue] = useState<string | number | null>(null)
  const [whatsTheFormFor, setWhatsTheFormFor] = useState<string>("create")
  const [, setSellerList] = useAtom(sellerListAtom)

  // Hooks
  const kanbanStore = useSelector((state: RootState) => state.kanbanReducer)
  const dispatch = useDispatch()
  const setNegotiations = useSetAtom(negotiationsAtom)
  const [nPhases] = useAtom<Phases[]>(PhasesAtom)
  const [nPhasesColumns, /*setnPhasesColumns*/] = useAtom<ColumnType[]>(PhasesColumnsAtom)

  // const { handleColumnDragEnd } = useKanbanColumnDragDrop()

  // Simplificar el drag and drop de columnas temporalmente
  const [columns, setColumns] = useState<ColumnType[]>(nPhasesColumns)
  const boardRef = { current: null } as RefObject<HTMLDivElement>




  // Add New Column
  const addNewColumn = (title: string) => {
    const maxId = Math.max(...kanbanStore.columns.map(column => column.id))

    dispatch(addColumn(title))
    setColumns([...columns, { id: maxId + 1, title, taskIds: [] }])
  }

  // To get the current task for the drawer
  const currentTask = negotiationsToTasks?.find(task => task.id === kanbanStore.currentTaskId)

  const currentNegotiation = negotiationList?.find(neg => neg.dealsId === kanbanStore.currentTaskId)

  useEffect(() => {
    SetInitialColumns();
    GetNegotiationsList();
  }, [])

  const SetInitialColumns = () => {
    const phasesFromAtom = nPhases;

    const initialColumns: ColumnType[] = phasesFromAtom.map(phase => {
      const columnsInFakeDb =  kanbanStore.columns.find(col => col.id === phase.Id)

      return ({
      id: phase.Id,
      title: phase.Name,
      color: columnsInFakeDb !== null && columnsInFakeDb !== undefined ? columnsInFakeDb.color : undefined,
      icon: columnsInFakeDb !== null && columnsInFakeDb !== undefined ? columnsInFakeDb.icon : undefined,
      taskIds: []

    })
  })

    setColumns(initialColumns);
  }

  // useEffect(() => {
  //   if(!drawerOpen){

  //     GetNegotiationsList();
  //   }
  // }, [drawerOpen])

  // useEffect(() => {
  //   console.log("columns: ", columns)
  // }, [columns])

  useEffect(() => {

    if ((negotiationsToTasks?.length ?? 0) > 0) {

      fn_setKanbanData();
    }
  }, [negotiationsToTasks])

  // useEffect(() => {
  //   console.log("KanbanData: ", KanbanData)
  // }, [KanbanData])

  useEffect(() => {
    setKanbanToInitialState();

    const negotiation = negotiationList
    let negotiationFiltered = negotiation

    // console.log("Negotiation List:", negotiationFiltered);

    negotiationFiltered = negotiation.filter(item => {
      let matchesYear = true;
      let matchesSearch = true;
      let matchesSeller = true;

      if (selectedYear != null && selectedYear > 0) {
        matchesYear = new Date(item.initialDate).getFullYear() === selectedYear;
      }

      if (globalSearchValue !== null && globalSearchValue !== '' && typeof globalSearchValue !== 'undefined') {
        matchesSearch = item.companyName?.toLowerCase().includes(globalSearchValue.toString().toLowerCase());
      }

      if (!isNaN(Number(selectedSellerId)) && Number(selectedSellerId) > 0) {
        matchesSeller = item.sellerId == Number(selectedSellerId);
      }

      return matchesYear && matchesSearch && matchesSeller;
    })

    // if ((!isNaN(Number(selectedSellerId)) && Number(selectedSellerId) > 0) || (selectedYear != null && selectedYear > 0) ) {
    //   console.log("Filtering by Seller ID:", selectedSellerId);
    //   negotiationFiltered = negotiation.filter(item => (item.sellerId == Number(selectedSellerId)) && new Date(item.initialDate).getFullYear() === selectedYear)
    // }

    // if (selectedYear != null && selectedYear > 0 ) {
    //   negotiationFiltered = negotiationFiltered.filter(item => new Date(item.initialDate).getFullYear() === selectedYear)
    // }

    // if (globalSearchValue != '' || globalSearchValue != null) {
    //   negotiationFiltered = negotiationFiltered.filter(item => item.companyName.toLowerCase().includes(globalSearchValue.toString().toLowerCase() ?? ''))
    // }

    // console.log("Filtered Negotiation List:", negotiationFiltered);

    setNegotiationListFiltered(negotiationFiltered);

  }, [selectedSellerId, selectedYear, globalSearchValue, negotiationList])

  useEffect(() => {
    setNewKanbanData(negotiationListFiltered);



  }, [negotiationListFiltered])

  const setNewKanbanData = (negotiationFiltered: NegotiationType[]) => {
    //setNegotiationList(negotiationFiltered);
    fn_setColumns(negotiationFiltered);
    fn_setNegotiationsToTasks(negotiationFiltered);
    fn_setKanbanData();
  }

  // useEffect(() => {
  //   GetNegotiationsList();
  // },[selectedSellerId, selectedYear/*, globalSearchValue*/])

  const GetNegotiationsList = async () => {
    const params = {
      SellerId: selectedSellerId ?? 0,
      Year: selectedYear ?? new Date().getFullYear(),
    }

    await GetNegotiations(params).then((data: NegotiationType[]) => {
      // Handle the fetched data
      //  console.log('Fetched Negotiations:', data);

      setNegotiationList(data);
      setNegotiations(data);

      // Guardar relación dealId -> sellerId en atom y en localStorage para búsquedas en diálogos
      const sellerMap = (data || [])
        .map((item: any) => ({
          dealId: Number(item.dealsId),
          sellerId: Number(item.sellerId)
        }))

      setSellerList(sellerMap)

      try {
        localStorage.setItem('sellerListByDeal', JSON.stringify(sellerMap))
      } catch { }

      fn_setColumns(data);
      fn_setNegotiationsToTasks(data);
      fn_setKanbanData();
    })
  }

  const fn_setColumns = (data: NegotiationType[]) => {

    data.forEach((negotiation: NegotiationType) => {
      setColumns(prevColumns =>
        prevColumns.map(column => {
          if (column.id === negotiation.phaseId && !column.taskIds.includes(negotiation.dealsId)) {
            return {
              ...column,
              taskIds: [...column.taskIds, negotiation.dealsId]
            }
          }

          return column;
        })
      );

    })
  }

  const fn_setNegotiationsToTasks = (data: NegotiationType[]) => {
    data.forEach((negotiation: NegotiationType) => {


      // setNegotiationsToTasks(prevState => [...(prevState ?? []), ...kanbanStore.tasks])

      const NewTask: TaskType = {
        id: negotiation.dealsId,
        title: negotiation.companyName,
        description: negotiation.dealDescription,
        PlanPrice: negotiation.totalAmount,
        badgeText: [negotiation.productName, negotiation.totalAmount.toString()],
        attachments: 0,
        comments: 0,
        assigned: [
          { src: negotiation.salesPersonPhoto, name: negotiation.salesPersonName },

        ],
        dueDate: new Date(negotiation.finalDate),
        phaseId: negotiation.phaseId,
        appStatus: negotiation.appStatusProspect,
      }

      // setNegotiationsToTasks(prevState => [...(prevState ?? []), NewTask])

      // setNegotiationsToTasksFixed(prevState => {
      //   if (!prevState?.some(task => task.id === NewTask.id)) {
      //     return [...(prevState ?? []), NewTask]
      //   }

      //   return prevState;
      // })

      setNegotiationsToTasks(prevState => {
        if (!prevState?.some(task => task.id === NewTask.id)) {
          return [...(prevState ?? []), NewTask]
        }

        return prevState;
      })

    })

  }

  const fn_setKanbanData = () => {
    const newKanbanData: KanbanType = {
      columns: columns,
      tasks: negotiationsToTasks || []
    }

    setKanbanData(prev => ({ ...prev, ...newKanbanData }));
  }

  // Update Columns on Drag and Drop
  useEffect(() => {
    if (columns !== kanbanStore.columns) dispatch(updateColumns(columns))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns])

  // useEffect(() => {
  //   console.log("drawerOpen:", drawerOpen)
  //   console.log("currentTask:", currentTask)
  // }, [drawerOpen, currentTask])

  // Función para capturar información del drag and drop de cards
  const handleCardDragDrop = async (dragInfo: any) => {
    if (
      dragInfo &&
      dragInfo.draggedTask &&
      dragInfo.sourceColumn &&
      dragInfo.targetColumn &&
      dragInfo.sourceColumn.id !== dragInfo.targetColumn.id
    ) {
      setLastCardDrag({
        draggedTaskId: dragInfo.draggedTask.id,
        draggedTaskTitle: dragInfo.draggedTask.title,
        sourceColumnId: dragInfo.sourceColumn.id,
        sourceColumnTitle: dragInfo.sourceColumn.title,
        targetColumnId: dragInfo.targetColumn.id,
        targetColumnTitle: dragInfo.targetColumn.title,
        timestamp: new Date().toISOString()
      });

      // Mover el taskId de la columna origen a la columna destino
      setColumns(prevColumns => {
        const sourceColIdx = prevColumns.findIndex(col => col.id === dragInfo.sourceColumn.id);
        const targetColIdx = prevColumns.findIndex(col => col.id === dragInfo.targetColumn.id);

        if (sourceColIdx === -1 || targetColIdx === -1) return prevColumns;

        const sourceCol = { ...prevColumns[sourceColIdx] };
        const targetCol = { ...prevColumns[targetColIdx] };

        // Remover el taskId de la columna origen
        sourceCol.taskIds = sourceCol.taskIds.filter(id => id !== dragInfo.draggedTask.id);

        // Agregar el taskId a la columna destino (al final)
        targetCol.taskIds = [...targetCol.taskIds, dragInfo.draggedTask.id];

        // Crear nuevo array de columnas actualizado
        const newColumns = [...prevColumns];

        newColumns[sourceColIdx] = sourceCol;
        newColumns[targetColIdx] = targetCol;

        return newColumns;
      });

      await updateNegotiationPhase({
        DealID: dragInfo.draggedTask.id,
        PhaseID: dragInfo.targetColumn.id
      })
    } else {
      console.warn('⚠️ Información incompleta del drag and drop:', dragInfo);
    }
  };

  const handleSellerSelected = (selectedSellerId: string) => {

    // console.log("Selected Seller ID:", selectedSellerId);
    setSelectedSellerId(selectedSellerId);
    GetNegotiationsList();
  }

  const onYearChanged = (newYear: number) => {

    // console.log("New Year Selected:", newYear);
    setSelectedYear(newYear);
    GetNegotiationsList();
  }

  const onGlobalSearchChanged = (value: (string | number)) => {

    // console.log("Global Search Value Changed:", value);
    setGlobalSearchValue(value);
  }

  const onDrawerOpened = (isOpen: boolean) => {
    if (isOpen && !isSupervisorUser()) {
      const hasOverdue = negotiationList.some(n => isOverdueCloseDate(n.finalDate))

      if (hasOverdue) {
        setAlert({ message: OVERDUE_CREATE_MSG, severity: 'warning' })
        setTimeout(() => setAlert(null), 4000)

        return
      }
    }

    if (isOpen) {
      setWhatsTheFormFor('create')
    }

    setDrawerOpen(isOpen);
  }

  const NegotiantionCreated = () => {
    GetNegotiationsList();
  }

  const openEditNegotiation = (isOpen: boolean) => {
    setDrawerOpen(isOpen)
    setWhatsTheFormFor("edit")
  }



  const setKanbanToInitialState = () => {
    setColumns(kanbanStore.columns);
    setNegotiationsToTasks([]);
    setKanbanData({ columns: [], tasks: [] })
  }

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Card>
        <CardContent>
          <KanbanCards columns={columns} tasks={KanbanData?.tasks} />
        </CardContent>
      </Card>
      <br />
      <Card>
        <CardContent>
          <KanbanFilters handleSellerSelected={handleSellerSelected} onYearChanged={onYearChanged} onGlobalSearchChanged={onGlobalSearchChanged} onDrawerOpened={onDrawerOpened} />

          <br />

          <div className='flex items-start gap-6 overflow-x-auto w-full'>
            {/* Horizontal scroller wrapper */}
            {/* <div className='overflow-x-auto w-full'> */}
            <div ref={boardRef as RefObject<HTMLDivElement>} className='flex gap-6 min-w-max'>
              {columns.map(column => (
                <SimpleKanbanList
                  key={column.id}
                  dispatch={dispatch}
                  column={column}
                  store={kanbanStore}
                  setDrawerOpen={openEditNegotiation}
                  columns={columns}
                  setColumns={setColumns}
                  currentTask={currentTask}
                  onCardDragDrop={handleCardDragDrop}
                  tasks={
                    column.taskIds
                      .map(taskId => KanbanData?.tasks?.find(task => task.id === taskId) as TaskType
                    /*|| kanbanStore.tasks.find(task => task.id === taskId) as TaskType*/)
                      .filter((task): task is TaskType => task !== undefined) //.slice(0,10)
                  }
                />
              ))}
              {/* </div> */}
            </div>
            <NewColumn addNewColumn={addNewColumn} />
            {/*currentTask &&*/ drawerOpen && (
              <KanbanDrawer
                task={whatsTheFormFor === 'edit' ? currentTask : undefined}
                currentNegotiation={whatsTheFormFor === 'edit' ? currentNegotiation : undefined}
                drawerOpen={drawerOpen}
                setDrawerOpen={setDrawerOpen}
                dispatch={dispatch}
                columns={columns}
                setColumns={setColumns}
                NegotiantionCreated={NegotiantionCreated}
                whatsFor={whatsTheFormFor}
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Componente para mostrar información del drag and drop */}
      <DragDropInfo
        lastCardDrag={lastCardDrag}
        lastColumnDrag={lastColumnDrag}
      />

      {/* Componente de debug temporal */}
      {/* <DebugInfo
        store={kanbanStore}
        columns={columns}
        tasks={KanbanData?.tasks || []}
      /> */}
    </>
  )
}

export default KanbanBoard
