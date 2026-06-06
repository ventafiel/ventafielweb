'use client'

import { useState, useMemo, useEffect } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import CircularProgress from '@mui/material/CircularProgress'
import CheckIcon from '@mui/icons-material/Check'

import Alert from '@mui/material/Alert'
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { NegotiationType, TaskType } from '@/types/apps/kanbanTypes'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'

import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'
import TablePaginationComponent from '@components/TablePaginationComponent'
import Buttonexport from '@/components/utils/Buttonexport'
import OptionMenu from '@/@core/components/option-menu'
import tableStyles from '@core/styles/table.module.css'
import { GetSupervisionNegociaciones, updateNegotiationPhase, DisableDealNegociaciones } from '@/libs/CRMApi/NegotiationsRequests'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import CustomSelectVendedores from '../../CustomSelectVendedores'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import NewInteractionDialog from '@/components/Negotiations/kanban/Dialogs/NewInteractionDialog'
import KanbanDrawer from '@/components/Negotiations/kanban/KanbanDrawer'
import SupervisionDetalleDrawer from './SupervisionDetalleDrawer'
import ProyeccionGrid from './ProyeccionGrid'
import AgendarCita from '@/components/Negotiations/kanban/Dialogs/AgendarCita'
import AgendarPresentacionDialog from '@/components/CRM/Negociaciones/Calendario/AgendarPresentacionDialog'
import NewTaskDialog from '@/components/Negotiations/kanban/Dialogs/NewTaskDialog'
import InternalServiceRequestsTable from '@/components/CRM/Negociaciones/InternalServiceRequests/InternalServiceRequestsTable'
import type { ThemeColor } from '@core/types'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '@/redux-store'
import { getCurrentTask } from '@/redux-store/slices/kanban'
import { sellerListAtom } from '@/atoms/sellerAtom'

import { useAtom } from 'jotai'
import { PhasesAtom } from '@/components/CRM/Negociaciones/Navigation'



export interface SupervidorNegociacionDTO {
  dealsId: number
  number: number
  description: string
  tipo: string
  phaseID: number
  phase: string
  amount: number
  product: string
  sellerId: number
  sellerName: string
  sellerEmail: string
  sellerPhoto: string
  clientProspectName: string
  callings: number
  visits: number
  tasks: number
  requests: number
  LastUpdatedAt: string
  closeDate: string | null
}

export interface InteractionDTO {
  interactionId: number;
  interactionTemplateCode: string;
  fecha: string; // ISO 8601 format (e.g., "2025-07-22T16:41:03.3")
  nombreCreador: string;
  objetivo: string;
  conclusion: string;
}

export interface Phases {
  Name: string;
  Description: null | string;
  Percentaje: number;
  CloseDeals: boolean;
  Deals: null;
  ActivityConditions: null;
  Id: number;
  IsEnabled: boolean;
  IsNull: boolean;
}


const columnHelper = createColumnHelper<SupervidorNegociacionDTO>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({
    itemRank
  })

  return itemRank.passed
}

export const getPhaseHexColor = (phaseName: string): string => {
  const map: Record<string, string> = {
    'Nueva': '#607D8B',                  // azul-gris (no gris puro)
    'Presentadas': '#FF9800',            // naranja
    'Presentación': '#FF9800',           // naranja
    'Cotizadas': '#03A9F4',              // celeste
    'Cotizada': '#03A9F4',               // celeste
    'Cotización': '#03A9F4',             // celeste
    'Propuesta': '#673AB7',              // morado
    'Cliente': '#00BCD4',                // cian
    'En el cliente': '#00BCD4',          // cian
    'Ganadas': '#4CAF50',                // verde
    'Firmado': '#3F51B5',                // indigo
    'Firmado y Cerrado': '#C2185B',      // magenta intenso (contrasta con blanco)
    'Perdida': '#F44336',                // rojo
    'Creación de app': '#E91E63',        // rosa
    'Logística': '#FF5722',              // naranja oscuro
    'Método de pagos': '#009688',        // teal
    'Métodos de pagos': '#009688',       // teal
    'Entrenamientos final': '#795548',   // marrón
    'Producción': '#2196F3'              // azul
  }

  return map[phaseName] || '#9C27B0' // morado por defecto (nunca gris)
}

const getPhaseConfig = (phaseId: number): { color: ThemeColor; icon: string } => {
  const phaseMap: Record<number, { name: string; color: ThemeColor; icon: string }> = {
    1: { name: 'Nueva', color: 'secondary', icon: 'tabler-plus' },
    2: { name: 'Presentadas', color: 'warning', icon: 'tabler-presentation' },
    3: { name: 'Cotizadas', color: 'info', icon: 'tabler-file-invoice' },
    4: { name: 'Propuesta', color: 'primary', icon: 'tabler-presentation-analytics' },
    5: { name: 'Cliente', color: 'info', icon: 'tabler-user-cog' },
    9: { name: 'Creación de app', color: 'secondary', icon: 'tabler-device-mobile' },
    10: { name: 'Logística', color: 'warning', icon: 'tabler-chart-dots' },
    11: { name: 'Método de pagos', color: 'success', icon: 'tabler-credit-card' },
    12: { name: 'Entrenamientos final', color: 'primary', icon: 'tabler-school' },
    13: { name: 'Producción', color: 'info', icon: 'tabler-thumb-up' },
    6: { name: 'Ganadas', color: 'success', icon: 'tabler-progress-check' },
    7: { name: 'Firmado', color: 'primary', icon: 'tabler-certificate' },
    8: { name: 'Perdida', color: 'error', icon: 'tabler-x' },
  }

  return phaseMap[phaseId] || { color: 'secondary', icon: 'tabler-circle' }
}

// Función para obtener el color de cada producto
const getProductColor = (product: string): ThemeColor => {
  const productColorMap: Record<string, ThemeColor> = {
    'VentaFiel': 'success',           // Verde
    'CRM': 'primary',                 // Morado
    'MagyTrack': 'warning',           // Naranja
    'NCF Movil': 'secondary',         // Gris
    'APP': 'primary',                 // Morado
    'Fuel Manager': 'info',           // Azul
    'NCF Movil Electronica': 'secondary' // Gris
  }

  return productColorMap[product] || 'info'
}

// Función para obtener el color según el monto (para Chip)
const getAmountColor = (amount: number): ThemeColor => {
  if (amount >= 10000) return 'primary'              // Azul más intenso
  if (amount >= 7000) return 'info'               // Azul
  if (amount >= 4000) return 'warning'            // Naranja
  if (amount < 2000) return 'secondary'           // Gris

  return 'secondary'                              // Default gris
}

const SupervisionNegociacionesTable = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [selectedEtapa, setSelectedEtapa] = useState<string | number>(0)
  const [selectedProducto, setSelectedProducto] = useState<string>('')
  const [selectedSellerName, setSelectedSellerName] = useState<string>('')
  const [selectedTipo, setSelectedTipo] = useState<string>('')
  const [data, setData] = useState<SupervidorNegociacionDTO[]>([])
  const [sellers, setSellers] = useState<SellerType[]>([])
  const [loading, setLoading] = useState(true)
  const [openInteractionDialog, setOpenInteractionDialog] = useState(false)
  const [selectedDealId, setSelectedDealId] = useState<number>(0)
  const [interactionType, setInteractionType] = useState<'LLAMADA' | 'VISITA'>('LLAMADA')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [currentNegotiation, setCurrentNegotiation] = useState<NegotiationType | undefined>(undefined)
  const [currentTask, setCurrentTask] = useState<TaskType | undefined>(undefined)
  const [kanbanColumns, setKanbanColumns] = useState<any[]>([])
  const [negotiationsList, setNegotiationsList] = useState<NegotiationType[]>([])
  const [isReadOnly, setIsReadOnly] = useState(false)
  const [loadingNegotiation, setLoadingNegotiation] = useState(false)
  const [detalleDrawerOpen, setDetalleDrawerOpen] = useState(false)
  const [selectedDealForDetalle, setSelectedDealForDetalle] = useState<{ id: number, description: string, type?: 'LLAMADA' | 'VISITA' | 'TAREA' | 'requests' }>({ id: 0, description: '' })
  const [selectedYear, setSelectedYear] = useState<number>(0) 
  const [openAgendarCita, setOpenAgendarCita] = useState(false)
  const [selectedDealForCita, setSelectedDealForCita] = useState<{ id: number, title: string, description: string }>({ id: 0, title: '', description: '' })
  const [openAgendarPresentacion, setOpenAgendarPresentacion] = useState(false)
  const [selectedDealForPresentacion, setSelectedDealForPresentacion] = useState<{ id: number, title: string, description: string }>({ id: 0, title: '', description: '' })
  const [updatingPhase, setUpdatingPhase] = useState<{ [key: number]: boolean }>({})
  const [phaseUpdateSuccess, setPhaseUpdateSuccess] = useState<{ [key: number]: boolean }>({})
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const [nPhases] = useAtom<Phases[]>(PhasesAtom)
  const [ selectedOpenOrClosed, setSelectedOpenOrClosed ] = useState<number>(1) // 1 = Open, 2 = Closed, 3 = All

  const [typeAgenda, setTypeAgenda] = useState<number>(1);
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [selectedSellerId, setSelectedSellerId] = useState<string>(
    (() => {
      try {
        const v = JSON.parse(localStorage.getItem('Values')!)
        
        return String(v && String(v.sellerId).length === 1 ? `0${v.sellerId}` : v.sellerId)
      } catch (e) {
        return ''
      }
    })()
  )

  const [, setSellerList] = useAtom(sellerListAtom)
  const [handleNewTask, setHandleNewTask] = useState<boolean>(false)
  const [actualDealId, setActualDealId] = useState<number | undefined>(undefined)
  const [internalRequestDialogOpen, setInternalServiceRequestsDialogOpen] = useState<boolean>(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false)
  const [deleteDealId, setDeleteDealId] = useState<number | null>(null)
  const [deleteReason, setDeleteReason] = useState<string>('')
  const [deleting, setDeleting] = useState<boolean>(false)

  /* const phases = [
     ...nPhases
   ]*/

  useEffect(() => {
    // GetPhases()
    const initData = async () => {
      const sellersData = await fetchSellers()

      if (sellersData && sellersData.length > 0) {
        const seller = sellersData.find(s =>
          String(s.sellerId) === selectedSellerId ||
          String(s.sellerId).padStart(2, '0') === selectedSellerId
        )

        if (seller) {
          setSelectedSellerName(seller.nombre)

          await fetchData(sellersData)

          return
        }
      }

      await fetchData(sellersData)
    }

    initData()
  }, [])

  useEffect(() => {
    // Ejecutar cuando cambia el vendedor o el año
    // Si selectedSellerName es vacío, significa "Todos"
    fetchData()

    // return()=> {
    //     ///clcear localstorge
    //     localStorage.removeItem('sellerListByDeal');
    // }
  }, [selectedYear, selectedSellerId, selectedOpenOrClosed, selectedEtapa])

  /*const fetchNegotiations = async () => {
      try {
          const { GetNegotiations } = await import('@/libs/CRMApi/NegotiationsRequests')
          const response = await GetNegotiations()

          setNegotiationsList(response)
      } catch (error) {
          console.error('Error al cargar negociaciones:', error)
      }
  }*/

  // const GetPhases = async () => {
  //   console.log('Fetching negotiation phases...');
  //   const resp = await GetNegotiationPhases();

  //   console.log('Received phases:', resp);
  //   setnPhases(resp);
  // }

  const fetchData = async (sellersData?: SellerType[]) => {
    try {
      setLoading(true)

      // El backend ahora espera sellerId numérico (0 = todos)
      const sellerIdParam = Number(selectedSellerId) || 0

      // Enviar el ID de la etapa directamente al backend (null si no hay selección)
      const phaseIDParam = selectedEtapa && Number(selectedEtapa) !== 0
        ? Number(selectedEtapa)
        : null

      const response = await GetSupervisionNegociaciones(
        1, // pageNumber
        1000, // pageSize
        selectedYear,
        sellerIdParam,
        selectedOpenOrClosed,
        phaseIDParam
      )

      // Usar los sellers pasados como parámetro o los del estado
      const currentSellers = sellersData || sellers

      // Mapear sellerId usando el nombre del vendedor
      const sellerMap = response.map((item: any) => {
        // Buscar el sellerId en el array de sellers usando el nombre
        const seller = currentSellers.find((s: any) => 
          s.nombre?.toLowerCase() === item.sellerName?.toLowerCase()
        )
        
        return {
          dealId: Number(item.number),
          sellerId: seller?.sellerId || null
        }
      })

      setSellerList(sellerMap)

      try {
        localStorage.setItem('sellerListByDeal', JSON.stringify(sellerMap))
      } catch { }

      setData(response)
    } catch (error) {

      throw error
    } finally {
      setLoading(false)
    }
  }



  // useEffect(() => {
  //     console.log('nPhases updated:', nPhases);
  // }, [nPhases]);

  const handleEditNegotiation = async (dealId: number, readOnly: boolean = false, description?: string) => {
    try {
      setIsReadOnly(readOnly)
      setDrawerOpen(true)
      setLoadingNegotiation(true)

      let negotiation = negotiationsList.find(n => n.dealsId === dealId)

      // Si no está en la lista cargada, cargar solo esa negociación específica
      if (!negotiation) {
        try {
          const { GetNegotiationbyId } = await import('@/libs/CRMApi/NegotiationsRequests')
          const response = await GetNegotiationbyId(dealId)

          console.log('Response from GetNegotiationbyId:', response)

          if (response) {
            negotiation = response
          }
        } catch (error) {
          console.error('Error cargando negociación:', error)
          setLoadingNegotiation(false)
          setDrawerOpen(false)
          setAlert({ message: 'Error al cargar la negociación', severity: 'error' })
          setTimeout(() => setAlert(null), 3000)

          return
        }
      }

      if (negotiation) {
        console.log('Setting current negotiation:', negotiation)
        setCurrentNegotiation(negotiation)

        const task: TaskType = {
          id: negotiation.dealsId || dealId,
          title: negotiation.companyName || '',
          description: description || negotiation.dealDescription || '',
          PlanPrice: negotiation.totalAmount || 0,
          badgeText: [negotiation.productName || '', (negotiation.totalAmount || '').toString()],
          attachments: 0,
          comments: 0,
          assigned: negotiation.salesPersonPhoto ? [
            { src: negotiation.salesPersonPhoto, name: negotiation.salesPersonName || '' }
          ] : [],
          dueDate: negotiation.finalDate ? new Date(negotiation.finalDate) : new Date(),
          phaseId: negotiation.phaseId || 0,
          appStatus: negotiation.appStatusProspect ? Number(negotiation.appStatusProspect) : undefined
        }

        setCurrentTask(task)
        dispatch(getCurrentTask(dealId))
        setLoadingNegotiation(false)
      } else {
        console.warn('Negociación no encontrada después de cargar:', dealId)
        setDrawerOpen(false)
        setLoadingNegotiation(false)
        setAlert({ message: 'No se pudo cargar la negociación', severity: 'error' })
        setTimeout(() => setAlert(null), 3000)
      }
    } catch (error) {
      console.error('Error en handleEditNegotiation:', error)
      setLoadingNegotiation(false)
      setDrawerOpen(false)
      setAlert({ message: 'Error al abrir la negociación', severity: 'error' })
      setTimeout(() => setAlert(null), 3000)
    }
  }

  const handleNegotiationUpdated = () => {
    fetchData()
    setNegotiationsList([])
  }

  const handleConfirmDelete = async () => {
    if (!deleteDealId) return

    if (!deleteReason.trim()) {
      setAlert({ message: 'Debe indicar el motivo', severity: 'warning' })
      setTimeout(() => setAlert(null), 3000)

      return
    }

    try {
      setDeleting(true)
      await DisableDealNegociaciones(deleteDealId, deleteReason)
      setAlert({ message: 'Negociación eliminada correctamente', severity: 'success' })
      setTimeout(() => setAlert(null), 3000)
      setDeleteDialogOpen(false)
      setDeleteDealId(null)
      setDeleteReason('')
      fetchData()
    } catch (error) {
      console.error('Error eliminando negociación:', error)
      setAlert({ message: 'Error al eliminar la negociación', severity: 'error' })
      setTimeout(() => setAlert(null), 3000)
    } finally {
      setDeleting(false)
    }
  }

  const handleOpenDetalle = (dealId: number, description: string, type: 'LLAMADA' | 'VISITA' | 'TAREA' | 'requests') => {
    setSelectedDealForDetalle({ id: dealId, description, type })
    setDetalleDrawerOpen(true)
  }

  /*const handleOpenAgendarLlamada = (dealId: number, clientName: string, description: string) => {
      setSelectedDealForAgendar({ id: dealId, title: `Llamada - ${clientName}`, description })
      setAgendarLlamadaOpen(true)
  }*/

  const fetchSellers = async () => {
    try {
      let supervisorParam = valor.sellerId

      if (valor.sellerId === '4') {
        supervisorParam = 0
      }

      const response = await GetFilterVendedorBySupervisorId(supervisorParam)

      if (Array.isArray(response)) {
        setSellers(response)

        return response
      }
    } catch (error) {

      
      return []
    }
  }


  
  const handleSellerSelected = (sellerId: string) => {
    setSelectedSellerId(sellerId)
    
    if (sellerId === '0' || sellerId === '00' || !sellerId) {
      // Cuando selecciona "Todos", setear cadena vacía para que el API cargue todas
      setSelectedSellerName('')
      
      return
    }

    const seller = sellers.find(s =>
      String(s.sellerId) === sellerId ||
      String(s.sellerId).padStart(2, '0') === sellerId
    )

    if (seller) {
      setSelectedSellerName(seller.nombre)
    }
  }

  const filteredData = useMemo(() => {

    return data.filter(item => {

     
      const productoMatch = !selectedProducto || item.product === selectedProducto

      const vendedorMatch = !selectedSellerName ||
        item.sellerName.toLowerCase().includes(selectedSellerName.toLowerCase())

      const tipoMatch = !selectedTipo || item.tipo === selectedTipo

      return productoMatch && vendedorMatch && tipoMatch
    })
  }, [data, selectedProducto, selectedSellerName, selectedTipo])

  const getAvatar = (params: { avatar: string; name: string }) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  // Phase mapping with order


  // Phase mapping with order
  const phases = [
    { name: 'Nueva', id: 1, active: true },
    { name: 'Presentadas', id: 2, active: true },
    { name: 'Cotizada', id: 3, active: true },
    { name: 'Propuesta', id: 4, active: true },
    { name: 'Desactivada', id: 5, active: false },
    { name: 'Ganadas', id: 6, active: true },
    { name: 'Desactivada', id: 7, active: false },
    { name: 'Perdida', id: 8, active: true },
    { name: 'Creación de app', id: 9, active: true },
    { name: 'Logística', id: 10, active: true },
    { name: 'Métodos de pagos', id: 11, active: true },
    { name: 'Entrenamientos final', id: 12, active: true },
    { name: 'Producción', id: 13, active: true }
  ]

  const handlePhaseChange = async (dealId: number, direction: 'left' | 'right', currentPhase: string) => {
    const currentPhaseIndex = phases.findIndex(phase => phase.name === currentPhase)

    if (currentPhaseIndex === -1) return

    let newPhaseIndex: number | null = null

    // Buscar la siguiente fase activa según la dirección
    if (direction === 'left') {
      // Buscar hacia atrás la primera fase activa
      for (let i = currentPhaseIndex - 1; i >= 0; i--) {
        if (phases[i].active) {
          newPhaseIndex = i
          break
        }
      }
    } else if (direction === 'right') {
      // Buscar hacia adelante la primera fase activa
      for (let i = currentPhaseIndex + 1; i < phases.length; i++) {
        if (phases[i].active) {
          newPhaseIndex = i
          break
        }
      }
    }

    // Si no se encontró una fase activa, no hacer nada
    if (newPhaseIndex === null) {
      setAlert({ message: 'No hay fases activas disponibles en esa dirección', severity: 'warning' })
      setTimeout(() => setAlert(null), 3000)

      return
    }

    const newPhase = phases[newPhaseIndex]

    // Validación adicional: asegurar que la fase es activa
    if (!newPhase.active) {
      setAlert({ message: 'No se puede mover a una fase desactivada', severity: 'error' })
      setTimeout(() => setAlert(null), 3000)

      return
    }

    setUpdatingPhase(prev => ({ ...prev, [dealId]: true }))

    try {
      await updateNegotiationPhase({
        DealID: dealId,
        PhaseID: newPhase.id
      })

      // Update local data
      setData(prevData =>
        prevData.map(item =>
          item.number === dealId
            ? { ...item, phase: newPhase.name }
            : item
        )
      )

      // Show success indicator
      setPhaseUpdateSuccess(prev => ({ ...prev, [dealId]: true }))
      setTimeout(() => {
        setPhaseUpdateSuccess(prev => ({ ...prev, [dealId]: false }))
      }, 2000)

      setAlert({ message: `Fase actualizada a ${newPhase.name}`, severity: 'success' })
      setTimeout(() => setAlert(null), 3000)

    } catch (error) {
      console.error('Error updating negotiation phase:', error)
      setAlert({ message: 'Error al actualizar la fase', severity: 'error' })
      setTimeout(() => setAlert(null), 3000)
    } finally {
      setUpdatingPhase(prev => ({ ...prev, [dealId]: false }))
    }
  }

  const columns = useMemo<ColumnDef<SupervidorNegociacionDTO, any>[]>
    (
      () => [
        columnHelper.display({
          id: 'action',
          header: '',
          cell: ({ row }) => (
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              disablePortal={false}
              options={[
                {
                  text: 'Ver Negociación',
                  icon: 'tabler-eye text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                    handleEditNegotiation(row.original.number, true, row.original.description)

                    }
                  }
                },

                {
                  text: 'Editar Negociación',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      handleEditNegotiation(row.original.number, false, row.original.description)
                      handleEditNegotiation(row.original.number, false, row.original.description)
                    }
                  }
                },
                {
                  text: 'Agendar Cita',
                  icon: 'tabler-calendar-plus text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      setSelectedDealForCita({
                        id: row.original.number,
                        title: row.original.clientProspectName,
                        description: row.original.description
                      })
                      setTypeAgenda(1)
                      setOpenAgendarCita(true)
                    }
                  }
                },
                {
                  text: 'Agendar Llamada',
                  icon: 'tabler-phone-plus text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      setSelectedDealForCita({
                        id: row.original.number,
                        title: row.original.clientProspectName,
                        description: row.original.description
                      })
                      setTypeAgenda(3)
                      setOpenAgendarCita(true)
                    }
                  }
                },
                {
                  text: 'Agendar Presentación',
                  icon: 'tabler-presentation text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      setSelectedDealForPresentacion({
                        id: row.original.number,
                        title: row.original.clientProspectName,
                        description: row.original.description
                      })
                      setOpenAgendarPresentacion(true)
                    }
                  }
                },
                {
                  text: '+ Llamadas',
                  icon: 'tabler-phone text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      setSelectedDealId(row.original.number)
                      setInteractionType('LLAMADA')
                      setOpenInteractionDialog(true)
                    }
                  }
                },
                {
                  text: '+ Visitas',
                  icon: 'tabler-user-check text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      setSelectedDealId(row.original.number)
                      setInteractionType('VISITA')
                      setOpenInteractionDialog(true)
                    }
                  }
                },

                /* {
                     text: 'Agendar Llamada',
                     icon: 'tabler-calendar-event text-[22px]',
                     menuItemProps: {
                         className: 'flex items-center gap-2 text-textSecondary',
                         onClick: () => {
                             handleOpenAgendarLlamada(
                                 row.original.number,
                                 row.original.clientProspectName,
                                 row.original.description
                             )
                         }
                     }
                 },*/
                {
                  text: '+ Tareas',
                  icon: 'tabler-checkbox text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      //console.log('Agregar tarea:', row.original)
                      // Aquí puedes abrir un diálogo o redirigir a otra página para agregar una tarea
                      setActualDealId(row.original.number)
                      setHandleNewTask(true)
                    }
                  }
                },
                {
                  text: '+ Solicitudes',
                  icon: 'tabler-ticket text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      //console.log('Agregar tarea:', row.original)
                      // Aquí puedes abrir un diálogo o redirigir a otra página para agregar una tarea
                      setActualDealId(row.original.number)
                      setInternalServiceRequestsDialogOpen(true)
                    }
                  }
                },
                ...(
                  String(valor.sellerId) === '4' && Number(valor.usuarioid) === 3077
                    ? [{
                        text: 'Eliminar',
                        icon: 'tabler-trash text-[22px] text-error',
                        menuItemProps: {
                          className: 'flex items-center gap-2 text-error',
                          onClick: () => {
                            setDeleteDealId(row.original.number)
                            setDeleteReason('')
                            setDeleteDialogOpen(true)
                          }
                        }
                      }]
                    : []
                )
              ]}
            />
          ),
          enableSorting: false
        }),

        // columnHelper.accessor('number', {
        //   header: 'NUMERO',
        //   cell: ({ row }) => (
        //     <Typography className='font-medium text-center' color='text.primary'>
        //       {row.original.number}
        //     </Typography>
        //   )
        // }),
        columnHelper.accessor('tipo', {
          header: 'TIPO',
          cell: ({ row }) => (
            <div className='flex justify-center'>
              <Chip
                label={row.original.tipo}
                color={row.original.tipo === 'C' ? 'primary' : 'secondary'}
                variant='tonal'
                size='small'
              />
            </div>
          )
        }),
        columnHelper.accessor('clientProspectName', {
          header: 'Nombre',
          cell: ({ row }) => (
            <Typography
              className='font-medium'
              color='text.primary'
              sx={{ whiteSpace: 'normal', overflowWrap: 'break-word', maxWidth: 200 }}
              title={row.original.clientProspectName}
            >
              {row.original.clientProspectName}
            </Typography>
          )
        }),
        columnHelper.accessor('amount', {
          header: 'MONTO',
          cell: ({ row }) => (
            <div className='flex justify-center'>
              <Chip
                label={`$${row.original.amount.toLocaleString()}`}
                color={getAmountColor(row.original.amount)}
                variant='tonal'
                size='small'
              />
            </div>
          )
        }),
        columnHelper.accessor('phase', {
          header: () => <div className='text-center w-full'>ETAPA</div>,
          cell: ({ row }) => {
            const phaseConfig = getPhaseConfig(row.original.phaseID)
            const currentPhaseIndex = phases.findIndex(phase => phase.name === row.original.phase)
            const isUpdating = updatingPhase[row.original.number] || false
            const showSuccess = phaseUpdateSuccess[row.original.number] || false

            const canMoveLeft = currentPhaseIndex > 0
            const canMoveRight = currentPhaseIndex < phases.length - 1 && currentPhaseIndex !== -1

            return (
              <div className='flex items-center justify-center gap-0'>
                <IconButton
                  size="small"
                  disabled={!canMoveLeft || isUpdating}
                  onClick={() => handlePhaseChange(row.original.number, 'left', row.original.phase)}
                  sx={{
                    opacity: canMoveLeft && !isUpdating ? 1 : 0.3,
                    minWidth: '20px',
                    width: '20px',
                    height: '20px',
                    padding: 0
                  }}
                >
                  <i className='tabler-chevron-left text-sm' />
                </IconButton>

                <div className='flex items-center gap-1'>
                  <Chip
                    label={row.original.phase}
                    size='small'
                    icon={<i className={phaseConfig.icon} style={{ color: '#fff' }} />}
                    style={{
                      backgroundColor: getPhaseHexColor(row.original.phase),
                      color: '#fff',
                      fontWeight: 500
                    }}
                  />

                  {isUpdating && (
                    <CircularProgress size={12} />
                  )}

                  {showSuccess && !isUpdating && (
                    <CheckIcon sx={{ color: 'success.main', fontSize: 12 }} />
                  )}
                </div>

                <IconButton
                  size="small"
                  disabled={!canMoveRight || isUpdating}
                  onClick={() => handlePhaseChange(row.original.number, 'right', row.original.phase)}
                  sx={{
                    opacity: canMoveRight && !isUpdating ? 1 : 0.3,
                    minWidth: '20px',
                    width: '20px',
                    height: '20px',
                    padding: 0
                  }}
                >
                  <i className='tabler-chevron-right text-sm' />
                </IconButton>
              </div>
            )
          }
        }),
        columnHelper.accessor('sellerName', {
          header: 'RESPONSABLE',
          cell: ({ row }) => {
            const name = row.original.sellerName || ''
            const email = row.original.sellerEmail || ''
            const nameOneLine = name.length <= 16
            const emailOneLine = email.length <= 16

            return (
              <div className='flex items-center gap-3' style={{ maxWidth: 240 }}>
                {getAvatar({ avatar: row.original.sellerPhoto, name: row.original.sellerName })}
                <div className='flex flex-col' style={{ minWidth: 0 }}>
                  <Typography
                    className='font-medium'
                    color='text.primary'
                    sx={nameOneLine
                      ? { whiteSpace: 'nowrap' }
                      : { whiteSpace: 'normal', wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                    title={name}
                  >
                    {name}
                  </Typography>
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    sx={emailOneLine
                      ? { whiteSpace: 'nowrap' }
                      : { whiteSpace: 'normal', wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                    title={email}
                  >
                    {email}
                  </Typography>
                </div>
              </div>
            )
          }
        }),
        columnHelper.accessor('closeDate', {
          header: 'FECHA DE CIERRE',
          cell: ({ row }) => {
            const raw = row.original.closeDate
            const closeDate = raw && !isNaN(new Date(raw).getTime()) ? new Date(raw) : null

            if (!closeDate) {
              return (
                <div className='flex items-center gap-3'>
                  <Typography className='font-medium' color='text.primary'>
                    Sin fecha de cierre
                  </Typography>
                </div>
              )
            }

            const today = new Date()

            today.setHours(0, 0, 0, 0)
            const closeOnly = new Date(closeDate)

            closeOnly.setHours(0, 0, 0, 0)

            const isOverdue = closeOnly.getTime() < today.getTime()

            return (
              <div className='flex items-center gap-3'>
                <Typography
                  className='font-medium'
                  sx={{
                    color: isOverdue ? '#F44336' : 'text.primary',
                    fontWeight: isOverdue ? 700 : 500,
                    animation: isOverdue ? 'blinking 2.5s ease-in-out infinite' : 'none',
                    '@keyframes blinking': {
                      '0%, 100%': { opacity: 1 },
                      '50%': { opacity: 0.3 }
                    }
                  }}
                >
                  {closeDate.toISOString().split('T')[0]}
                </Typography>
              </div>
            )
          }
        }),
        columnHelper.accessor('product', {
          header: () => <div className='text-center w-full'>PRODUCTO</div>,
          cell: ({ row }) => (
            <div className='flex justify-center'>
              <Chip
                label={row.original.product}
                color={getProductColor(row.original.product)}
                variant='tonal'
                size='small'
              />
            </div>
          )
        }),
        columnHelper.display({
          id: 'tasksRequests',
          header: () => <div className='text-center w-full'>TAR. / SOL.</div>,
          cell: ({ row }) => (
            <div className='flex items-center justify-center gap-2'>
              <Tooltip title='Tareas' arrow placement='top'>
                <Typography
                  className={`font-medium ${row.original.tasks > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
                  color={row.original.tasks > 0 ? 'primary' : 'text.primary'}
                  onClick={() => row.original.tasks > 0 && handleOpenDetalle(row.original.number, row.original.description, 'TAREA')}
                  sx={row.original.tasks > 0 ? { textDecoration: 'underline', '&:hover': { fontWeight: 'bold' } } : {}}
                >
                  {row.original.tasks > 0 ? row.original.tasks : '-'}
                </Typography>
              </Tooltip>
              <span className='text-textSecondary'>/</span>
              <Tooltip title='Solicitudes' arrow placement='top'>
                <Typography
                  className={`font-medium ${row.original.requests > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
                  color={row.original.requests > 0 ? 'primary' : 'text.primary'}
                  onClick={() => row.original.requests > 0 && handleOpenDetalle(row.original.number, row.original.description, 'requests')}
                  sx={row.original.requests > 0 ? { textDecoration: 'underline', '&:hover': { fontWeight: 'bold' } } : {}}
                >
                  {row.original.requests > 0 ? row.original.requests : '-'}
                </Typography>
              </Tooltip>
            </div>
          )
        }),
        columnHelper.display({
          id: 'callingsVisits',
          header: () => <div className='text-center w-full'>LLAM. / VIS.</div>,
          cell: ({ row }) => (
            <div className='flex items-center justify-center gap-2'>
              <Tooltip title='Llamadas' arrow placement='top'>
                <Typography
                  className={`font-medium ${row.original.callings > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
                  color={row.original.callings > 0 ? 'primary' : 'text.primary'}
                  onClick={() => row.original.callings > 0 && handleOpenDetalle(row.original.number, row.original.description, 'LLAMADA')}
                  sx={row.original.callings > 0 ? { textDecoration: 'underline', '&:hover': { fontWeight: 'bold' } } : {}}
                >
                  {row.original.callings > 0 ? row.original.callings : '-'}
                </Typography>
              </Tooltip>
              <span className='text-textSecondary'>/</span>
              <Tooltip title='Visitas' arrow placement='top'>
                <Typography
                  className={`font-medium ${row.original.visits > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
                  color={row.original.visits > 0 ? 'primary' : 'text.primary'}
                  onClick={() => row.original.visits > 0 && handleOpenDetalle(row.original.number, row.original.description, 'VISITA')}
                  sx={row.original.visits > 0 ? { textDecoration: 'underline', '&:hover': { fontWeight: 'bold' } } : {}}
                >
                  {row.original.visits > 0 ? row.original.visits : '-'}
                </Typography>
              </Tooltip>
            </div>
          )
        })
      ],
      [updatingPhase, phaseUpdateSuccess]
    )

  const table = useReactTable({
    data: filteredData,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 100
      }
    },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  return (
    <div>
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

      <NewInteractionDialog
        open={openInteractionDialog}
        onClose={() => setOpenInteractionDialog(false)}
        dealId={selectedDealId}
        type={interactionType}
      />

      <SupervisionDetalleDrawer
        open={detalleDrawerOpen}
        onClose={() => setDetalleDrawerOpen(false)}
        dealId={selectedDealForDetalle.id}
        dealDescription={selectedDealForDetalle.description}
        interactionType={selectedDealForDetalle.type}
      />

      <AgendarCita
        type={typeAgenda}
        open={openAgendarCita}
        onClose={() => setOpenAgendarCita(false)}
        title={selectedDealForCita.title}
        dealId={selectedDealForCita.id}
        description={selectedDealForCita.description}
      />

      <AgendarPresentacionDialog
        open={openAgendarPresentacion}
        onClose={() => setOpenAgendarPresentacion(false)}
        deals={[{
          number: selectedDealForPresentacion.id,
          clientProspectName: selectedDealForPresentacion.title,
          description: selectedDealForPresentacion.description
        } as SupervidorNegociacionDTO]}
        defaultDealId={selectedDealForPresentacion.id}
        onCreated={() => fetchData()}
      />

      <NewTaskDialog
        open={handleNewTask}
        onClose={() => { setHandleNewTask(false) }}
        negotiationId={actualDealId}
      />

      {drawerOpen && (
        <KanbanDrawer
          task={currentTask}
          currentNegotiation={currentNegotiation}
          drawerOpen={drawerOpen}
          setDrawerOpen={setDrawerOpen}
          dispatch={dispatch}
          columns={kanbanColumns}
          setColumns={setKanbanColumns}
          NegotiantionCreated={handleNegotiationUpdated}
          whatsFor="edit"
          readOnly={isReadOnly}
          loading={loadingNegotiation}
        />
      )}

      <InternalServiceRequestsTable
        dealId={actualDealId}
        internalRequestDialogOpen={internalRequestDialogOpen}
        setInternalServiceRequestsDialogOpen={setInternalServiceRequestsDialogOpen}
      />

      <Dialog
        open={deleteDialogOpen}
        onClose={() => !deleting && setDeleteDialogOpen(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Segura/o que desea eliminar este registro?</DialogTitle>
        <DialogContent>
          <Typography variant='body2' className='mb-2'>Indicar el porque</Typography>
          <CustomTextField
            fullWidth
            multiline
            rows={4}
            value={deleteReason}
            onChange={e => setDeleteReason(e.target.value)}
            disabled={deleting}
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color='primary' variant='contained' disabled={deleting}>
            {deleting ? 'Eliminando...' : 'OK'}
          </Button>
        </DialogActions>
      </Dialog>

      <div className='mb-6'>
        <ProyeccionGrid
          selectedEtapa={selectedEtapa}
          selectedProducto={selectedProducto}
          selectedSellerId={Number(selectedSellerId) || 0}
          selectedOpenOrClosed={selectedOpenOrClosed}
        />
      </div>

      <Card>
        <CardContent>
          <Typography variant='h5' className='mb-6'>
            Tabla de supervision de negociaciones
          </Typography>

          <div className='flex items-center gap-4 mb-6'>
            <CustomTextField
              select
              value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}
              className='is-[120px]'
              SelectProps={{
                displayEmpty: true
              }}
              disabled={loading}
            >
              <MenuItem value={0}>Todos</MenuItem>
              <MenuItem value={2020}>2020</MenuItem>
              <MenuItem value={2021}>2021</MenuItem>
              <MenuItem value={2022}>2022</MenuItem>
              <MenuItem value={2023}>2023</MenuItem>
              <MenuItem value={2024}>2024</MenuItem>
              <MenuItem value={2025}>2025</MenuItem>
              <MenuItem value={2026}>2026</MenuItem>
              <MenuItem value={2027}>2027</MenuItem>
              <MenuItem value={2028}>2028</MenuItem>
              <MenuItem value={2029}>2029</MenuItem>
            </CustomTextField>

            <CustomTextField
              select
              value={selectedTipo}
              onChange={e => setSelectedTipo(e.target.value)}
              className='is-[200px]'
              placeholder='Tipo'
              SelectProps={{
                displayEmpty: true
              }}
              disabled={loading}
            >
              <MenuItem value=''>Todos</MenuItem>
              <MenuItem value='C'>Cliente</MenuItem>
              <MenuItem value='P'>Prospecto</MenuItem>
            </CustomTextField>

            <CustomTextField
              select
              value={selectedEtapa}
              onChange={e => setSelectedEtapa(e.target.value)}
              className='is-[200px]'
              placeholder='Etapa'
              SelectProps={{
                displayEmpty: true
              }}
              disabled={loading}
            >
              {
                nPhases.map(phase => {
                  const hex = getPhaseHexColor(phase.Name)

                  return (
                    <MenuItem key={phase.Id} value={phase.Id}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          backgroundColor: hex,
                          marginRight: 8
                        }}
                      />
                      <span style={{ color: hex, fontWeight: 600 }}>{phase.Name}</span>
                    </MenuItem>
                  )
                })
              }
              {/* <MenuItem value=''>Etapa</MenuItem>
                            <MenuItem value='Nueva'>Nueva</MenuItem>
                            <MenuItem value='Presentación'>Presentación</MenuItem>
                            <MenuItem value='Cotización'>Cotización</MenuItem>
                            <MenuItem value='Propuesta'>Propuesta</MenuItem>
                            <MenuItem value='Ganadas'>Ganadas</MenuItem>
                            <MenuItem value='Firmado'>Firmado</MenuItem>
                            <MenuItem value='Perdida'>Perdida</MenuItem>
                            <MenuItem value='Producción'>Producción</MenuItem>
                            <MenuItem value='Firmado y Cerrado'>Firmado y Cerrado</MenuItem>
                            <MenuItem value='En el cliente'>En el cliente</MenuItem> */}


            </CustomTextField>

            <CustomTextField
              select
              value={selectedProducto}
              onChange={e => setSelectedProducto(e.target.value)}
              className='is-[200px]'
              placeholder='Producto'
              SelectProps={{
                displayEmpty: true
              }}
              disabled={loading}
            >
              <MenuItem value=''>Productos</MenuItem>
              <MenuItem value='VentaFiel'>VentaFiel</MenuItem>
              <MenuItem value='CRM'>CRM</MenuItem>
              <MenuItem value='MagyTrack'>MagyTrack</MenuItem>
              <MenuItem value='NCF Movil'>NCF Movil</MenuItem>
              <MenuItem value='Fuel Manager'>Fuel Manager</MenuItem>
              <MenuItem value='NCF Movil Electronica'>NCF Movil Electronica</MenuItem>
              <MenuItem value='APP'>APP</MenuItem>
            </CustomTextField>

            <CustomSelectVendedores label="" supervisor={0} onSellerSelect={handleSellerSelected} />
            <CustomTextField
              select
              value={selectedOpenOrClosed}
              onChange={e => setSelectedOpenOrClosed(Number(e.target.value))}
              className='is-[120px]'
              placeholder='Estado'
              SelectProps={{
                displayEmpty: true
              }}
              disabled={loading}
            >
              <MenuItem value='1'>Abiertas</MenuItem>
              <MenuItem value='2'>Cerradas</MenuItem>
            </CustomTextField>

          </div>

          <div className='flex justify-between items-center'>
            <CustomTextField
              placeholder='Buscar por nombre'
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value)}
              className='is-[250px]'
              disabled={loading}
            />

            <div className='flex items-center gap-2'>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[70px]'
                disabled={loading}
              >
                <MenuItem value='100'>100</MenuItem>
                <MenuItem value='200'>200</MenuItem>
                <MenuItem value='500'>500</MenuItem>
              </CustomTextField>

              <Buttonexport data={filteredData} />
            </div>
          </div>
        </CardContent>

        <div className='overflow-x-auto' style={{ maxHeight: '600px', overflowY: 'auto', position: 'relative' }}>
          <table className={tableStyles.table} style={{ position: 'relative' }}>
            <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--mui-palette-background-paper)', zIndex: 1 }}>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <div
                          className={classnames({
                            'flex items-center': header.column.getIsSorted(),
                            'cursor-pointer select-none': header.column.getCanSort()
                          })}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {{
                            asc: <i className='tabler-chevron-up text-xl' />,
                            desc: <i className='tabler-chevron-down text-xl' />
                          }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            {loading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    Cargando...
                  </td>
                </tr>
              </tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    No data available
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table
                  .getRowModel()
                  .rows
                  .map(row => {
                    return (
                      <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                        ))}
                      </tr>
                    )
                  })}
              </tbody>
            )}
          </table>
        </div>

        <TablePagination
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </div>
  )
}

export default SupervisionNegociacionesTable
