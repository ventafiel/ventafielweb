'use client'

import { useState, useEffect, useMemo } from 'react'
import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import { Card, TablePagination } from '@mui/material'
import TablePaginationComponent from '@/components/TablePaginationComponent'
import CardContent from '@mui/material/CardContent'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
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
import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'
import { GetDetallesSupervisionNegociaciones, getAllEmployees } from '@/libs/CRMApi/NegotiationsRequests'

type SupervisionDetalleDrawerProps = {
    open: boolean
    onClose: () => void
    dealId: number
    dealDescription: string
    interactionType?: 'LLAMADA' | 'VISITA' | 'TAREA'
}

export type DetalleSupervisionDTO = {
    interactionId: number | null
    interactionTemplateCode: string | null
    fecha: string
    nombreCreador: string | null
    objetivo: string | null
    conclusion: string | null
    taskId: number
    taskName: string
    taskDescription: string
    asignadoA: number
    responsableNombre: string | null
    registroId: number | null
    tipoRegistro: string | null
}

const columnHelper = createColumnHelper<DetalleSupervisionDTO>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const ExpandableTextCell = ({ text, maxLength = 150, maxLines = 3 }: { text: string | null | undefined; maxLength?: number; maxLines?: number }) => {
    const [expanded, setExpanded] = useState(false)

    const safeText = text || ''
    const shouldShowButton = safeText.length > maxLength

    return (
        <Box sx={{ maxWidth: 400 }}>
            <Typography
                className='font-medium'
                color='text.primary'
                sx={{
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    display: expanded ? 'block' : '-webkit-box',
                    WebkitLineClamp: expanded ? 'unset' : maxLines,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                }}
            >
                {safeText}
            </Typography>
            {shouldShowButton && (
                <Button
                    size='small'
                    onClick={() => setExpanded(!expanded)}
                    sx={{ mt: 0.5, textTransform: 'none', padding: 0, minWidth: 'auto' }}
                >
                    {expanded ? 'Ver menos' : 'Ver más'}
                </Button>
            )}
        </Box>
    )
}

const SupervisionDetalleDrawer = ({ open, onClose, dealId, dealDescription, interactionType }: SupervisionDetalleDrawerProps) => {
    const [data, setData] = useState<DetalleSupervisionDTO[]>([])
    const [loading, setLoading] = useState(false)
    const [globalFilter, setGlobalFilter] = useState('')
    const [rowSelection, setRowSelection] = useState({})
    const [employees, setEmployees] = useState<{ id: number; name: string }[]>([])

    const handleClose = () => {
        onClose()
    }

    const fetchEmployees = async () => {
        try {
            const response = await getAllEmployees('TB', 'ACT')

            setEmployees(response)
        } catch (error) {
            console.error('Error fetching employees:', error)
            setEmployees([])
        }
    }

    const getEmployeeName = (employeeId: number): string => {
        const employee = employees.find(emp => emp.id === employeeId)
        
        return employee ? employee.name : `ID: ${employeeId}`
    }

    const fetchData = async () => {
        if (!dealId) return

        setLoading(true)

        try {
            const response: DetalleSupervisionDTO[] = await GetDetallesSupervisionNegociaciones(dealId, interactionType || '')

            setData(response)
        } catch (error) {
            console.error('Error fetching data:', error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (open) {
            fetchEmployees()
        }
    }, [open])

    useEffect(() => {
        if (open && dealId) {
            fetchData()
        }
    }, [open, dealId, interactionType])

    const columns = useMemo<ColumnDef<DetalleSupervisionDTO, any>[]>(
        () => {
            // Columnas para TAREA
            if (interactionType === 'TAREA') {
                return [
                    columnHelper.accessor('fecha', {
                        header: 'Fecha',
                        cell: ({ row }) => (
                            <Typography className='font-medium text-center' color='text.primary'>
                                {new Date(row.original.fecha).toLocaleDateString('es-DO')}
                            </Typography>
                        )
                    }),
                    columnHelper.accessor('taskName', {
                        header: 'Nombre de Tarea',
                        cell: ({ row }) => (
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.taskName}
                            </Typography>
                        )
                    }),
                    columnHelper.accessor('taskDescription', {
                        header: 'Descripción',
                        cell: ({ row }) => <ExpandableTextCell text={row.original.taskDescription || ''} maxLength={150} maxLines={3} />
                    }),
                    columnHelper.accessor('responsableNombre', {
                        header: 'Asignado a',
                        cell: ({ row }) => (
                            <Typography className='font-medium' color='text.primary'>
                                {getEmployeeName(row.original.asignadoA)}
                            </Typography>
                        )
                    })
                ]
            }

            // Columnas para LLAMADA y VISITA
            return [
                columnHelper.accessor('fecha', {
                    header: 'Fecha',
                    cell: ({ row }) => (
                        <Typography className='font-medium text-center' color='text.primary'>
                            {new Date(row.original.fecha).toLocaleDateString('es-DO')}
                        </Typography>
                    )
                }),
                columnHelper.accessor('nombreCreador', {
                    header: 'Nombre del Creador',
                    cell: ({ row }) => (
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.nombreCreador}
                        </Typography>
                    )
                }),
                columnHelper.accessor('objetivo', {
                    header: 'Objetivo',
                    cell: ({ row }) => <ExpandableTextCell text={row.original.objetivo || ''} maxLength={40} maxLines={2} />
                }),
                columnHelper.accessor('conclusion', {
                    header: 'Conclusión',
                    cell: ({ row }) => <ExpandableTextCell text={row.original.conclusion || ''} maxLength={150} maxLines={3} />
                })
            ]
        },
        [interactionType, employees]
    )

    const table = useReactTable({
        data: data,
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
        <Drawer
            open={open}
            anchor='right'
            variant='temporary'
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400, md: 1000 } } }}
            onClose={handleClose}
        >
            <div className='flex justify-between items-center pli-6 plb-5 border-be'>
                <div>
                    <Typography variant='h5'>
                        Detalle de {interactionType === 'LLAMADA' ? 'Llamadas' : interactionType === 'VISITA' ? 'Visitas' : interactionType === 'TAREA' ? 'Tareas' : 'Supervisión'}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                        Negociación #{dealId} - {dealDescription}
                    </Typography>
                </div>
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
                            <CustomTextField
                                placeholder='Buscar...'
                                value={globalFilter ?? ''}
                                onChange={e => setGlobalFilter(e.target.value)}
                                className='is-[250px]'
                                disabled={loading}
                            />
                            <Buttonexport data={data} />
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
                                            No hay datos disponibles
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
    )
}

export default SupervisionDetalleDrawer
