'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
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
import { GetNotificacionesTable } from '@/libs/Notifications/NotificationMain'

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
    titulo: string
    estado: number
    fecha: string
    audiencia: number
}

type Notificacion = {
    id: number
    titulo: string
    estado: 'Enviado' | 'Programado' | 'Borrador'
    audiencia: string
    fecha: string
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

type NotificacionesTableProps = {
    onCreateClick?: () => void
}

const NotificacionesTable = ({ onCreateClick }: NotificacionesTableProps) => {
    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('')
    const [loading, setLoading] = useState(false)
    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
    const [metricasDrawerOpen, setMetricasDrawerOpen] = useState(false)
    const [selectedNotificacion, setSelectedNotificacion] = useState<Notificacion | null>(null)
    const [data, setData] = useState<Notificacion[]>([])

    // Helper function to convert estado number to string
    const getEstadoLabel = (estado: number): 'Enviado' | 'Programado' | 'Borrador' => {
        switch (estado) {
            case 0:
                return 'Enviado'
            case 1:
                return 'Programado'
            case 2:
                return 'Borrador'
            default:
                return 'Enviado'
        }
    }

    // Helper function to convert audiencia number to string
    const getAudienciaLabel = (audiencia: number): string => {
        switch (audiencia) {
            case 0:
                return 'Todos'
            case 1:
                return 'Usuarios Inactivos (30 días)'
            case 2:
                return 'Usuarios Inactivos (21 días)'
            case 3:
                return 'Usuarios Inactivos (14 días)'
            case 4:
                return 'Nuevos usuarios'
            default:
                return 'Todos'
        }
    }

    // Fetch notifications from API
    useEffect(() => {
        const fetchNotificaciones = async () => {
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
                    id: index + 1,
                    titulo: item.titulo,
                    estado: getEstadoLabel(item.estado),
                    audiencia: getAudienciaLabel(item.audiencia),
                    fecha: new Date(item.fecha).toLocaleDateString('es-ES')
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
        }

        fetchNotificaciones()
    }, [])

    const getStatusColor = (status: string): 'success' | 'info' | 'warning' | 'error' | 'primary' | 'secondary' => {
        switch (status) {
            case 'Enviado':
                return 'success'
            case 'Programado':
                return 'info'
            case 'Borrador':
                return 'warning'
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

    const handleEdit = (id: number) => {
        console.log('Editar notificación:', id)
    }

    const handleDelete = (id: number) => {
        console.log('Eliminar notificación:', id)
        setAlert({
            message: 'Notificación eliminada correctamente',
            severity: 'success'
        })
    }

    const handleDuplicate = (id: number) => {
        console.log('Duplicar notificación:', id)
    }

    const handleViewMetrics = (notificacion: Notificacion) => {
        setSelectedNotificacion(notificacion)
        setMetricasDrawerOpen(true)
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
                                text: 'Editar',
                                icon: 'tabler-edit text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: () => handleEdit(row.original.id)
                                }
                            },
                            {
                                text: 'Duplicar',
                                icon: 'tabler-copy text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: () => handleDuplicate(row.original.id)
                                }
                            },
                            {
                                text: 'Eliminar',
                                icon: 'tabler-trash text-[22px]',
                                linkProps: {
                                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                },
                                menuItemProps: {
                                    onClick: () => handleDelete(row.original.id)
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
        []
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
                <CardHeader title='Tabla de notificaciones activas' className='pbe-4' />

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
                            <MenuItem value='Enviado'>Enviado</MenuItem>
                            <MenuItem value='Programado'>Programado</MenuItem>
                            <MenuItem value='Borrador'>Borrador</MenuItem>
                        </CustomTextField>

                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder='Search Product'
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
                onClose={() => setMetricasDrawerOpen(false)}
                notificacion={selectedNotificacion}
            />
        </>
    )
}

export default NotificacionesTable
