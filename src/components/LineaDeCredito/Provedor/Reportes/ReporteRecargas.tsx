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

// import {
//   getAllCustomers,
//   getAllCountries,
//   getAllStates,
//   getAllCities
// } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports

// import type { ThemeColor } from '@core/types'
//import type { Locale } from '@configs/i18n'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

// import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'
import type { RecargasType } from '@/types/apps/LineaDeCredito/RecargasType'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { Chip, CircularProgress, Grid, useColorScheme, useTheme } from '@mui/material'

import { GetCreditLineRechargeCards, ReporteRecarga, ReporteRecargaGeneral } from '@/libs/CreditcLine/CreditLineCards'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

import { useAtom } from 'jotai'
import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
import AppReactApexCharts from '@/libs/AppReactApexCharts'
import { rgbaToHex } from '@/utils/rgbaToHex'
import { ApexOptions } from 'apexcharts'
import { SystemMode } from '@/@core/types'
import theme from '@/@core/theme'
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

const TableSupport = ({ serverMode }: { serverMode: SystemMode }) => {
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const [rowSelection, setRowSelection] = useState({})

    interface week {
        diaSemana: number,
        monto: number
    }

    const [data, setData] = useState<RecargasType[]>([])

    interface day {
        hora: number;
        monto: number;
    }

    interface month {
        dia: number;
        monto: number;
    }

    interface year {
        mes: number;
        monto: number;
    }

    interface week {
        diaSemana: number;
        monto: number;
    }

    const [params] = useAtom(paramsNavigationLc)

    const [recargasHoy, setRecargasHoy] = useState<day[]>([{ hora: 0, monto: 0.0 }]);
    const [recargasMes, setRecargasMes] = useState<month[]>([{ dia: 0, monto: 0.0 }]);
    const [totalRecargas, setTotalRecargas] = useState<year[]>([{ mes: 0, monto: 0.0 }]);
    const [recargaSemana, setRecargaSemana] = useState<week[]>([{ diaSemana: 0, monto: 0.0 }]);
    const [isLoading, setLoading] = useState<boolean>()


    const [rows, setRows] = useState(10)
    const [page, setPage] = useState(1)
    const [total, setTotal] = useState(0)
    const [mes, setMes] = useState<number>(1)
    const [year, setYear] = useState<number>(new Date().getFullYear())

    // const _getCreditLineRechargeCards = async () => {
    //     setLoading(true)

    //     try {
    //         const res = await GetCreditLineRechargeCards({ empresaid: valor.empresaId });

    //         setRecargasHoy(res.recargasHoy || [{ hora: 0, monto: 0.0 }]);
    //         setRecargasMes(res.recargasMes || [{ dia: 0, monto: 0.0 }]);
    //         setTotalRecargas(res.totalRecargas || [{ mes: 0, monto: 0.0 }]);
    //         setRecargaSemana(res.recargaSemana || [{ diaSemana: 0, monto: 0.0 }]);
    //         setLoading(false)
    //     } catch (error) {
    //         setLoading(false)
    //         console.error("Error al obtener datos de recargas:", error);
    //     }
    // }



    const GetRecarga = async () => {
        setLoading(true)

        try {
            const res = await ReporteRecargaGeneral(
                {
                    empresaid: valor.empresaId,
                    mes: mes,
                    year: year,
                    // usuarioSeleccionadoId: params.clienteId,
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

    function getMonto(list: any[], property: keyof any, search: number): number {
        return list.find(m => m[property] === search)?.monto ?? 0
    }


    const dataCards = [
        {
            title: 'Total de Recargas',
            subheader: 'año actual',
            total: totalRecargas.reduce((acc, item) => acc + item.monto, 0),
            series: [{ data: [...Array(12)].map((_, i) => getMonto(totalRecargas, 'mes', i + 1)) }]

        },
        {
            title: 'Recargas del Mes',
            subheader: 'año actual',
            total: recargasMes.reduce((acc, item) => acc + item.monto, 0),
            series: [{ data: [...Array(31)].map((_, i) => getMonto(recargasMes, 'dia', i + 1)) }]
        },
    ]
    const { mode } = useColorScheme()

    // Vars
    const _mode = (mode === 'system' ? serverMode : mode) || serverMode

    // Vars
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
                                <Typography variant="h3">{data.length}</Typography>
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
                                <Typography variant="h3">${total}</Typography>
                                {/* <Chip variant="tonal" size="small" color="success" label="+15.2%" /> */}
                            </div>
                        </div>
                        <AppReactApexCharts type="bar" width={190} height={172} series={series} options={options} />
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Reporte deRecargas
                    </Typography>
                </CardContent>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            {/* <Typography className='hidden sm:block'>Show</Typography>
                            <CustomTextField
                                select
                                value={table.getState().pagination.pageSize}
                                onChange={(e) => {
                                    table.setPageSize(Number(e.target.value))
                                    setRows(Number(e.target.value))
                                    setPage(1)
                                }
                                }
                                className='is-[70px]'
                            >
                                <MenuItem value='10'>10</MenuItem>
                                <MenuItem value='25'>25</MenuItem>
                                <MenuItem value='50'>50</MenuItem>
                            </CustomTextField> */}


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
