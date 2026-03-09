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

    // Mock data - reemplazar con llamada a API real
    const [data, setData] = useState<Notificacion[]>([
        {
            id: 1,
            titulo: 'Oferta de San Valentin',
            estado: 'Enviado',
            audiencia: 'Todos',
            fecha: '12/09/2024'
        },
        {
            id: 2,
            titulo: 'Oferta de San Valentin',
            estado: 'Enviado',
            audiencia: 'Usuarios Inactivo',
            fecha: '12/09/2024'
        },
        {
            id: 3,
            titulo: 'Oferta de San Valentin',
            estado: 'Programado',
            audiencia: 'Nuevos usuarios',
            fecha: '12/09/2024'
        }
    ])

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

                        <div className='flex justify-between items-center flex-wrap pli-6 border-bs bs-auto plb-[12.5px] gap-2'>
                            <Typography color='text.disabled'>
                                {`Showing ${table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to ${Math.min(
                                    (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                                    table.getFilteredRowModel().rows.length
                                )} of ${table.getFilteredRowModel().rows.length} entries`}
                            </Typography>
                            <div className='flex gap-2'>
                                <Button
                                    variant='tonal'
                                    color='secondary'
                                    disabled={!table.getCanPreviousPage()}
                                    onClick={() => table.setPageIndex(0)}
                                    size='small'
                                >
                                    <i className='tabler-chevrons-left' />
                                </Button>
                                <Button
                                    variant='tonal'
                                    color='secondary'
                                    disabled={!table.getCanPreviousPage()}
                                    onClick={() => table.previousPage()}
                                    size='small'
                                >
                                    <i className='tabler-chevron-left' />
                                </Button>

                                {Array.from({ length: table.getPageCount() }, (_, i) => i).map(pageIndex => (
                                    <Button
                                        key={pageIndex}
                                        variant={table.getState().pagination.pageIndex === pageIndex ? 'contained' : 'tonal'}
                                        color='primary'
                                        onClick={() => table.setPageIndex(pageIndex)}
                                        size='small'
                                    >
                                        {pageIndex + 1}
                                    </Button>
                                ))}

                                <Button
                                    variant='tonal'
                                    color='secondary'
                                    disabled={!table.getCanNextPage()}
                                    onClick={() => table.nextPage()}
                                    size='small'
                                >
                                    <i className='tabler-chevron-right' />
                                </Button>
                                <Button
                                    variant='tonal'
                                    color='secondary'
                                    disabled={!table.getCanNextPage()}
                                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                                    size='small'
                                >
                                    <i className='tabler-chevrons-right' />
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </Card>
        </>
    )
}

export default NotificacionesTable
