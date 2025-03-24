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
import { CircularProgress, Grid } from '@mui/material'
import type { RecargaPagos, RecargasPagoCards } from '@/types/apps/LineaDeCredito/Reportes'

import OptionMenu from '@/@core/components/option-menu'
import { GetRecargasPagos } from '@/libs/CreditcLine/reportes'
import { formatNumber } from '@/utils/formatNumber'
import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
import StatisticCard from './Cards/StatisticCard'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = RecargaPagos & {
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

const RecargasAutomaticas = () => {
    const [rowSelection, setRowSelection] = useState({})

    //filters

    //data
    const valor = JSON.parse(localStorage.getItem('Values')!)

    //const [params] = useAtom(paramsNavigationLc)

    const [data, setData] = useState<RecargaPagos[]>([]);
    const [dataCard, setDataCard] = useState<RecargasPagoCards>({ productos: 0, monto: 0 });

    const [mes, setMes] = useState<number>(1)
    const [year, setYear] = useState<number>(new Date().getFullYear())

    //pagination
    const [page, setPage] = useState(1)
    const [rows, setRows] = useState(10)
    const [total, setTotal] = useState(0)

    const [isLoading, setIsLoading] = useState<Boolean>(false)

    const [formaPago, setFormaPago] = useState('0')
    const [tipo, setTipo] = useState('0')


    const getData = async () => {
        try {
            setIsLoading(true);

            const res = await GetRecargasPagos({
                empresaid: valor.empresaId,
                pageNumber: page,
                pageSize: rows,
                mes: mes,
                year: year,
                clienteid: valor.clienteId,
                formaPago: formaPago,
                tipoRecarga: tipo
            })

            setData(res.reporteRecargasPagos as RecargaPagos[])
            setTotal(Number(res.numberOfPages) * rows)
            setDataCard({
                monto: Number(res.montoTotal),
                productos: Number(res.cantidadTotal)
            })

            /*setDataCard((prev) => ({
                ...prev,
                monto: Number(res.montoTotal)
            }))*/

            setIsLoading(false);


        } catch (error) {
            setData([]);
            setIsLoading(false);
        }


    }

    useEffect(() => {
        getData();
    }, [rows, page])


    useEffect(() => {

        // getCards();
        getData();
    }, [])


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
            {
                id: 'select',
                header: () => (
                    ''
                ),
                cell: ({ row }) => (
                    <div>
                        <div style={{ display: 'inline-block', marginRight: '10px' }}>
                            <OptionMenu
                                iconClassName='text-[22px] text-textSecondary'
                                options={[
                                    {
                                        text: ' Ver empresa',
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
            },

            columnHelper.accessor('recargaid', {
                header: 'ID',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.recargaid}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('nombre', {
                header: 'NOMBRE',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.recargaid}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('fecha', {
                header: 'FECHA',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.fecha ? row.original.fecha.split('T')[0] : ''}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('monto', {
                header: 'MONTO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.recargaid}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('status', {
                header: 'STATUS',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.status}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tipo', {
                header: 'TIPO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tipo}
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
            columnHelper.accessor('formapago', {
                header: 'FORMA DE PAGO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.formapago}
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
            })
        ],
        []
    )

    const table = useReactTable({
        data: data as RecargaPagos[],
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
            <>
                <div>
                    <StatisticCard
                        data={{
                            stats: formatNumber(dataCard.productos),
                            title: 'Productos',
                            color: 'primary',
                            icon: 'tabler-chart-pie-2'
                        }
                        }
                    />
                    <Card className='mt-5'>
                        <CardContent className='mt-5'>
                            <Typography variant='h2' component='h2'>
                                Recargas Automáticas
                            </Typography>
                            <StatisticCard
                                data={{
                                    stats: formatNumber(dataCard.productos),
                                    title: 'Productos',
                                    color: 'primary',
                                    icon: 'tabler-chart-pie-2'
                                }
                                }
                            />
                            <StatisticCard
                                data={{
                                    stats: formatNumber(dataCard.productos),
                                    title: 'Productos',
                                    color: 'primary',
                                    icon: 'tabler-chart-pie-2'
                                }
                                }
                            />
                            <StatisticCard
                                data={{
                                    stats: formatNumber(dataCard.productos),
                                    title: 'Productos',
                                    color: 'primary',
                                    icon: 'tabler-chart-pie-2'
                                }
                                }
                            />
                        </CardContent>
                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                            <Grid container spacing={2}>
                                <Grid item xs={6} sm={4} md={2} className='min-is-[300px]'>
                                    <MonthSelector2 onMonthChange={(e) => { setMes(Number(e)) }} />
                                </Grid>
                                <Grid item xs={6} sm={4} md={2} className='min-is-[300px]'>
                                    <YearSelector2 onYearChange={(e) => { setYear(Number(e)) }} />
                                </Grid>
                                <Grid item xs={6} sm={4} md={2}>
                                    <CustomTextField
                                        select
                                        value={tipo}
                                        fullWidth
                                        label='‎'
                                        onChange={(e) => {
                                            setTipo(e.target.value)
                                        }}
                                    >
                                        <MenuItem key={0} value={'0'}>
                                            Tipo de Recarga
                                        </MenuItem>
                                        <MenuItem key={1} value={'C'}>
                                            Crédito
                                        </MenuItem>
                                        <MenuItem key={1} value={'P'}>
                                            Prepago
                                        </MenuItem>
                                    </CustomTextField>

                                </Grid>
                                <Grid item xs={6} sm={4} md={2}>
                                    <CustomTextField
                                        select
                                        label='Formas de pagos'
                                        variant='outlined'
                                        className='min-is-[300px]'
                                        value={formaPago}
                                        onChange={e => {
                                            setFormaPago(e.target.value)
                                        }}
                                    >
                                        <MenuItem value={'0'}>
                                            Tipo de Recarga
                                        </MenuItem>
                                        <MenuItem value={'TAR'}>
                                            Tarjeta
                                        </MenuItem>
                                        <MenuItem value={'EFE'}>
                                            Efectivo
                                        </MenuItem>
                                        <MenuItem value={'TRA'}>
                                            Transferencia
                                        </MenuItem>
                                        <MenuItem value={'CK'}>
                                            Cheque
                                        </MenuItem>
                                        <MenuItem value={'OTR'}>
                                            Otra
                                        </MenuItem>
                                    </CustomTextField>

                                </Grid>
                            </Grid>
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
                                <Button variant='contained' onClick={() => { getData() }}>Buscar</Button>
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


            </>
        </>
    )
}

export default RecargasAutomaticas
