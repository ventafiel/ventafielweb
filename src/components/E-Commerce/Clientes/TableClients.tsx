'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'


import React from 'react'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
    flexRender,
    getCoreRowModel,
    useReactTable,
    getFilteredRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFacetedMinMaxValues,
    getPaginationRowModel,
    getSortedRowModel,
    createColumnHelper
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import Buttonexport from '@/components/utils/Buttonexport'

import CustomTextField from '@core/components/mui/TextField'


import tableStyles from '@core/styles/table.module.css'


import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { CardHeader, CircularProgress } from '@mui/material'
import type { OrdersByClientsType } from '@/types/apps/Shopping/ClientesTypes'
import OptionMenu from '@/@core/components/option-menu'

import { GetOrdersByClients } from '@/libs/Ecommerce/UsersPurchasesApi'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'
import OrdenCliente from './OrdenCliente'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = OrdersByClientsType & {
    action?: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    // Rank the item
    const itemRank = rankItem(row.getValue(columnId), value)

    // Store the itemRank info
    addMeta({
        itemRank
    })

    // Return if the item should be filtered in/out
    return itemRank.passed
}


const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableClients = () => {
    const [rowSelection, setRowSelection] = useState({})
    const [openOrden, setOpenOrden] = useState(false)
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const [data, setData] = useState<OrdersByClientsType[]>([]);

    //pagination
    const [page, setPage] = useState(1)
    const [rows, setRows] = useState(10)

    const [isLoading, setIsLoading] = useState<Boolean>(false)
    const [search, setSearch] = useState('')


    //cards
    const [total, setTotal] = useState(0)

    const getData = async () => {
        try {
            setIsLoading(true);

            const res = await GetOrdersByClients({
                empresaid: valor.empresaId,
                search: search,
                rows: rows,
                page: page
            });

            setData(res.clientes as OrdersByClientsType[]);
            setTotal(res.total || 0)
            setIsLoading(false);


        } catch (error) {
            console.error(error)
            setData([]);
            setIsLoading(false);
        }


    }

    useEffect(() => {
        getData();
    }, [page, rows])


    const [globalFilter, setGlobalFilter] = useState('')

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
        () => [
            {
                id: 'select',
                header: () => (
                    ''
                ),
                cell: ({ row }) => (
                    <div>
                        <div style={{ display: 'inline-block', marginRight: '10px' }}>
                            <PermisosAcciones
                                options={[
                                    {
                                        text: 'Detalle Cliente',
                                        icon: 'tabler-calendar text-[22px]',
                                        accionId: ACTION_IDS.DETALLE_CLIENTE_ORDEN,
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                console.error(row)
                                            }
                                        }
                                    },
                                    {
                                        text: 'Crear Orden de Compra',
                                        icon: 'tabler-calendar text-[22px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                setOpenOrden(true)
                                            }
                                        }
                                    }

                                ]}
                            >
                                {(filteredOptions) => (
                                    <OptionMenu
                                        iconClassName='text-[22px] text-textSecondary'
                                        options={filteredOptions}
                                    />
                                )}
                            </PermisosAcciones>
                        </div>
                        <div style={{ display: 'inline-block' }}>
                            <Typography className='font-medium' color='text.primary'></Typography>
                        </div>
                    </div>
                )
            },

            columnHelper.accessor('nombreCliente', {
                header: 'NOMBRE',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.nombreCliente}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('cantidadCompras', {
                header: 'CANTIDAD DE COMPRAS',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.cantidadCompras}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('montoComprado', {
                header: 'MONTO COMPRADO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                ${row.original.montoComprado}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('ultimaCompra', {
                header: 'ULTIMA COMPRA',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.ultimaCompra}
                            </Typography>
                        </div>
                    </div>
                )
            })
        ],
        []
    )


    const table = useReactTable({
        data: data as OrdersByClientsType[],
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
        <>
            {openOrden ? (
                <OrdenCliente onClose={() => { setOpenOrden(false) }} />
            ) : (
                <Card className='mt-5'>
                    <CardHeader title={'Listado de Clientes'} />
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                        <div className='flex items-center justify-between gap-4'>
                            <div className='flex items-center gap-2'>
                                <Typography className='hidden sm:block'>Show</Typography>
                                <CustomTextField
                                    select
                                    value={table.getState().pagination.pageSize}
                                    onChange={(e) => {
                                        table.setPageSize(Number(e.target.value))
                                        setPage(1)
                                        setRows(Number(e.target.value))
                                    }}
                                    className='is-[70px]'
                                >
                                    <MenuItem value='10'>10</MenuItem>
                                    <MenuItem value='25'>25</MenuItem>
                                    <MenuItem value='50'>50</MenuItem>
                                </CustomTextField>
                            </div>
                        </div>
                        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>

                            <CustomTextField
                                variant='outlined'
                                placeholder='Buscar'
                                className='is-[250px]'
                                onChange={(e) => { setSearch(e.target.value) }}
                            />


                            <Button variant='contained' onClick={() => { getData() }}>Buscar</Button>
                            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_CLIENTES_ECOMMERCE}>
                                <Buttonexport data={{ ...data }} />
                            </AccionPermisoWrapper>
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
                            {table.getFilteredRowModel().rows.length === 0 ? (
                                <tbody>
                                    <tr>
                                        <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                            {(isLoading) ? <CircularProgress disableShrink /> : 'No data'}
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
                        component={() =>
                            <TablePaginationComponentv2
                                table={table}
                                total={total}
                                onChange={(e) => {
                                    setPage(Number(e))
                                }}
                                selectedPage={page}
                            />}
                        count={table.getFilteredRowModel().rows.length}
                        rowsPerPage={table.getState().pagination.pageSize}
                        page={table.getState().pagination.pageIndex}
                        onPageChange={(_, page) => {
                            table.setPageIndex(page)
                            setPage(page)
                        }}
                        onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
                    />
                </Card>
            )}
        </>
    )
}

export default TableClients
