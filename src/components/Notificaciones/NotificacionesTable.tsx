'use client'

// React Imports
import { useCallback, useEffect, useState, useMemo } from 'react'
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import { Alert, CircularProgress } from '@mui/material'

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
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import OptionMenu from '@/@core/components/option-menu'
import MetricasDrawer from './MetricasDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import { TraduccionPages } from '@/utils/TraduccionPages'

// API Imports
import {
    GetNotificacionesTable,
    GetNotificationMetrics,
    GetNotificationJobStatus,
    UpdateNotificationStatus,
    NotificationDelete
} from '@/libs/Notifications/NotificationMain'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

// Types
/**
 * Estructura cruda de notificacion con variantes de llaves del backend.
 */
type NotificacionAPI = {
    id?: number
    NotificacionId?: number
    notificacionId?: number
    notificationId?: number
    titulo: string
    estado: number
    fecha: string
    audiencia: number | string
    sucursal?: string
    imageUrl?: string
    imagen?: string
}

/**
 * Fila de notificacion adaptada para render en la tabla.
 */
type Notificacion = {
    id: number
    notificacionId: number | null
    titulo: string
    estado: string
    audiencia: string
    fecha: string
    sucursal: string
    imagen: string
}

/**
 * Payload de metricas asociado a una notificacion.
 */
type NotificationMetrics = {
    alcance: number
    interacciones: number
    visualizaciones: number
    visualizacionesPorFecha: Array<{
        fecha: string
        visualizaciones: number
    }>
}

const PENDING_NOTIFICATION_JOBS_KEY = 'pendingNotificationJobs'

/**
 * Obtiene los identificadores de jobs masivos que continúan pendientes de seguimiento.
 *
 * @returns Lista normalizada de identificadores almacenados en la sesión actual.
 */
const getPendingNotificationJobs = (): string[] => {
    try {
        const storedJobs = sessionStorage.getItem(PENDING_NOTIFICATION_JOBS_KEY)
        const pendingJobs = storedJobs ? JSON.parse(storedJobs) : []

        return Array.isArray(pendingJobs) ? pendingJobs.map(String).filter(Boolean) : []
    } catch {
        return []
    }
}

/**
 * Persiste los jobs masivos pendientes y elimina la clave cuando no quedan procesos por consultar.
 *
 * @param jobIds - Identificadores de jobs que deben continuar bajo polling.
 */
const setPendingNotificationJobs = (jobIds: string[]) => {
    if (jobIds.length === 0) {
        sessionStorage.removeItem(PENDING_NOTIFICATION_JOBS_KEY)

        return
    }

    sessionStorage.setItem(PENDING_NOTIFICATION_JOBS_KEY, JSON.stringify(Array.from(new Set(jobIds))))
}

/**
 * Filtro difuso global usado por tanstack table.
 */
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({ itemRank })

    return itemRank.passed
}

/**
 * Input de texto con onChange diferido para reducir recalculos de filtro.
 */
const DebouncedInput = ({
    value: initialValue,
    onChange,
    debounce = 500,
    ...props
}: {
    value: string | number
    onChange: (value: string | number) => void
    debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
    const [value, setValue] = useState(initialValue)

    useEffect(() => {
        setValue(initialValue)
    }, [initialValue])

    useEffect(() => {
        const timeout = setTimeout(() => {
            onChange(value)
        }, debounce)

        return () => clearTimeout(timeout)
    }, [value, debounce, onChange])

    return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const columnHelper = createColumnHelper<Notificacion>()

/**
 * Resuelve el identificador de notificacion entre variantes de llaves.
 */
const getNotificationApiId = (item: NotificacionAPI): number | null => {
    if (typeof item.NotificacionId === 'number') return item.NotificacionId
    if (typeof item.notificacionId === 'number') return item.notificacionId
    if (typeof item.notificationId === 'number') return item.notificationId
    if (typeof item.id === 'number') return item.id

    return null
}

/**
 * Usa el id del backend si existe; en caso contrario usa un fallback local.
 */
const getNotificationId = (item: NotificacionAPI, fallback: number) => {
    return getNotificationApiId(item) ?? fallback
}

/**
 * Mapea codigo de estado numerico a etiqueta localizada.
 */
const getEstadoLabel = (estado: number, labels: { active: string; scheduled: string; inactive: string }): string => {
    switch (estado) {
        case 0:
            return labels.active
        case 1:
            return labels.scheduled
        case 2:
            return labels.inactive
        default:
            return labels.active
    }
}

/**
 * Mapea valor de audiencia (numerico o string) a etiqueta localizada.
 */
const getAudienciaLabel = (
    audiencia: number | string,
    labels: {
        inactiveDays: string
        withoutBuyingDays: string
        all: string
        inactive30: string
        inactive21: string
        inactive14: string
        newUsers: string
    }
): string => {
    if (typeof audiencia === 'string') {
        const inactivosMatch = audiencia.match(/^inactivos_(\d+)$/i)

        if (inactivosMatch) {
            return `${labels.inactiveDays} ${inactivosMatch[1]} dias`
        }

        const sinComprarMatch = audiencia.match(/^comprar_(\d+)$/i)

        if (sinComprarMatch) {
            return `${labels.withoutBuyingDays} ${sinComprarMatch[1]} dias`
        }

        if (audiencia.toLowerCase() === 'todos') {
            return labels.all
        }

        return audiencia
    }

    switch (audiencia) {
        case 0:
            return labels.all
        case 1:
            return labels.inactive30
        case 2:
            return labels.inactive21
        case 3:
            return labels.inactive14
        case 4:
            return labels.newUsers
        default:
            return labels.all
    }
}

/**
 * Callbacks de tabla para crear y refrescar desde el exterior.
 */
type NotificacionesTableProps = {

    /** Callback opcional ejecutado cuando el usuario solicita crear una notificación. */
    onCreateClick?: () => void

    /** Valor externo que fuerza una nueva consulta de la tabla cuando cambia. */
    refreshTable?: number
}

/**
 * Tabla de gestion de notificaciones con filtros, cambio de estado y metricas.
 */
const NotificacionesTable = ({ onCreateClick, refreshTable }: NotificacionesTableProps) => {
    const params = useParams()
    const locale = Array.isArray(params?.lang) ? params.lang[0] : params?.lang
    const dictionary = TraduccionPages(params)?.Notificaciones
    const localeCode = locale === 'es' ? 'es-ES' : locale === 'fr' ? 'fr-FR' : locale === 'ar' ? 'ar-SA' : 'en-US'

    const statusLabels = useMemo(() => ({
        active: dictionary?.StatusActive ?? 'Activo',
        scheduled: dictionary?.StatusScheduled ?? 'Programado',
        inactive: dictionary?.StatusInactive ?? 'Inactivo'
    }), [dictionary?.StatusActive, dictionary?.StatusScheduled, dictionary?.StatusInactive])

    const audienceLabels = useMemo(() => ({
        inactiveDays: dictionary?.AudienceInactiveDays ?? 'Inactivos',
        withoutBuyingDays: dictionary?.AudienceWithoutBuyingDays ?? 'Sin comprar',
        all: dictionary?.AudienceAll ?? 'Todos',
        inactive30: dictionary?.AudienceInactive30 ?? 'Inactivos 30 dias',
        inactive21: dictionary?.AudienceInactive21 ?? 'Inactivos 21 dias',
        inactive14: dictionary?.AudienceInactive14 ?? 'Inactivos 14 dias',
        newUsers: dictionary?.AudienceNewUsers ?? 'Nuevos usuarios'
    }), [
        dictionary?.AudienceInactiveDays,
        dictionary?.AudienceWithoutBuyingDays,
        dictionary?.AudienceAll,
        dictionary?.AudienceInactive30,
        dictionary?.AudienceInactive21,
        dictionary?.AudienceInactive14,
        dictionary?.AudienceNewUsers
    ])

    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('')
    const [loading, setLoading] = useState(false)
    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
    const [metricasDrawerOpen, setMetricasDrawerOpen] = useState(false)
    const [selectedNotificacion, setSelectedNotificacion] = useState<Notificacion | null>(null)
    const [selectedMetrics, setSelectedMetrics] = useState<NotificationMetrics | null>(null)
    const [loadingMetrics, setLoadingMetrics] = useState(false)
    const [statusAnchorEl, setStatusAnchorEl] = useState<HTMLElement | null>(null)
    const [statusMenuNotificationId, setStatusMenuNotificationId] = useState<number | null>(null)
    const [data, setData] = useState<Notificacion[]>([])

    const openStatusMenu = Boolean(statusAnchorEl)

    const fetchNotificaciones = useCallback(async () => {
        setLoading(true)

        try {
            const valores = localStorage.getItem('Values')

            if (!valores) {
                console.error('No se encontró empresaId en localStorage')

                return
            }

            const { empresaId } = JSON.parse(valores)
            const result: NotificacionAPI[] = await GetNotificacionesTable(empresaId)

            // Transform API data to table format
            const transformedData: Notificacion[] = result.map((item, index) => ({
                id: getNotificationId(item, index + 1),
                notificacionId: getNotificationApiId(item),
                titulo: item.titulo,
                estado: getEstadoLabel(item.estado, statusLabels),
                audiencia: getAudienciaLabel(item.audiencia, audienceLabels),
                fecha: new Date(item.fecha).toLocaleDateString(localeCode),
                sucursal: item.sucursal ?? 'todas',
                imagen: item.imageUrl ?? item.imagen ?? ''
            }))

            setData(transformedData)
        } catch (error) {
            console.error('Error al obtener notificaciones:', error)
            setAlert({
                message: dictionary?.ErrorLoadingNotifications ?? 'Error al cargar las notificaciones',
                severity: 'error'
            })
        } finally {
            setLoading(false)
        }
    }, [audienceLabels, dictionary?.ErrorLoadingNotifications, localeCode, statusLabels])

    // Fetch notifications from API
    useEffect(() => {
        fetchNotificaciones()
    }, [fetchNotificaciones, refreshTable])

    useEffect(() => {
        /**
         * Consulta el estado de los envíos masivos almacenados en la sesión.
         *
         * Los estados `succeeded` y `partial` recargan la tabla sin mostrar errores;
         * `failed` utiliza la alerta existente, mientras que `deleted` y las respuestas
         * HTTP 404 detienen el seguimiento para evitar polling indefinido.
         *
         * @returns Promesa que finaliza cuando todos los jobs pendientes fueron consultados.
         */
        const pollPendingJobs = async () => {
            const pendingJobs = getPendingNotificationJobs()

            if (pendingJobs.length === 0) return

            const completedJobs: string[] = []
            let shouldRefreshTable = false

            await Promise.all(
                pendingJobs.map(async jobId => {
                    try {
                        const job = await GetNotificationJobStatus(jobId)
                        const status = String(job?.status ?? '').toLowerCase()

                        if (status === 'succeeded' || status === 'partial') {
                            completedJobs.push(jobId)
                            shouldRefreshTable = true
                        }

                        if (status === 'failed') {
                            completedJobs.push(jobId)
                            setAlert({
                                message: job?.error || dictionary?.ErrorLoadingNotifications || 'No se pudo completar el envio de la notificacion',
                                severity: 'error'
                            })
                        }

                        if (status === 'deleted') {
                            completedJobs.push(jobId)
                        }
                    } catch (error) {
                        console.error('Error al consultar el job de notificacion:', error)

                        if ((error as { status?: number })?.status === 404) {
                            completedJobs.push(jobId)
                        }
                    }
                })
            )

            if (completedJobs.length > 0) {
                const nextPendingJobs = getPendingNotificationJobs().filter(jobId => !completedJobs.includes(jobId))

                setPendingNotificationJobs(nextPendingJobs)
            }

            if (shouldRefreshTable) {
                await fetchNotificaciones()
            }
        }

        pollPendingJobs()

        const interval = window.setInterval(pollPendingJobs, 3000)

        return () => window.clearInterval(interval)
    }, [dictionary?.ErrorLoadingNotifications, fetchNotificaciones])

    const getStatusColor = useCallback((status: string): 'success' | 'info' | 'warning' | 'error' | 'primary' | 'secondary' => {
        switch (status) {
            case statusLabels.active:
                return 'success'
            case statusLabels.scheduled:
                return 'info'
            case statusLabels.inactive:
                return 'secondary'
            default:
                return 'secondary'
        }
    }, [statusLabels.active, statusLabels.inactive, statusLabels.scheduled])

    const handleExport = () => {
        console.log('Exportar datos')
        setAlert({
            message: dictionary?.ExportInProgress ?? 'Exportacion en progreso...',
            severity: 'info'
        })
    }

    const handleCreateNotification = () => {
        if (onCreateClick) {
            onCreateClick()
        }
    }

    const handleDelete = useCallback(async (notificacionId: number | null) => {
        if (!notificacionId) {
            setAlert({
                message: dictionary?.ErrorNoNotificationIdDeactivate ?? 'No se encontro NotificacionId para inactivar',
                severity: 'error'
            })

            return
        }

        try {
            await NotificationDelete(notificacionId)
            await fetchNotificaciones()

            setAlert({
                message: dictionary?.NotificationDeactivatedSuccess ?? 'Notificacion inactivada correctamente',
                severity: 'success'
            })
        } catch (error) {
            console.error('Error al inactivar notificación:', error)
            setAlert({
                message: dictionary?.ErrorDeactivateNotification ?? 'No se pudo inactivar la notificacion',
                severity: 'error'
            })
        }
    }, [
        dictionary?.ErrorDeactivateNotification,
        dictionary?.ErrorNoNotificationIdDeactivate,
        dictionary?.NotificationDeactivatedSuccess,
        fetchNotificaciones
    ])

    const handleOpenStatusMenu = useCallback((event: React.MouseEvent<HTMLElement>, notificacionId: number | null) => {
        if (!notificacionId) {
            setAlert({
                message: dictionary?.ErrorNoNotificationIdStatus ?? 'No se encontro NotificacionId para cambiar estado',
                severity: 'error'
            })

            return
        }

        setStatusAnchorEl(event.currentTarget)
        setStatusMenuNotificationId(notificacionId)
    }, [dictionary?.ErrorNoNotificationIdStatus])

    const handleCloseStatusMenu = () => {
        setStatusAnchorEl(null)
    }

    const applyStatusChange = async (statusCode: 0 | 1 | 2) => {
        if (!statusMenuNotificationId) return

        const currentNotificationId = statusMenuNotificationId

        try {
            await UpdateNotificationStatus(currentNotificationId, statusCode)
            await fetchNotificaciones()

            setAlert({
                message: dictionary?.StatusUpdatedSuccess ?? 'Estado actualizado correctamente',
                severity: 'success'
            })
        } catch (error) {
            console.error('Error al actualizar estado:', error)
            setAlert({
                message: dictionary?.ErrorUpdateStatus ?? 'No se pudo actualizar el estado de la notificacion',
                severity: 'error'
            })
        } finally {
            handleCloseStatusMenu()
            setStatusMenuNotificationId(null)
        }
    }

    const handleViewMetrics = useCallback(async (notificacion: Notificacion) => {
        if (!notificacion.notificacionId) {
            setAlert({
                message: dictionary?.ErrorNoNotificationIdMetrics ?? 'No se encontro NotificacionId para metricas',
                severity: 'error'
            })

            return
        }

        setSelectedNotificacion(notificacion)
        setMetricasDrawerOpen(true)
        setLoadingMetrics(true)

        try {
            const metrics = await GetNotificationMetrics(notificacion.notificacionId)

            const visualizacionesPorFecha = Array.isArray(metrics?.visualizacionesPorFecha)
                ? metrics.visualizacionesPorFecha.map((item: { fecha?: string; visualizaciones?: number }) => ({
                    fecha: String(item?.fecha ?? ''),
                    visualizaciones: Number(item?.visualizaciones ?? 0)
                }))
                : []

            const visualizacionesFromDates = (() => {
                let total = 0

                for (const item of visualizacionesPorFecha) {
                    total += item.visualizaciones
                }

                return total
            })()

            const visualizacionesTotal = metrics?.visualizaciones ?? visualizacionesFromDates

            setSelectedMetrics({
                alcance: Number(metrics?.alcance ?? 0),
                interacciones: Number(metrics?.interacciones ?? 0),
                visualizaciones: Number(visualizacionesTotal ?? 0),
                visualizacionesPorFecha
            })
        } catch (error) {
            setSelectedMetrics(null)
            setAlert({
                message: dictionary?.ErrorLoadingMetrics ?? 'No se pudieron cargar las metricas de la notificacion',
                severity: 'error'
            })
        } finally {
            setLoadingMetrics(false)
        }
    }, [dictionary?.ErrorLoadingMetrics, dictionary?.ErrorNoNotificationIdMetrics])

    useEffect(() => {
        if (alert) {
            const timeout = setTimeout(() => {
                setAlert(null)
            }, 5000)

            return () => clearTimeout(timeout)
        }
    }, [alert])

    const columns = useMemo<ColumnDef<Notificacion, any>[]>(
        () => [
            {
                id: 'select',
                header: '',
                cell: ({ row }) => (
                    <OptionMenu
                        iconClassName='text-[22px] text-textSecondary'
                        options={[
                            {
                                text: dictionary?.ActionViewMetrics ?? 'Ver Metricas',
                                icon: 'tabler-chart-bar text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: () => handleViewMetrics(row.original)
                                }
                            },
                            {
                                text: dictionary?.ActionChangeStatus ?? 'Cambiar estado',
                                icon: 'tabler-circle-check text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: (event: React.MouseEvent<HTMLElement>) => handleOpenStatusMenu(event, row.original.notificacionId)
                                }
                            },
                            {
                                text: dictionary?.ActionDelete ?? 'Eliminar',
                                icon: 'tabler-trash text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: () => handleDelete(row.original.notificacionId)
                                }
                            }
                        ]}
                    />
                ),
                enableSorting: false
            },
            columnHelper.accessor('titulo', {
                header: dictionary?.TableHeaderNotification ?? 'NOTIFICACION',
                cell: ({ row }) => (
                    <div className='flex flex-col'>
                        <Typography color='text.primary' className='font-medium'>
                            {row.original.titulo}
                        </Typography>
                    </div>
                )
            }),
            columnHelper.accessor('estado', {
                header: dictionary?.TableHeaderStatus ?? 'ESTADO',
                cell: ({ row }) => (
                    <Chip
                        variant='tonal'
                        label={row.original.estado}
                        color={getStatusColor(row.original.estado)}
                        size='small'
                        className='capitalize'
                    />
                )
            }),
            columnHelper.accessor('audiencia', {
                header: dictionary?.TableHeaderAudience ?? 'AUDIENCIA',
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.audiencia}
                    </Typography>
                )
            }),
            columnHelper.accessor('fecha', {
                header: dictionary?.TableHeaderDate ?? 'FECHA',
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.fecha}
                    </Typography>
                )
            })
        ],
        [dictionary, getStatusColor, handleDelete, handleOpenStatusMenu, handleViewMetrics]
    )

    const filteredData = useMemo(() => {
        if (!statusFilter) return data

        return data.filter(item => item.estado === statusFilter)
    }, [data, statusFilter])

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
                pageSize: 7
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
                <CardHeader title={dictionary?.TableTitle ?? 'Tabla de Notificaciones Activas'} className='pbe-4' />

                <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
                    <div className='flex flex-col sm:flex-row gap-4 is-full sm:is-auto items-start sm:items-center'>
                        <CustomTextField
                            select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className='is-[200px]'
                            placeholder={dictionary?.SelectStatus ?? 'Seleccionar estado'}
                            SelectProps={{
                                displayEmpty: true
                            }}
                        >
                            <MenuItem value=''>{dictionary?.AllStatuses ?? 'Todos los estados'}</MenuItem>
                            <MenuItem value={statusLabels.active}>{statusLabels.active}</MenuItem>
                            <MenuItem value={statusLabels.scheduled}>{statusLabels.scheduled}</MenuItem>
                            <MenuItem value={statusLabels.inactive}>{statusLabels.inactive}</MenuItem>
                        </CustomTextField>

                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder={dictionary?.SearchNotifications ?? 'Buscar notificaciones...'}
                            className='is-full sm:is-[250px]'
                        />
                    </div>

                    <div className='flex gap-4 is-full sm:is-auto'>
                        <CustomTextField
                            select
                            value={table.getState().pagination.pageSize}
                            onChange={(e) => table.setPageSize(Number(e.target.value))}
                            className='is-[70px]'
                        >
                            <MenuItem value='7'>7</MenuItem>
                            <MenuItem value='10'>10</MenuItem>
                            <MenuItem value='25'>25</MenuItem>
                            <MenuItem value='50'>50</MenuItem>
                        </CustomTextField>

                        <Button
                            variant='tonal'
                            color='secondary'
                            startIcon={<i className='tabler-upload' />}
                            onClick={handleExport}
                        >
                            {dictionary?.ExportButton ?? 'Exportar'}
                        </Button>

                        <Button
                            color='primary'
                            variant='contained'
                            startIcon={<i className='tabler-plus' />}
                            onClick={handleCreateNotification}
                            className='is-full sm:is-auto'
                        >
                            {dictionary?.CreateNewNotification ?? 'Crear nueva notificacion'}
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <div className='flex justify-center items-center p-6'>
                        <CircularProgress />
                    </div>
                ) : (
                    <>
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
                                {table.getFilteredRowModel().rows.length === 0 ? (
                                    <tbody>
                                        <tr>
                                            <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                                {dictionary?.NoDataAvailable ?? 'No hay datos disponibles'}
                                            </td>
                                        </tr>
                                    </tbody>
                                ) : (
                                    <tbody>
                                        {table
                                            .getRowModel()
                                            .rows.slice(0, table.getState().pagination.pageSize)
                                            .map(row => (
                                                <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                                                    {row.getVisibleCells().map(cell => (
                                                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                                                    ))}
                                                </tr>
                                            ))}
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
                        />
                    </>
                )}
            </Card>

            <MetricasDrawer
                open={metricasDrawerOpen}
                onClose={() => {
                    setMetricasDrawerOpen(false)
                    setSelectedMetrics(null)
                }}
                notificacion={selectedNotificacion}
                metrics={selectedMetrics}
                loading={loadingMetrics}
            />

            <Menu
                anchorEl={statusAnchorEl}
                open={openStatusMenu}
                onClose={handleCloseStatusMenu}
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right'
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left'
                }}
            >
                <MenuItem
                    onClick={() => {
                        applyStatusChange(0)
                    }}
                >
                    <Chip label={statusLabels.active} color='success' size='small' variant='tonal' />
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        applyStatusChange(1)
                    }}
                >
                    <Chip label={statusLabels.scheduled} color='info' size='small' variant='tonal' />
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        applyStatusChange(2)
                    }}
                >
                    <Chip label={statusLabels.inactive} color='secondary' size='small' variant='tonal' />
                </MenuItem>
            </Menu>
        </>
    )
}

export default NotificacionesTable
