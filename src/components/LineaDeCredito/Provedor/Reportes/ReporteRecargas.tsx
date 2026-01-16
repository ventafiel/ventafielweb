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


import TablePagination from '@mui/material/TablePagination'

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

import type { RecargasType } from '@/types/apps/LineaDeCredito/RecargasType'

import tableStyles from '@core/styles/table.module.css'
import { CircularProgress, useColorScheme, useTheme } from '@mui/material'

import { ReporteRecargaGeneral, ReporteRecargaGeneralCards } from '@/libs/CreditcLine/CreditLineCards'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

import { useAtom } from 'jotai'
import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
import AppReactApexCharts from '@/libs/AppReactApexCharts'
import { rgbaToHex } from '@/utils/rgbaToHex'
import type { ApexOptions } from 'apexcharts'
import type { SystemMode } from '@/@core/types'
import { paramsNavigationLc } from '../Cliente/atoms'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = RecargasType & {
    action?: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {

    const itemRank = rankItem(row.getValue(columnId), value)


    addMeta({
        itemRank
    })

    return itemRank.passed
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSupport = ({ serverMode }: { serverMode: SystemMode }) => {
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const [rowSelection, setRowSelection] = useState({})

    const [data, setData] = useState<RecargasType[]>([])

    interface year {
        mes: number;
        monto: number;
    }

    const [params] = useAtom(paramsNavigationLc)

    const [isLoading, setLoading] = useState<boolean>()


    const [rows] = useState(10)
    const [page, setPage] = useState(1)
    const [total, setTotal] = useState(0)
    const [mes, setMes] = useState<number>(1)
    const [year, setYear] = useState<number>(new Date().getFullYear())

    interface TarjetasInfoResponse {
        total_monto: number
        total_usuarios: number

    }

    const [tarjetasInfo, setTarjetasInfo] = useState<TarjetasInfoResponse>({
        total_monto: 0,
        total_usuarios: 0,

    });


    const getCards = async () => {
        try {
            const res = await ReporteRecargaGeneralCards(valor.empresaId);

            const data = res.totalUserMonto[0];

            setTarjetasInfo({
                total_monto: data.total_monto ?? 0,
                total_usuarios: data.total_usuarios ?? 0,
            });

            console.log(res); // Verifica la estructura de la respuesta en consola

        } catch (error) {
            console.error(error);
        }
    }

    const GetRecarga = async () => {
        setLoading(true)

        try {
            const res = await ReporteRecargaGeneral(
                {
                    empresaid: valor.empresaId,
                    mes: mes,
                    year: year,
                    rnc_cliente: params.rnc_cliente,
                    total: total,
                    rows: rows,
                    page: page
                });

            setData(res.data as RecargasType[])
            setTotal(res.total)

            setLoading(false)
        } catch (error) {
            console.error(error)
        }
    }

    const initData = async () => {
        setLoading(true);

        try {
            const res = await ReporteRecargaGeneral(
                {
                    empresaid: valor.empresaId,
                    mes: mes,
                    year: year,
                    usuarioSeleccionadoId: params.clienteId,
                    rnc_cliente: params.rnc_cliente,
                    total: total,
                    rows: rows,
                    page: page
                });

            setData(res.data as RecargasType[])
            setTotal(res.total)


            setLoading(false)

        } catch (error) {
            console.error(error

            )
        }
    }

    useEffect(() => {
        GetRecarga();
    }, [rows, page])

    useEffect(() => {
        // _getCreditLineRechargeCards();
        getCards();
        initData();
    }, []);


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

            columnHelper.accessor('id', {
                header: 'NÚMERO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.id}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('nombre', {
                header: 'cliente',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.nombre}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('monto', {
                header: 'monto',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.monto}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('fecha', {
                header: 'fecha',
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

            columnHelper.accessor('tipo_de_recarga', {
                header: 'tipo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tipo_de_recarga}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('usuario', {
                header: 'usuario',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.usuario}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('concepto', {
                header: 'concepto',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.concepto}
                            </Typography>
                        </div>
                    </div>
                )
            })
        ],
        [data]
    )

    const table = useReactTable({
        data: data as RecargasType[],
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

    /*
    function getMonto(list: any[], property: keyof any, search: number): number {
        return list.find(m => m[property] === search)?.monto ?? 0
    }*/

    const { mode } = useColorScheme()

    const _mode = (mode === 'system' ? serverMode : mode) || serverMode

    const theme = useTheme()
    const successColorWithOpacity = rgbaToHex(`rgb(${theme.palette.success.mainChannel} / 0.16)`)

    const options: ApexOptions = {
        chart: {
            parentHeightOffset: 0,
            toolbar: { show: false }
        },
        plotOptions: {
            bar: {
                borderRadius: 5,
                distributed: true,
                columnWidth: '48%'
            }
        },
        legend: { show: false },
        tooltip: { enabled: false },
        dataLabels: { enabled: false },
        colors: [
            successColorWithOpacity,
            successColorWithOpacity,
            successColorWithOpacity,
            successColorWithOpacity,
            theme.palette.success.main,
            successColorWithOpacity,
            successColorWithOpacity
        ],
        states: {
            hover: {
                filter: { type: 'none' }
            },
            active: {
                filter: { type: 'none' }
            }
        },
        grid: {
            show: false,
            padding: {
                top: -15,
                left: 0,
                right: 0,
                bottom: -5
            }
        },
        xaxis: {
            categories: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
            axisTicks: { show: false },
            axisBorder: { show: false },
            tickPlacement: 'on',
            labels: {
                style: {
                    colors: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.4)`),
                    fontFamily: theme.typography.fontFamily,
                    fontSize: theme.typography.body2.fontSize as string
                }
            }
        },
        yaxis: { show: false },
        responsive: [
            {
                breakpoint: 1335,
                options: {
                    chart: {
                        width: 150
                    },
                    plotOptions: {
                        bar: { columnWidth: '55%' }
                    }
                }
            },
            {
                breakpoint: 1200,
                options: {
                    chart: {
                        width: 190
                    }
                }
            },
            {
                breakpoint: 410,
                options: {
                    chart: {
                        width: 150
                    },
                    plotOptions: {
                        bar: { columnWidth: '60%' }
                    }
                }
            }
        ]
    }

    const series = [{ data: [32, 52, 72, 94, 116, 94, 72] }]

    return (
        <div>
            <div className="flex gap-4 w-full">
                <Card className="flex-1">
                    <CardContent className="flex justify-between gap-4">
                        <div className="flex flex-col justify-between">
                            <div className="flex flex-col gap-y-2">
                                <Typography variant="h5">Usuarios</Typography>
                                {/* <Typography>Weekly Report</Typography> */}
                            </div>
                            <div className="flex flex-col gap-y-2 items-start">
                                <Typography variant="h3">{tarjetasInfo.total_usuarios}</Typography>
                                {/* <Chip variant="tonal" size="small" color="success" label="" /> */}
                            </div>
                        </div>
                        <AppReactApexCharts type="bar" width={190} height={172} series={series} options={options} />
                    </CardContent>
                </Card>

                <Card className="flex-1">
                    <CardContent className="flex justify-between gap-4">
                        <div className="flex flex-col justify-between">
                            <div className="flex flex-col gap-y-2">
                                <Typography variant="h5">Monto De Recargas</Typography>
                                <Typography></Typography>
                            </div>
                            <div className="flex flex-col gap-y-2 items-start">
                                <Typography variant="h3">${tarjetasInfo.total_monto}</Typography>
                                {/* <Chip variant="tonal" size="small" color="success" label="+15.2%" /> */}
                            </div>
                        </div>
                        <AppReactApexCharts type="bar" width={190} height={172} series={series} options={options} />
                    </CardContent>
                </Card>
            </div>
            <Card className='mt-6'>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Reporte de Recargas
                    </Typography>
                </CardContent>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>

                            <MonthSelector2 onMonthChange={(e) => { setMes(Number(e)) }} />
                            <YearSelector2 onYearChange={(e) => { setYear(Number(e)) }} />


                        </div>
                    </div>
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                        <Button variant='contained' onClick={() => { GetRecarga() }}>Buscar</Button>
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
                                        {(isLoading) ?
                                            <CircularProgress disableShrink />
                                            :
                                            <p>NO DATA</p>
                                        }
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
                            total={Number(total)}
                            onChange={(e) => {
                                setPage(e)
                            }}
                            selectedPage={page}
                        />}
                    count={table.getFilteredRowModel().rows.length}
                    rowsPerPage={table.getState().pagination.pageSize}
                    page={table.getState().pagination.pageIndex}
                    onPageChange={(_, page) => {
                        table.setPageIndex(page)
                        setPage(Number(page))
                    }}
                    onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
                />
            </Card>
        </div>
    )
}

export default TableSupport
