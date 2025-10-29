'use client'

import { useState, useMemo, useEffect } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Chip from '@mui/material/Chip'
import Alert from '@mui/material/Alert'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Button from '@mui/material/Button'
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
import { GetSupervisionNegociaciones, DisableDeal } from '@/libs/CRMApi/NegotiationsRequests'
import CustomSelectVendedores from '../../CustomSelectVendedores'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import NewInteractionDialog from '@/components/Negotiations/kanban/Dialogs/NewInteractionDialog'
import KanbanDrawer from '@/components/Negotiations/kanban/KanbanDrawer'
import SupervisionDetalleDrawer from './SupervisionDetalleDrawer'
import AgendarCita from '@/components/Negotiations/kanban/Dialogs/AgendarCita'
import NewTaskDialog from '@/components/Negotiations/kanban/Dialogs/NewTaskDialog'

import type { ThemeColor } from '@core/types'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '@/redux-store'
import { getCurrentTask } from '@/redux-store/slices/kanban'
import { sellerListAtom } from '@/atoms/sellerAtom'

import { useAtom } from 'jotai'



export interface SupervidorNegociacionDTO {
    number: number
    description: string
    tipo: string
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
    solicitudes: number
}

export interface InteractionDTO {
    interactionId: number | null;
    interactionTemplateCode: string | null;
    fecha: string; // Siempre debería venir como ISO 8601
    nombreCreador: string | null;
    objetivo: string | null;
    conclusion: string | null;
    taskId: number;
    taskName: string;
    taskDescription: string;
    asignadoA: number;
    responsableNombre: string | null;
    registroId: number | null;
    tipoRegistro: string | null;
}



const columnHelper = createColumnHelper<SupervidorNegociacionDTO>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const getPhaseConfig = (phase: string): { color: ThemeColor; icon: string } => {
    const phaseMap: Record<string, { color: ThemeColor; icon: string }> = {
        'Nueva': { color: 'secondary', icon: 'tabler-plus' },
        'Presentación': { color: 'warning', icon: 'tabler-presentation' },
        'Cotización': { color: 'info', icon: 'tabler-file-invoice' },
        'Propuesta': { color: 'primary', icon: 'tabler-presentation-analytics' },
        'Cliente': { color: 'info', icon: 'tabler-user-cog' },
        'Ganadas': { color: 'success', icon: 'tabler-progress-check' },
        'Firmado': { color: 'primary', icon: 'tabler-certificate' },
        'Perdida': { color: 'error', icon: 'tabler-x' },
        'Producción': { color: 'info', icon: 'tabler-thumb-up' }
    }

    return phaseMap[phase] || { color: 'secondary', icon: 'tabler-circle' }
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
    const [selectedEtapa, setSelectedEtapa] = useState<string>('')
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
    const [isReadOnly, setIsReadOnly] = useState(false)
    const [loadingNegotiation, setLoadingNegotiation] = useState(false)
    const [detalleDrawerOpen, setDetalleDrawerOpen] = useState(false)
    const [selectedDealForDetalle, setSelectedDealForDetalle] = useState<{ id: number, description: string, type?: 'LLAMADA' | 'VISITA' | 'TAREA' }>({ id: 0, description: '' })
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
    const [openAgendarCita, setOpenAgendarCita] = useState(false)
    const [selectedDealForCita, setSelectedDealForCita] = useState<{ id: number, title: string, description: string }>({ id: 0, title: '', description: '' })
    const [openTaskDialog, setOpenTaskDialog] = useState(false)
    const [selectedNegotiationForTask, setSelectedNegotiationForTask] = useState<number>(0)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [selectedDealForDelete, setSelectedDealForDelete] = useState<{ id: number, name: string }>({ id: 0, name: '' })
    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

    const valor = JSON.parse(localStorage.getItem('Values')!)
    const [typeAgenda, setTypeAgenda] = useState<number>(1);

    const [, setSellerList] = useAtom(sellerListAtom)

    useEffect(() => {
        fetchData()
        fetchSellers()
    }, [])

    useEffect(() => {
        fetchData()
    }, [selectedYear, selectedSellerName])

    /*const fetchNegotiations = async () => {
        try {
            const { GetNegotiations } = await import('@/libs/CRMApi/NegotiationsRequests')
            const response = await GetNegotiations()

            setNegotiationsList(response)
        } catch (error) {
            console.error('Error al cargar negociaciones:', error)
        }
    }*/


    const fetchData = async () => {
        try {
            setLoading(true)

            const response = await GetSupervisionNegociaciones(
                1, // pageNumber
                1000, // pageSize
                selectedYear,
                selectedSellerName || ''
            )


            const sellerMap = response.map((item: any) => ({
                dealId: Number(item.number),
                sellerId: Number(item.sellerId)
            }))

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

    const handleEditNegotiation = async (dealId: number, readOnly: boolean = false) => {
        setIsReadOnly(readOnly)
        setDrawerOpen(true)
        setLoadingNegotiation(true)

        try {
            const { GetNegotiationbyId } = await import('@/libs/CRMApi/NegotiationsRequests')
            const negotiation = await GetNegotiationbyId(dealId)

            if (negotiation && typeof negotiation === 'object') {
                setCurrentNegotiation(negotiation)

                const task: TaskType = {
                    id: negotiation.dealsId,
                    title: negotiation.companyName,
                    description: negotiation.dealDescription,
                    PlanPrice: negotiation.totalAmount,
                    badgeText: [negotiation.productName, negotiation.totalAmount.toString()],
                    attachments: 0,
                    comments: 0,
                    assigned: [
                        { src: negotiation.salesPersonPhoto, name: negotiation.salesPersonName }
                    ],
                    dueDate: new Date(negotiation.finalDate),
                    phaseId: negotiation.phaseId,
                    appStatus: negotiation.appStatusProspect
                }

                setCurrentTask(task)
                dispatch(getCurrentTask(dealId))
            }
        } catch (error) {
            console.error('Error al cargar negociación:', error)
        } finally {
            setLoadingNegotiation(false)
        }
    }

    const handleNegotiationUpdated = () => {
        fetchData()
    }

    const handleOpenDetalle = (dealId: number, description: string, type: 'LLAMADA' | 'VISITA' | 'TAREA') => {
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
            }
        } catch (error) {

            setSellers([])
        }
    }

    const handleSellerSelected = (selectedSellerId: string) => {
        if (selectedSellerId === '0' || selectedSellerId === '00' || !selectedSellerId) {
            setSelectedSellerName('')

            return
        }

        const seller = sellers.find(s =>
            String(s.sellerId) === selectedSellerId ||
            String(s.sellerId).padStart(2, '0') === selectedSellerId
        )

        if (seller) {
            setSelectedSellerName(seller.nombre)
        }
    }

    const filteredData = useMemo(() => {
        return data.filter(item => {
            const etapaMatch = !selectedEtapa || item.phase === selectedEtapa
            const productoMatch = !selectedProducto || item.product === selectedProducto

            const vendedorMatch = !selectedSellerName ||
                item.sellerName.toLowerCase().includes(selectedSellerName.toLowerCase())

            const tipoMatch = !selectedTipo || item.tipo === selectedTipo

            return etapaMatch && productoMatch && vendedorMatch && tipoMatch
        })
    }, [data, selectedEtapa, selectedProducto, selectedSellerName, selectedTipo])

    const getAvatar = (params: { avatar: string; name: string }) => {
        const { avatar } = params

        return <CustomAvatar src={avatar} size={34} />
    }

    const columns = useMemo<ColumnDef<SupervidorNegociacionDTO, any>[]>(
        () => [
            columnHelper.display({
                id: 'action',
                header: '',
                cell: ({ row }) => (
                    <OptionMenu
                        iconClassName='text-[22px] text-textSecondary'
                        options={[
                            {
                                text: 'Ver Negociación',
                                icon: 'tabler-eye text-[22px]',
                                menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => {
                                        handleEditNegotiation(row.original.number, true)
                                    }
                                }
                            },
                            {
                                text: 'Editar Negociación',
                                icon: 'tabler-edit text-[22px]',
                                menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => {
                                        handleEditNegotiation(row.original.number, false)
                                    }
                                }
                            },
                            {
                                text: 'Agendar Cita',
                                icon: 'tabler-calendar-event text-[22px]',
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
                                icon: 'tabler-phone-call text-[22px]',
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
                                        setSelectedNegotiationForTask(row.original.number)
                                        setOpenTaskDialog(true)
                                    }
                                }
                            },
                            ...(valor.usuarioid == 3077 ? [{
                                text: 'Eliminar',
                                icon: 'tabler-trash text-[22px]',
                                menuItemProps: {
                                    className: 'flex items-center gap-2',
                                    style: { color: 'red' },
                                    onClick: () => {
                                        handleDeleteClick(row.original.number, row.original.clientProspectName)
                                    }
                                }
                            }] : [])
                        ]}
                    />
                ),
                enableSorting: false
            }),
            columnHelper.accessor('number', {
                header: 'NUMERO',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.number}
                    </Typography>
                )
            }),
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
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.clientProspectName}
                    </Typography>
                )
            }),
            columnHelper.accessor('phase', {
                header: 'ETAPA',
                cell: ({ row }) => {
                    const phaseConfig = getPhaseConfig(row.original.phase)

                    return (
                        <div className='flex justify-center'>
                            <Chip
                                label={row.original.phase}
                                color={phaseConfig.color}
                                variant='tonal'
                                size='small'
                                icon={<i className={phaseConfig.icon} />}
                            />
                        </div>
                    )
                }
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
            columnHelper.accessor('product', {
                header: 'PRODUCTO',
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
            columnHelper.accessor('sellerName', {
                header: 'VENDEDOR',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        {getAvatar({ avatar: row.original.sellerPhoto, name: row.original.sellerName })}
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.sellerName}
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                                {row.original.sellerEmail}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('callings', {
                header: 'LLAMADAS',
                cell: ({ row }) => (
                    <Typography
                        className={`font-medium text-center ${row.original.callings > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
                        color={row.original.callings > 0 ? 'primary' : 'text.primary'}
                        onClick={() => row.original.callings > 0 && handleOpenDetalle(row.original.number, row.original.description, 'LLAMADA')}
                        sx={row.original.callings > 0 ? {
                            textDecoration: 'underline',
                            '&:hover': {
                                fontWeight: 'bold'
                            }
                        } : {}}
                    >
                        {row.original.callings > 0 ? row.original.callings : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('visits', {
                header: 'VISITAS',
                cell: ({ row }) => (
                    <Typography
                        className={`font-medium text-center ${row.original.visits > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
                        color={row.original.visits > 0 ? 'primary' : 'text.primary'}
                        onClick={() => row.original.visits > 0 && handleOpenDetalle(row.original.number, row.original.description, 'VISITA')}
                        sx={row.original.visits > 0 ? {
                            textDecoration: 'underline',
                            '&:hover': {
                                fontWeight: 'bold'
                            }
                        } : {}}
                    >
                        {row.original.visits > 0 ? row.original.visits : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('tasks', {
                header: 'TAREAS',
                cell: ({ row }) => (
                    <Typography
                        className={`font-medium text-center ${row.original.tasks > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
                        color={row.original.tasks > 0 ? 'primary' : 'text.primary'}
                        onClick={() => row.original.tasks > 0 && handleOpenDetalle(row.original.number, row.original.description, 'TAREA')}
                        sx={row.original.tasks > 0 ? {
                            textDecoration: 'underline',
                            '&:hover': {
                                fontWeight: 'bold'
                            }
                        } : {}}
                    >
                        {row.original.tasks > 0 ? row.original.tasks : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('solicitudes', {
                header: 'SOLICITUDES',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.solicitudes > 0 ? row.original.solicitudes : '-'}
                    </Typography>
                )
            })
        ],
        []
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

    const handleDeleteDeal = async () => {
        setConfirmDelete(false)

        try {
            await DisableDeal(selectedDealForDelete.id)
            setAlert({ message: 'Negociación eliminada exitosamente', severity: 'success' })

            // Refresh data
            fetchData()

            // Auto hide alert after 3 seconds
            setTimeout(() => setAlert(null), 3000)
        } catch (error) {
            console.error('Error disabling deal:', error)
            setAlert({ message: 'Error al eliminar la negociación', severity: 'error' })

            // Auto hide alert after 3 seconds
            setTimeout(() => setAlert(null), 3000)
        }
    }

    const handleDeleteClick = (dealId: number, dealName: string) => {
        setSelectedDealForDelete({ id: dealId, name: dealName })
        setConfirmDelete(true)
    }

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

            <Dialog
                open={confirmDelete}
                onClose={() => setConfirmDelete(false)}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">
                    Confirmar eliminación
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        {`¿Estás seguro de que deseas eliminar la negociación de "${selectedDealForDelete.name}"? Esta acción no se puede deshacer.`}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmDelete(false)} color="primary">
                        Cancelar
                    </Button>
                    <Button onClick={handleDeleteDeal} color="error" autoFocus>
                        Eliminar
                    </Button>
                </DialogActions>
            </Dialog>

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

            <NewTaskDialog
                open={openTaskDialog}
                onClose={() => setOpenTaskDialog(false)}
                negotiationId={selectedNegotiationForTask}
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
                            <MenuItem value=''>Etapa</MenuItem>
                            <MenuItem value='Nueva'>Nueva</MenuItem>
                            <MenuItem value='Presentación'>Presentación</MenuItem>
                            <MenuItem value='Cotización'>Cotización</MenuItem>
                            <MenuItem value='Propuesta'>Propuesta</MenuItem>
                            <MenuItem value='Ganadas'>Ganadas</MenuItem>
                            <MenuItem value='Firmado'>Firmado</MenuItem>
                            <MenuItem value='Perdida'>Perdida</MenuItem>
                            <MenuItem value='Producción'>Producción</MenuItem>
                            <MenuItem value='Firmado y Cerrado'>Firmado y Cerrado</MenuItem>
                            <MenuItem value='En el cliente'>En el cliente</MenuItem>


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

                <div className='overflow-x-auto'>
                    <table className={tableStyles.table}>
                        <thead>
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
                                    .rows.slice(0, table.getState().pagination.pageSize)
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
