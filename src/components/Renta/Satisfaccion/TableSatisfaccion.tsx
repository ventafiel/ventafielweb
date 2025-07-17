'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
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
import { GetSucursalesByRncReal, ReporteCalificaciones } from '@/libs/CreditcLine/CreditLineCards'
import type { TextFieldProps } from '@mui/material';
import { Checkbox, CircularProgress, Rating } from '@mui/material'
import type { CalificacionServicioType, Sucursal } from '@/types/apps/LineaDeCredito/Reportes'
import OptionMenu from '@/@core/components/option-menu'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'


declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = CalificacionServicioType & {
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
    // States
    const [value, setValue] = useState(initialValue)

    useEffect(() => {
        setValue(initialValue)
    }, [initialValue])

    useEffect(() => {
        const timeout = setTimeout(() => {
            onChange(value)
        }, debounce)

        return () => clearTimeout(timeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value])

    return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSatisfaccion = () => {
    const [rowSelection, setRowSelection] = useState({})

    //filters

    //data
    const valor = JSON.parse(localStorage.getItem('Values')!)

    //const [params] = useAtom(paramsNavigationLc)

    const [data, setData] = useState<CalificacionServicioType[]>([]);

    //pagination
    const [page, setPage] = useState(1)
    const [rows, setRows] = useState(10)

    const [isLoading, setIsLoading] = useState<Boolean>(false)

    const [, setSucursales] = useState<Sucursal[]>()
    const [sucursal,] = useState('');
    const [search, setSearch] = useState('')


    //cards
    const [total, setTotal] = useState(0)

    const getSucursales = async () => {
        try {
            const sucursales = await GetSucursalesByRncReal({
                rnc_real: valor.rnc
            });

            setSucursales(sucursales as Sucursal[])

        } catch (error) {
            console.error(error)
            setSucursales([]);
        }
    }

    const getData = async () => {
        try {
            setIsLoading(true);

            const res = await ReporteCalificaciones({
                rnc_sucursal: (sucursal == 'Todos') ? '' : sucursal,
                rnc_empresa: valor.rnc,
                search: search,
                rows: rows,
                page: page
            });

            setData(res.data as CalificacionServicioType[]);
            setTotal(res.total || 0)
            setIsLoading(false);


        } catch (error) {
            console.error(error)
            setData([]);
            setIsLoading(false);
        }


    }

    useEffect(() => {
        getSucursales();
        getData();
    }, [page, rows])


    const [globalFilter, setGlobalFilter] = useState('')

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
        () => [
            {
                id: 'select',
                header: ({ table }) => (
                    <Checkbox
                        {...{
                            checked: table.getIsAllRowsSelected(),
                            indeterminate: table.getIsSomeRowsSelected(),
                            onChange: table.getToggleAllRowsSelectedHandler()
                        }}
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        {...{
                            checked: row.getIsSelected(),
                            disabled: !row.getCanSelect(),
                            indeterminate: row.getIsSomeSelected(),
                            onChange: row.getToggleSelectedHandler()
                        }}
                    />
                )
            },
            columnHelper.accessor('rating', {
                header: 'PRODUCT',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rating}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('rating', {
                header: 'REVIEWER',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rating}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('rating', {
                header: 'REVIEW',
                cell: ({ }) => (
                    <div className='flex items-center gap-2'>
                        <div className='flex flex-col'>
                            <Rating name='read-only' value={4} readOnly />
                            <Typography className='font-medium' color='text.primary' fontWeight={500}>
                                I just love it!
                            </Typography>
                            <Typography className='font-medium' color='text.info' style={{ whiteSpace: 'normal', textAlign: 'justify', maxWidth: '250px' }}>
                                I bought this hat for my boyfriend, but then I found out he cheated on me so I kept it and I love it!! I wear it all the time and there is no problem with the fit even though its a mens hat.
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('rating', {
                header: 'DATE',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rating}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('rating', {
                header: 'STATUS',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rating}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            {
                id: 'actions',
                header: 'ACTIONS',
                cell: ({ row }) => (
                    <div>
                        <div style={{ display: 'inline-block', marginRight: '10px' }}>
                            <OptionMenu
                                iconClassName='text-[22px] text-textSecondary'
                                options={[
                                    {
                                        text: ' Action',
                                        icon: 'tabler-calendar text-[22px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                console.error(row)
                                            }
                                        }
                                    }
                                ]}
                            />
                        </div>
                        <div style={{ display: 'inline-block' }}>
                            <Typography className='font-medium' color='text.primary'></Typography>
                        </div>
                    </div>
                )
            }
        ],
        []
    )


    const table = useReactTable({
        data: data as CalificacionServicioType[],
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
            <Card className='mt-5'>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={(value) => {
                                setSearch(String(value))
                            }}
                            placeholder='Buscar'
                            className='is-[250px]'
                        />

                    </div>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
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
                                <MenuItem value='10'>All</MenuItem>
                            </CustomTextField>
                            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_SATISFACCION_RENTA}>
                                <Buttonexport data={{ ...data }} />
                            </AccionPermisoWrapper>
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

        </div>
    )
}

export default TableSatisfaccion
