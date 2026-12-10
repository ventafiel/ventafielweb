'use client'

import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import { Card, TablePagination } from '@mui/material'
import TablePaginationComponent from '@/components/TablePaginationComponent'


// React Imports
import { useState, useEffect, useMemo } from 'react'

import CardContent from '@mui/material/CardContent'

import MenuItem from '@mui/material/MenuItem'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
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


import Buttonexport from '@/components/utils/Buttonexport'


// import type { ThemeColor } from '@core/types'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetUserIDBySeller, GetNegotiationbyId, DisableDealNegociaciones } from '@/libs/CRMApi/NegotiationsRequests'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Chip from '@mui/material/Chip'

import CustomAvatar from '@/@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'
import KanbanDrawer from '@/components/Negotiations/kanban/KanbanDrawer'
import NewInteractionDialog from '@/components/Negotiations/kanban/Dialogs/NewInteractionDialog'
import AgendarCita from '@/components/Negotiations/kanban/Dialogs/AgendarCita'
import NewTaskDialog from '@/components/Negotiations/kanban/Dialogs/NewTaskDialog'
import InternalServiceRequestsTable from '@/components/CRM/Negociaciones/InternalServiceRequests/InternalServiceRequestsTable'
import AgendarPresentacionDialog from '@/components/CRM/Negociaciones/Calendario/AgendarPresentacionDialog'
import {
    getPhaseHexColor,
    getProductColor,
    type SupervidorNegociacionDTO,
    type Phases
} from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import { useAtom } from 'jotai'
import { PhasesAtom } from '@/components/CRM/Negociaciones/Navigation'
import type { ColumnType, TaskType, NegotiationType } from '@/types/apps/kanbanTypes'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '@/redux-store'
import { getCurrentTask } from '@/redux-store/slices/kanban'
import { MagyNetApi } from '@/libs/ApiConfi';

type ReporteCierreDetailsProps = {
    open: boolean
    onClose: () => void
    month: number
    year: number
    sellerId: number
    phaseId: number
}
export type NegotiationType2 = {
    DealsId: number
    Cod_Vendor: null
    PhaseDescription: null
    DealDescription: string
    PhaseId: number
    TypeUser: string
    ContactName: string
    PhaseName: null
    CustomerName: null
    ContactCustomerName: string
    CompanyName: string
    CustomerCode: null
    ContactDocument: string
    VatRegistrationNumberContact: string
    VatRegistrationNumberCustomer: null
    AddressCustomer: null
    Address2Customer: null
    CityCustomer: null
    AddressContact: string
    Address2Contact: string
    CityContact: string
    AccountReceivableExecCustomer: null
    CustomerServiceExecCustomer: null
    CustomerServiceExecContact: number
    CustomerEmail: null
    ContactEmail: string
    CustomerPhone: null
    ContactPhone: string
    ProductID: number
    ProductName: string
    UnitPrice: number
    Quantity: number
    TotalAmount: number
    CurrencyID: number
    InitialDate: string
    DaysLate: number
    FinalDate: string
    LastUpdatedAt: string
    DayOnPhase: number
    SellerId: number
    CalendarId: null
    SalesPersonName: string
    SalesPersonPhoto: string
    CreatedBy: number
    CreatedPersonName: string
    CreatedPersonPhoto: string
    SupportSellerId: number
    SupportSellerName: string
    SupportSellerPhoto: string
    Reason: null
    Question1: null
    Question2: null
    CompanyID: string
    Clasificacion: string
    January: null
    February: null
    March: null
    April: null
    May: null
    June: null
    July: null
    August: null
    September: null
    October: null
    November: null
    December: null
    Total: null
    NavSalesPerson: boolean
}

const columnHelper = createColumnHelper<NegotiationType2>()

const formatDate = (value?: string | null) => {
    if (!value) return '-'

    const d = new Date(value)

    return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('es-DO')
}

const formatPrice = (value: number | string | null | undefined) => {
    if (value === null || value === undefined || value === '') return '$0.00'

    const cleanValue = typeof value === 'string' ? value.replace(/,/g, '') : value
    const num = Number(cleanValue)

    if (isNaN(num)) return '$0.00'

    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const ExpandableText = ({ text, max = 150 }: { text: string; max?: number }) => {
    const [expanded, setExpanded] = useState(false)

    if (!text || text.length <= max) return <>{text || '-'}</>

    return (
        <>
            {expanded ? text : `${text.slice(0, max).trimEnd()}… `}
            <span
                className='text-primary cursor-pointer underline ml-1'
                onClick={() => setExpanded(e => !e)}
            >
                {expanded ? 'Ver menos' : 'Ver más'}
            </span>
        </>
    )
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const ReporteCierreDetails = ({ open, onClose, month, year, sellerId, phaseId }: ReporteCierreDetailsProps) => {
    const [data, setData] = useState<NegotiationType2[]>([])
    const [loading, setLoading] = useState(false)
    const [globalFilter, setGlobalFilter] = useState('')
    const [rowSelection, setRowSelection] = useState({})
    const [UserID, setUserID] = useState<number>(0)
    const dispatch = useDispatch<AppDispatch>()
    const [drawerOpen, setDrawerOpen] = useState(false)
    const [isReadOnly, setIsReadOnly] = useState(true)
    const [currentTask, setCurrentTask] = useState<TaskType | undefined>(undefined)
    const [currentNegotiation, setCurrentNegotiation] = useState<NegotiationType | undefined>(undefined)
    const [kanbanColumns, setKanbanColumns] = useState<ColumnType[]>([])
    const [loadingNegotiation, setLoadingNegotiation] = useState(false)

    // States para las acciones replicadas desde SupervisionNegociacionesTable.
    const [openInteractionDialog, setOpenInteractionDialog] = useState(false)
    const [selectedInteractionDealId, setSelectedInteractionDealId] = useState<number>(0)
    const [interactionType, setInteractionType] = useState<'LLAMADA' | 'VISITA'>('LLAMADA')

    const [openAgendarCita, setOpenAgendarCita] = useState(false)
    const [typeAgenda, setTypeAgenda] = useState<number>(1)
    const [selectedDealForCita, setSelectedDealForCita] = useState({ id: 0, title: '', description: '', sellerId: '' })

    const [openAgendarPresentacion, setOpenAgendarPresentacion] = useState(false)
    const [selectedDealForPresentacion, setSelectedDealForPresentacion] = useState({ id: 0, title: '', description: '' })

    const [actualDealId, setActualDealId] = useState<number | undefined>(undefined)
    const [handleNewTask, setHandleNewTask] = useState(false)
    const [internalRequestDialogOpen, setInternalServiceRequestsDialogOpen] = useState(false)
    const [sellerIdFromDeal, setSellerIdFromDeal] = useState<string>("")

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [deleteDealId, setDeleteDealId] = useState<number | null>(null)
    const [deleteReason, setDeleteReason] = useState('')
    const [deleting, setDeleting] = useState(false)
    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

    const [nPhases] = useAtom<Phases[]>(PhasesAtom)

    const valor = JSON.parse(localStorage.getItem('Values')!)

    const handleClose = () => {
        onClose()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const handleViewNegotiation = async (dealId: number, description: string, readOnly: boolean = true) => {

        setIsReadOnly(readOnly)
        setDrawerOpen(true)
        setLoadingNegotiation(true)

        try {
            const negotiation = await GetNegotiationbyId(dealId)

            if (negotiation) {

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
            } else {

                console.warn('Negociación no encontrada:', dealId)
                setDrawerOpen(false)
            }
        } catch (error) {

            console.error('Error al abrir negociación:', error)
            setDrawerOpen(false)
        } finally {

            setLoadingNegotiation(false)
        }
    }


    const getUserId = () => {
        GetUserIDBySeller(valor.sellerId).then(userId => {
            setUserID(userId)
        })
    }

    useEffect(() => {
        if (UserID !== 0) {
            getUserId()
        }
    }, [UserID])

    const fetchData = async () => {
        setLoading(true)

        try {
            const token = await getToken()

            const response = await fetch(
                `${MagyNetApi}/deals/DealReportByPhase?companyID=VF&Year=${year}&DealsMonth=${month}&SellerId=${sellerId}&PhaseID=${phaseId}&DateFilter=3&Close=true&limit=9999&Page=1&currentUserId=1369&CompanySelected=TB`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (response.ok) {
                const result = await response.json()

                setData(result.Items || [])
            } else {
                console.error('Error fetching data:', response.statusText)
                setData([])
            }

        } catch (error) {
            console.error('Error fetching data:', error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (open && month) {
            fetchData()
        }
    }, [open, month])

   /* const getAvatar = (params: Pick<any, 'avatar'>) => {
        const { avatar } = params

        return <CustomAvatar src={avatar} size={34} />
    }*/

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

    // Construye las opciones del OptionMenu para una negociación cerrada.
    // Mismo conjunto de acciones que SupervisionNegociacionesTable, adaptado al shape NegotiationType2.
    const buildDealActionMenuOptions = (deal: NegotiationType2) => {
        const titleForDialogs = deal.CompanyName || deal.ContactName || ''
        const description = deal.DealDescription || ''

        return [
            {
                text: 'Ver Negociación',
                icon: 'tabler-eye text-[22px]',
                menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => handleViewNegotiation(deal.DealsId, description, true)
                }
            },
            {
                text: 'Editar Negociación',
                icon: 'tabler-edit text-[22px]',
                menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => handleViewNegotiation(deal.DealsId, description, false)
                }
            },
            {
                text: 'Agendar Cita',
                icon: 'tabler-calendar-plus text-[22px]',
                menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                        setSelectedDealForCita({ id: deal.DealsId, title: titleForDialogs, description, sellerId: deal.SellerId.toString() })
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
                        setSelectedDealForCita({ id: deal.DealsId, title: titleForDialogs, description, sellerId: deal.SellerId.toString() })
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
                        setSelectedDealForPresentacion({ id: deal.DealsId, title: titleForDialogs, description })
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
                        setSelectedInteractionDealId(deal.DealsId)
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
                        setSelectedInteractionDealId(deal.DealsId)
                        setInteractionType('VISITA')
                        setOpenInteractionDialog(true)
                    }
                }
            },
            {
                text: '+ Tareas',
                icon: 'tabler-checkbox text-[22px]',
                menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                        setActualDealId(deal.DealsId)
                        setSellerIdFromDeal(deal.SellerId.toString())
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
                        setActualDealId(deal.DealsId)
                        setSellerIdFromDeal(deal.SellerId.toString())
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
                                setDeleteDealId(deal.DealsId)
                                setDeleteReason('')
                                setDeleteDialogOpen(true)
                            }
                        }
                    }]
                    : []
            )
        ]
    }

    const columns = useMemo<ColumnDef<NegotiationType2, any>[]>(
        () => [
            columnHelper.display({
                header: 'ACTION',
                cell: ({ row }) => (
                    <OptionMenu
                        iconClassName='text-[22px] text-textSecondary'
                        disablePortal={false}
                        options={buildDealActionMenuOptions(row.original)}
                    />
                )
            }),
            columnHelper.accessor('DealDescription', {
                header: 'Descripción de Oportunidad',
                cell: ({ row }) => (
                    <Typography
                        className='font-medium'
                        color='text.primary'
                        sx={{ maxWidth: 320, whiteSpace: 'normal', wordBreak: 'break-word', overflowWrap: 'break-word' }}
                    >
                        <ExpandableText text={row.original.DealDescription} max={150} />
                    </Typography>
                )
            }),
            columnHelper.accessor('PhaseName', {
                header: () => <div className='text-center w-full'>Etapa</div>,
                cell: ({ row }) => {
                    const phase =
                        row.original.PhaseName ||
                        row.original.PhaseDescription ||
                        nPhases.find(p => p.Id === row.original.PhaseId)?.Name ||
                        ''

                    return (
                        <div className='flex justify-center'>
                            {phase ? (
                                <Chip
                                    label={phase}
                                    size='small'
                                    style={{
                                        backgroundColor: getPhaseHexColor(phase),
                                        color: '#fff',
                                        fontWeight: 500
                                    }}
                                />
                            ) : (
                                <Typography color='text.secondary'>-</Typography>
                            )}
                        </div>
                    )
                }
            }),
            columnHelper.accessor('ProductName', {
                header: () => <div className='text-center w-full'>Producto</div>,
                cell: ({ row }) => (
                    <div className='flex justify-center'>
                        {row.original.ProductName ? (
                            <Chip
                                label={row.original.ProductName}
                                color={getProductColor(row.original.ProductName)}
                                variant='tonal'
                                size='small'
                            />
                        ) : (
                            <Typography color='text.secondary'>-</Typography>
                        )}
                    </div>
                )
            }),
            columnHelper.accessor('Quantity', {
                header: 'Cantidad',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.Quantity}
                    </Typography>
                )
            }),
            columnHelper.accessor('UnitPrice', {
                header: 'P.Unitario',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {formatPrice(row.original.UnitPrice)}
                    </Typography>
                )
            }),
            columnHelper.accessor('ContactName', {
                header: 'Contacto',
                cell: ({ row }) => (
                    <Typography
                        className='font-medium'
                        color='text.primary'
                        sx={{
                            maxWidth: 180,
                            whiteSpace: 'normal',
                            overflowWrap: 'break-word',
                            fontSize: '0.8125rem'
                        }}
                    >
                        {row.original.ContactName}
                    </Typography>
                )
            }),
            columnHelper.accessor('InitialDate', {
                header: 'Fecha de Propuesta',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {formatDate(row.original.InitialDate)}
                    </Typography>
                )
            }),
            columnHelper.accessor('FinalDate', {
                header: 'Fecha de Cierre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {formatDate(row.original.FinalDate)}
                    </Typography>
                )
            }),
            columnHelper.accessor('SalesPersonName', {
                header: 'Vendedor',
                cell: ({ row }) => (
                    <div className='flex items-center gap-2' style={{ maxWidth: 180 }}>
                        <CustomAvatar src={row.original.SalesPersonPhoto} size={28} />
                        <Typography
                            className='font-medium'
                            color='text.primary'
                            sx={{
                                whiteSpace: 'normal',
                                overflowWrap: 'break-word',
                                fontSize: '0.8125rem',
                                minWidth: 0
                            }}
                        >
                            {row.original.SalesPersonName}
                        </Typography>
                    </div>
                )
            }),
            columnHelper.accessor('SupportSellerName', {
                header: 'Soporte de Venta',
                cell: ({ row }) => (
                    row.original.SupportSellerName && row.original.SupportSellerName !== 'null' ? (
                        <div className='flex items-center gap-2' style={{ maxWidth: 180 }}>
                            <CustomAvatar src={row.original.SupportSellerPhoto} size={28} />
                            <Typography
                                className='font-medium'
                                color='text.primary'
                                sx={{
                                    whiteSpace: 'normal',
                                    overflowWrap: 'break-word',
                                    fontSize: '0.8125rem',
                                    minWidth: 0
                                }}
                            >
                                {row.original.SupportSellerName}
                            </Typography>
                        </div>
                    ) : (
                        <Typography className='font-medium' color='text.secondary'>
                            N/A
                        </Typography>
                    )
                )
            }),
        ],
        [handleViewNegotiation, nPhases]
    )

    const filteredData = useMemo(() => {
        return data;

        // return data.filter(item => {
        //     const phase = (
        //         item.PhaseName ||
        //         item.PhaseDescription ||
        //         nPhases.find(p => p.Id === item.PhaseId)?.Name ||
        //         ''
        //     ).toLowerCase().trim()

        //     const phaseId = Number(item.PhaseId)

        //     if (phaseId === 6 || phaseId === 8) return false
        //     if (phase.includes('ganad') || phase.includes('perdid')) return false

        //     return true
        // })
    }, [data, nPhases])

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
                pageSize: 10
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

            <Drawer
                open={open}
                anchor='right'
                variant='temporary'
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400, md: 1500 } } }}
                onClose={handleClose}
            >
                <div className='flex justify-between items-center pli-6 plb-5 border-be'>
                    <Typography variant='h5'>Cierres</Typography>
                    <IconButton size='small' onClick={handleClose}>
                        <i className='tabler-x text-2xl text-textPrimary' />
                    </IconButton>
                </div>
                <div>
                    <Card>
                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                            <div className='flex items-center justify-between gap-4'>
                                <div className='flex items-center gap-2'>
                                    <CustomTextField
                                        select
                                        value={table.getState().pagination.pageSize}
                                        onChange={e => table.setPageSize(Number(e.target.value))}
                                        className='is-[70px]'
                                        disabled={loading}
                                    >
                                        <MenuItem value='10'>10</MenuItem>
                                        <MenuItem value='25'>25</MenuItem>
                                        <MenuItem value='50'>50</MenuItem>
                                    </CustomTextField>
                                </div>
                            </div>
                            <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                                <Buttonexport data={filteredData} />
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
                                                        <>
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
                                                        </>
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
            </Drawer>

            {/* Dialogs disparados por las opciones del OptionMenu */}
            <NewInteractionDialog
                open={openInteractionDialog}
                onClose={() => setOpenInteractionDialog(false)}
                dealId={selectedInteractionDealId}
                type={interactionType}
            />

            <AgendarCita
                type={typeAgenda}
                open={openAgendarCita}
                onClose={() => setOpenAgendarCita(false)}
                title={selectedDealForCita.title}
                dealId={selectedDealForCita.id}
                sellerId={selectedDealForCita.sellerId}
                description={selectedDealForCita.description}
            />

            <NewTaskDialog
                open={handleNewTask}
                onClose={() => setHandleNewTask(false)}
                negotiationId={actualDealId}
            />

            <InternalServiceRequestsTable
                dealId={actualDealId}
                sellerId={sellerIdFromDeal}
                internalRequestDialogOpen={internalRequestDialogOpen}
                setInternalServiceRequestsDialogOpen={setInternalServiceRequestsDialogOpen}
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

            {/* full negotiation edit/view drawer */}
            {drawerOpen && (
                <KanbanDrawer
                    task={currentTask}
                    currentNegotiation={currentNegotiation}
                    drawerOpen={drawerOpen}
                    setDrawerOpen={setDrawerOpen}
                    dispatch={dispatch}
                    columns={kanbanColumns}
                    setColumns={setKanbanColumns}
                    NegotiantionCreated={() => {}}
                    whatsFor="edit"
                    readOnly={isReadOnly}
                    loading={loadingNegotiation}
                />
            )}
        </div>
    )
}

export default ReporteCierreDetails
