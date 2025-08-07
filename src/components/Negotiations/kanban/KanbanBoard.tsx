'use client'

// React Imports
import type { RefObject } from 'react'
import { useEffect, useState } from 'react'

// Third-party imports
import { useDragAndDrop } from '@formkit/drag-and-drop/react'
import { animations } from '@formkit/drag-and-drop'
import { useDispatch, useSelector } from 'react-redux'

// Type Imports
import type { RootState } from '@/redux-store'

import type { KanbanType } from '@/types/apps/kanbanTypes'

// Slice Imports
import { addColumn, updateColumns } from '@/redux-store/slices/kanban'

// Component Imports
import KanbanList from './KanbanList'
import NewColumn from './NewColumn'
import KanbanDrawer from './KanbanDrawer'

// api requests import
import type { TaskType } from '../../../types/apps/kanbanTypes';
import { GetNegotiations } from '@/libs/CRMApi/NegotiationsRequests'


type NegotiationType = {

  "dealsId": number,
  "cod_Vendor": null,
  "phaseDescription": null,
  "dealDescription": string,
  "phaseId": number,
  "typeUser": string,
  "contactName": string,
  "phaseName": null,
  "customerName": null,
  "contactCustomerName": string,
  "companyName": string,
  "customerCode": null,
  "contactDocument": string,
  "vatRegistrationNumberContact": string,
  "vatRegistrationNumberCustomer": null,
  "addressCustomer": null,
  "address2Customer": null,
  "cityCustomer": null,
  "addressContact": string,
  "address2Contact": string,
  "cityContact": string,
  "accountReceivableExecCustomer": null,
  "customerServiceExecCustomer": null,
  "customerServiceExecContact": string,
  "customerEmail": null,
  "contactEmail": string,
  "customerPhone": null,
  "contactPhone": string,
  "productID": number,
  "productName": string,
  "unitPrice": number,
  "quantity": number,
  "totalAmount": number,
  "currencyID": number,
  "initialDate": string,
  "daysLate": number,
  "finalDate": string,
  "lastUpdatedAt": string,
  "dayOnPhase": number,
  "sellerId": number,
  "calendarId": null,
  "salesPersonName": string,
  "salesPersonPhoto": string,
  "createdBy": number,
  "createdPersonName": string,
  "createdPersonPhoto": string,
  "supportSellerId": number,
  "supportSellerName": string,
  "supportSellerPhoto": string,
  "reason": null,
  "question1": null,
  "question2": null,
  "companyID": string,
  "clasificacion": string,
  "january": null,
  "february": null,
  "march": null,
  "april": null,
  "may": null,
  "june": null,
  "july": null,
  "august": null,
  "september": null,
  "october": null,
  "november": null,
  "december": null,
  "total": null,
  "navSalesPerson": boolean

}

const KanbanBoard = () => {
  // State
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [negotiationsToTasks, setNegotiationsToTasks] = useState<TaskType[]>()
  const [KanbanData, setKanbanData] = useState<KanbanType>()

  // Hooks
  const kanbanStore = useSelector((state: RootState) => state.kanbanReducer)
  const dispatch = useDispatch()

  const [boardRef, columns, setColumns] = useDragAndDrop(kanbanStore.columns, {
    plugins: [animations()],
    dragHandle: '.list-handle'
  })

  // Add New Column
  const addNewColumn = (title: string) => {
    const maxId = Math.max(...kanbanStore.columns.map(column => column.id))

    dispatch(addColumn(title))
    setColumns([...columns, { id: maxId + 1, title, taskIds: [] }])
  }

  // To get the current task for the drawer
  const currentTask = kanbanStore.tasks.find(task => task.id === kanbanStore.currentTaskId)

  useEffect(() => {
    GetNegotiationsList();
  }, [])

  // useEffect(() => {
  //   console.log("columns: ", columns)
  // }, [columns])

  useEffect(() => {
    // console.log("negotiationsToTasks: ", negotiationsToTasks)

    if ((negotiationsToTasks?.length ?? 0) > 0) {

      fn_setKanbanData();
    }
  }, [negotiationsToTasks])

  // useEffect(() => {
  //   console.log("KanbanData: ", KanbanData)
  // }, [KanbanData])



  const GetNegotiationsList = async () => {
    await GetNegotiations().then((data: NegotiationType[]) => {
      // Handle the fetched data
      // console.log('Fetched Negotiations:', data);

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
    // console.log("fn_setNegotiationsToTasks: ", data)
    data.forEach((negotiation: NegotiationType) => {

      // setNegotiationsToTasks(prevState => [...(prevState ?? []), ...kanbanStore.tasks])

      const NewTask: TaskType = {
        id: negotiation.dealsId,
        title: negotiation.companyName,
        badgeText: [negotiation.productName],
        attachments: 1,
        comments: 1,
        assigned: [
          { src: negotiation.createdPersonPhoto, name: negotiation.createdPersonName },

        ],
        dueDate: new Date(negotiation.finalDate)
      }

          // setNegotiationsToTasks(prevState => [...(prevState ?? []), NewTask])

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

  return (
    <div className='flex items-start gap-6'>
      <div ref={boardRef as RefObject<HTMLDivElement>} className='flex gap-6'>
        {columns.map(column => (
          <KanbanList
            key={column.id}
            dispatch={dispatch}
            column={column}
            store={kanbanStore}
            setDrawerOpen={setDrawerOpen}
            columns={columns}
            setColumns={setColumns}
            currentTask={currentTask}
            tasks={
              column.taskIds
                .map(taskId => KanbanData?.tasks?.find(task => task.id === taskId) as TaskType
                  /*|| kanbanStore.tasks.find(task => task.id === taskId) as TaskType*/)
                .filter((task): task is TaskType => task !== undefined) //.slice(0,10)
            }
          />
        ))}
      </div>
      <NewColumn addNewColumn={addNewColumn} />
      {currentTask && (
        <KanbanDrawer
          task={currentTask}
          drawerOpen={drawerOpen}
          setDrawerOpen={setDrawerOpen}
          dispatch={dispatch}
          columns={columns}
          setColumns={setColumns}
        />
      )}
    </div>
  )
}

export default KanbanBoard
