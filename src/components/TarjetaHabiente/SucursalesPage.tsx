'use client'
import React, { useState, useEffect, useMemo } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import CircularProgress from '@mui/material/CircularProgress'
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
import CustomTextField from '@core/components/mui/TextField'
import TablePaginationComponent from '@/components/TablePaginationComponent'
import tableStyles from '@core/styles/table.module.css'
import { SucursalesTarjetaHabiente } from '@/libs/CreditcLine/Cliente/Tarjeta'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type Sucursal = {
    empresa: string
    terminalid: number
    rnc: string
    terminal: string
    direccion1: string
    direccion2: string
    direccion3: string
    nombre: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const columnHelper = createColumnHelper<Sucursal>()

const SucursalesPage = () => {
    const tarjetaid = JSON.parse(localStorage.getItem('email')!)

    const [sucursales, setSucursales] = useState<Sucursal[]>([])
    const [rowSelection, setRowSelection] = useState({})
    const [isLoading, setIsLoading] = useState(false)
    const [globalFilter, setGlobalFilter] = useState('')

    // Obtener sucursales
    const getSucursales = async () => {
        setIsLoading(true)

        try {
            const data = await SucursalesTarjetaHabiente({ tarjetaid })

            setSucursales(data)
        } catch (error) {
            console.error('Error al obtener sucursales:', error)
            setSucursales([])
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        getSucursales()
    }, [])

    const columns = useMemo<ColumnDef<Sucursal, any>[]>(
        () => [
            columnHelper.accessor('empresa', {
                header: 'EMPRESA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.empresa}
                    </Typography>
                )
            }),
            columnHelper.accessor('direccion1', {
                header: 'DIRECCIÓN 1',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.direccion1}
                    </Typography>
                )
            }),
            columnHelper.accessor('direccion2', {
                header: 'DIRECCIÓN 2',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.direccion2}
                    </Typography>
                )
            }),
            columnHelper.accessor('direccion3', {
                header: 'TELÉFONO',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.direccion3}
                    </Typography>
                )
            })
        ],
        []
    )

    const table = useReactTable({
        data: sucursales,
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
        <Card>
            <CardHeader title='Sucursales' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                <div className='flex items-center justify-between gap-4'>
                    <CustomTextField
                        value={globalFilter ?? ''}
                        onChange={e => setGlobalFilter(e.target.value)}
                        placeholder='Buscar'
                        className='is-full sm:is-auto'
                    />
                </div>
                <div className='flex items-center gap-2'>
                    <Typography className='hidden sm:block'>Mostrar</Typography>
                    <CustomTextField
                        select
                        value={table.getState().pagination.pageSize}
                        onChange={e => table.setPageSize(Number(e.target.value))}
                        className='is-[70px]'
                    >
                        <MenuItem value={10}>10</MenuItem>
                        <MenuItem value={25}>25</MenuItem>
                        <MenuItem value={50}>50</MenuItem>
                        <MenuItem value={100}>100</MenuItem>
                    </CustomTextField>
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
                    {isLoading ? (
                        <tbody>
                            <tr>
                                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                    <CircularProgress disableShrink />
                                </td>
                            </tr>
                        </tbody>
                    ) : sucursales.length === 0 ? (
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
    )
}

export default SucursalesPage
