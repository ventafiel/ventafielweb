'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'

import TablePagination from '@mui/material/TablePagination'


import { Grid, CircularProgress } from '@mui/material'
import React from 'react'
import { useTheme } from '@mui/material/styles'
import LineAreaDailySalesChartv2 from '@/components/support/LineAreaDailySalesChart'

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

import Buttonexport from '@/components/utils/Buttonexport'

import CustomTextField from '@core/components/mui/TextField'


import type { EstadoDeCuenta } from '@/types/apps/LineaDeCredito/TarjetaHabienteType'


import tableStyles from '@core/styles/table.module.css'


import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { paramsNavigationLc } from './atoms'
import { useAtom } from 'jotai'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { ReporteEstadoDeCuentaClienteDetalle } from '@/libs/CreditcLine/CreditLineCards'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = EstadoDeCuenta & {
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

const EstadoCuenta = () => {
    const theme = useTheme()
    const [rowSelection, setRowSelection] = useState({})

    //filters
    const [initDate, setinitDate] = useState<Date | null>(() => new Date())
    const [endDate, setendDate] = useState<Date | null>(() => new Date())

    //data
    const [params] = useAtom(paramsNavigationLc)

    const [data, setData] = useState<EstadoDeCuenta[]>([]);

    //pagination
    const [page, setPage] = useState(1)
    const [rows, setRows] = useState(10)

    const [isLoading, setIsLoading] = useState<Boolean>(false)


    //cards
    const [total, setTotal] = useState(0)
    const [balance, setBalance] = useState(0)
    const [debito, setDebito] = useState(0)
    const [credito, setCredito] = useState(0)

    const getData = async () => {
        try {
            setIsLoading(true);

            const res = await ReporteEstadoDeCuentaClienteDetalle({
                clienteid: params.clienteId,
                empresaid: params.empresaId,
                fechaDesde: initDate,
                fechaHasta: endDate,
                rows: rows,
                page: page
            });

            setData(res.data as EstadoDeCuenta[]);
            setTotal(res.cards[0].total || 0)
            setBalance(res.cards[0].totalBalance || 0)
            setDebito(res.cards[0].totalDebito || 0)
            setCredito(res.cards[0].totalCredito || 0)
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

            columnHelper.accessor('fecha', {
                header: 'FECHA',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.fecha}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('documento', {
                header: 'DOCUMENTO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.documento}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('concepto', {
                header: 'CONCEPTO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.concepto}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('debito', {
                header: 'DEBITO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.debito}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('credito', {
                header: 'CREDITO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.credito}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tarjeta', {
                header: 'TARJETA',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tarjeta}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('placa', {
                header: 'PLACA',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.placa}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('vehiculo', {
                header: 'VEHICULO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.vehiculo}
                            </Typography>
                        </div>
                    </div>
                )
            })
        ],
        []
    )

    const table = useReactTable({
        data: data as EstadoDeCuenta[],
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
            <Grid container spacing={4}>
                <Grid item xs={4} sm={2} md={3}>
                    <LineAreaDailySalesChartv2
                        series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                        avatarIcon='tabler-credit-card'
                        title={'Crédito'}
                        avatarColor={theme.palette.Slider.primaryTrack}
                        Porcertanje={credito}
                        noProcentaje={true}
                        coloricon='primary'
                    ></LineAreaDailySalesChartv2>
                </Grid>
                <Grid item xs={4} sm={2} md={3}>
                    <LineAreaDailySalesChartv2
                        series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                        avatarIcon='tabler-shopping-cart'
                        title={'Débito'}
                        avatarColor={theme.palette.Slider.warningTrack}
                        Porcertanje={debito}
                        noProcentaje={true}
                        coloricon='warning'
                    ></LineAreaDailySalesChartv2>
                </Grid>
                <Grid item xs={4} sm={2} md={3} >
                    <LineAreaDailySalesChartv2
                        series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                        avatarIcon='tabler-credit-card'
                        title={'Balance'}
                        avatarColor={theme.palette.Slider.primaryTrack}
                        Porcertanje={balance}
                        noProcentaje={true}
                        coloricon='primary'
                    ></LineAreaDailySalesChartv2>
                </Grid>
                <Grid item xs={4} sm={2} md={3}>
                    <LineAreaDailySalesChartv2
                        series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                        avatarIcon='tabler-shopping-cart'
                        title={'Transacciones'}
                        avatarColor={theme.palette.Slider.warningTrack}
                        Porcertanje={total}
                        noProcentaje={true}
                        coloricon='warning'
                    ></LineAreaDailySalesChartv2>
                </Grid>
            </Grid>
            <Card className='mt-5'>
                <CardContent className='mt-5'>
                    <Typography variant='h2' component='h2'>
                        Estado de Cuenta
                    </Typography>
                </CardContent>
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

                        <AppReactDatepicker
                            selected={initDate}
                            id='select-initDate'
                            onChange={(date: Date) => setinitDate(date)}
                            placeholderText={'Fecha inicio'}
                            customInput={
                                <CustomTextField label={'Fecha inicio'} required fullWidth />
                            }
                        />


                        <AppReactDatepicker
                            selected={endDate}
                            id='select-endDate'
                            onChange={(date: Date) => setendDate(date)}
                            placeholderText={'Fecha fin'}
                            customInput={
                                <CustomTextField label={'Fecha fin'} required fullWidth />
                            }
                        />

                        <Button variant='contained' onClick={() => { getData() }}>Aplicar</Button>
                        <Buttonexport data={{ ...data }} />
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

export default EstadoCuenta
