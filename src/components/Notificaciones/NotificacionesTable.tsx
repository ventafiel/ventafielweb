'use client'

// React Imports
import { useCallback, useEffect, useState, useMemo } from 'react'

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

// API Imports
import { GetNotificacionesTable, GetNotificationMetrics, UpdateNotificationStatus, NotificationDelete } from '@/libs/Notifications/NotificationMain'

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

type Notificacion = {
    id: number
    notificacionId: number | null
    titulo: string
    estado: 'Activo' | 'Programado' | 'Inactivo'
    audiencia: string
    fecha: string
    sucursal: string
    imagen: string
}

type NotificationMetrics = {
    alcance: number
    interacciones: number
    visualizaciones: number
    visualizacionesPorFecha: Array<{
        fecha: string
        visualizaciones: number
    }>
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({ itemRank })

    return itemRank.passed
}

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

const getNotificationApiId = (item: NotificacionAPI): number | null => {
    if (typeof item.NotificacionId === 'number') return item.NotificacionId
    if (typeof item.notificacionId === 'number') return item.notificacionId
    if (typeof item.notificationId === 'number') return item.notificationId
    if (typeof item.id === 'number') return item.id

    return null
}

const getNotificationId = (item: NotificacionAPI, fallback: number) => {
    return getNotificationApiId(item) ?? fallback
}

const getEstadoLabel = (estado: number): 'Activo' | 'Programado' | 'Inactivo' => {
    switch (estado) {
        case 0:
            return 'Activo'
        case 1:
            return 'Programado'
        case 2:
            return 'Inactivo'
        default:
            return 'Activo'
    }
}

const getAudienciaLabel = (audiencia: number | string): string => {
    if (typeof audiencia === 'string') {
        const inactivosMatch = audiencia.match(/^inactivos_(\d+)$/i)

        if (inactivosMatch) {
            return `Inactivos ${inactivosMatch[1]} días`
        }

        const sinComprarMatch = audiencia.match(/^comprar_(\d+)$/i)

        if (sinComprarMatch) {
            return `Sin comprar ${sinComprarMatch[1]} días`
        }

        if (audiencia.toLowerCase() === 'todos') {
            return 'Todos'
        }

        return audiencia
    }

    switch (audiencia) {
        case 0:
            return 'Todos'
        case 1:
            return 'Inactivos 30 días'
        case 2:
            return 'Inactivos 21 días'
        case 3:
            return 'Inactivos 14 días'
        case 4:
            return 'Nuevos usuarios'
        default:
            return 'Todos'
    }
}

type NotificacionesTableProps = {
    onCreateClick?: () => void
    refreshTable?: number
}

const NotificacionesTable = ({ onCreateClick, refreshTable }: NotificacionesTableProps) => {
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
                estado: getEstadoLabel(item.estado),
                audiencia: getAudienciaLabel(item.audiencia),
                fecha: new Date(item.fecha).toLocaleDateString('es-ES'),
                sucursal: item.sucursal ?? 'todas',
                imagen: item.imageUrl ?? item.imagen ?? ''
            }))

            setData(transformedData)
        } catch (error) {
            console.error('Error al obtener notificaciones:', error)
            setAlert({
                message: 'Error al cargar las notificaciones',
                severity: 'error'
            })
        } finally {
            setLoading(false)
        }
    }, [])

    // Fetch notifications from API
    useEffect(() => {
        fetchNotificaciones()
    }, [fetchNotificaciones, refreshTable])

    const getStatusColor = (status: string): 'success' | 'info' | 'warning' | 'error' | 'primary' | 'secondary' => {
        switch (status) {
            case 'Activo':
                return 'success'
            case 'Programado':
                return 'info'
            case 'Inactivo':
                return 'secondary'
            default:
                return 'secondary'
        }
    }

    const handleExport = () => {
        console.log('Exportar datos')
        setAlert({
            message: 'Exportación en progreso...',
            severity: 'info'
        })
    }

    const handleCreateNotification = () => {
        if (onCreateClick) {
            onCreateClick()
        }
    }

    const handleDelete = async (notificacionId: number | null) => {
        if (!notificacionId) {
            setAlert({
                message: 'No se encontró NotificacionId para inactivar',
                severity: 'error'
            })

            return
        }

        try {
            await NotificationDelete(notificacionId)
            await fetchNotificaciones()

            setAlert({
                message: 'Notificación inactivada correctamente',
                severity: 'success'
            })
        } catch (error) {
            console.error('Error al inactivar notificación:', error)
            setAlert({
                message: 'No se pudo inactivar la notificación',
                severity: 'error'
            })
        }
    }

    const handleOpenStatusMenu = (event: React.MouseEvent<HTMLElement>, notificacionId: number | null) => {
        if (!notificacionId) {
            setAlert({
                message: 'No se encontró NotificacionId para cambiar estado',
                severity: 'error'
            })

            return
        }

        setStatusAnchorEl(event.currentTarget)
        setStatusMenuNotificationId(notificacionId)
    }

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
                message: 'Estado actualizado correctamente',
                severity: 'success'
            })
        } catch (error) {
            console.error('Error al actualizar estado:', error)
            setAlert({
                message: 'No se pudo actualizar el estado de la notificación',
                severity: 'error'
            })
        } finally {
            handleCloseStatusMenu()
            setStatusMenuNotificationId(null)
        }
    }

    const handleViewMetrics = async (notificacion: Notificacion) => {
        if (!notificacion.notificacionId) {
            setAlert({
                message: 'No se encontró NotificacionId para métricas',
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
                message: 'No se pudieron cargar las métricas de la notificación',
                severity: 'error'
            })
        } finally {
            setLoadingMetrics(false)
        }
    }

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
                                text: 'Ver Métricas',
                                icon: 'tabler-chart-bar text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: () => handleViewMetrics(row.original)
                                }
                            },
                            {
                                text: 'Cambiar Estado',
                                icon: 'tabler-circle-check text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: (event: React.MouseEvent<HTMLElement>) => handleOpenStatusMenu(event, row.original.notificacionId)
                                }
                            },
                            {
                                text: 'Eliminar',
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
                header: 'NOTIFICACIÓN',
                cell: ({ row }) => (
                    <div className='flex flex-col'>
                        <Typography color='text.primary' className='font-medium'>
                            {row.original.titulo}
                        </Typography>
                    </div>
                )
            }),
            columnHelper.accessor('estado', {
                header: 'ESTADO',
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
                header: 'AUDIENCIA',
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.audiencia}
                    </Typography>
                )
            }),
            columnHelper.accessor('fecha', {
                header: 'FECHA',
                cell: ({ row }) => (
                    <Typography color='text.primary'>
                        {row.original.fecha}
                    </Typography>
                )
            })
        ],
        [handleDelete]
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
                <CardHeader title='Tabla de Notificaciones Activas' className='pbe-4' />

                <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
                    <div className='flex flex-col sm:flex-row gap-4 is-full sm:is-auto items-start sm:items-center'>
                        <CustomTextField
                            select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className='is-[200px]'
                            placeholder='Select Status'
                            SelectProps={{
                                displayEmpty: true
                            }}
                        >
                            <MenuItem value=''>Todos los estados</MenuItem>
                            <MenuItem value='Activo'>Activo</MenuItem>
                            <MenuItem value='Programado'>Programado</MenuItem>
                            <MenuItem value='Inactivo'>Inactivo</MenuItem>
                        </CustomTextField>

                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder='Buscar Notificaciones...'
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
                            Export
                        </Button>

                        <Button
                            color='error'
                            variant='contained'
                            startIcon={<i className='tabler-plus' />}
                            onClick={handleCreateNotification}
                            className='is-full sm:is-auto'
                        >
                            Crear Nueva Notificación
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
                                                No hay datos disponibles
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
                    <Chip label='Activo' color='success' size='small' variant='tonal' />
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        applyStatusChange(1)
                    }}
                >
                    <Chip label='Programado' color='info' size='small' variant='tonal' />
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        applyStatusChange(2)
                    }}
                >
                    <Chip label='Inactivo' color='secondary' size='small' variant='tonal' />
                </MenuItem>
            </Menu>
        </>
    )
}

export default NotificacionesTable
