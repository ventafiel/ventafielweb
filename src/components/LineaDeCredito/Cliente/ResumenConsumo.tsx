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

// import MenuItem from '@mui/material/MenuItem'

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

// Type Imports
// import TablePaginationComponent from '@components/TablePaginationComponent'

import CustomTextField from '@core/components/mui/TextField'


// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { CircularProgress, Grid, MenuItem } from '@mui/material'

// import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'



// import { useAtom } from 'jotai'

import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { formatNumber } from '@/utils/formatNumber'
import { ReporteConsumosClientesDetalleCards } from '@/libs/CreditcLine/CreditLineCards'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { ConsumosParaClienteResumen } from '@/libs/CreditcLine/Clientes'
import type { ResumenConsumoType } from '@/types/apps/LineaDeCredito/ResumenConsumo'
import StatisticsCard from '../Provedor/Reportes/StatisticsCard'
import type { RecargasPagoCards } from '@/types/apps/LineaDeCredito/Reportes'

// import type { Empresas, Grupo, Operario, SubGrupo, SucursalGPS, TarjetaHabiente, Terminal } from '@/types/apps/LineaDeCredito/Reportes'
// import { GetConsumosReportes } from '@/libs/CreditcLine/reportes'


declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = ResumenConsumoType & {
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

const TableSupport = () => {
    const [rowSelection, setRowSelection] = useState({})
    const valor = JSON.parse(localStorage.getItem('Values')!)
    const [data, setData] = useState<ResumenConsumoType[]>([])

    useEffect(() => { }, [])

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

            columnHelper.accessor('rnc', {
                header: 'RNC',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rnc}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('nombre', {
                header: 'Nombre',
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
            columnHelper.accessor('GASOLINA_REGULAR', {
                header: 'Gasolina Regular',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.GASOLINA_REGULAR}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('GASOLINA_PREMIUM', {
                header: 'Gasolina Premium',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.GASOLINA_PREMIUM}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('DIESEL_REGULAR', {
                header: 'Diesel Regular',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.DIESEL_REGULAR}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('DIESEL_OPTIMO', {
                header: 'Diesel Optimo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.DIESEL_OPTIMO}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('TOTAL', {
                header: 'Total',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.TOTAL}
                            </Typography>
                        </div>
                    </div>
                )
            }),
        ],
        []
    )

    const table = useReactTable({
        data: data as ResumenConsumoType[],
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


    const [rows, setRows] = useState(10)
    const [page, setPage] = useState(1)

    const [total, setTotal] = useState(0)

    // interface TotalCardsResponse {
    //     totalConsumosPorMeses: number
    //     creditoCard: number
    //     prepagoCard: number
    //     ticketCard: number
    // }




    const fetchData = async () => {
        try {
            if (filtros.rncCliente == '0') filtros.rncCliente = valor.rnc
            const filtrosCopy = { ...filtros };

            if (filtrosCopy.fechaDesde == "undefined") filtrosCopy.fechaDesde = ''
            if (filtrosCopy.fechaHasta == "undefined") filtrosCopy.fechaHasta = ''

            const response = await ConsumosParaClienteResumen(filtrosCopy);

            if (!response || !response.consumos) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response.consumos as ResumenConsumoType[]);
            setTotal(Number(response.numberOfPages));
        } catch (err) {
            console.error("Error fetching data:", err);
            setData([]);
            setTotal(0);
        }
    };

    const fetchdatacard = async () => {

        try {
            const response = await ReporteConsumosClientesDetalleCards(filtros);

            setDataCard({
                productos: response.totalConsumosPorMeses?.[0]?.totalConsumosPorMeses ?? 0,
                monto: response.totalConsumosPorMeses?.[0]?.totalConsumosPorMeses ?? 0
            });
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    }

    const [filtros, setFiltros] = useState({
        rncCliente: valor.rnc,
        fechaDesde: new Date().toISOString().split('T')[0],
        fechaHasta: new Date().toISOString().split('T')[0],
    })

    const [fechaDesde, setFechaDesde] = useState<Date>(new Date());
    const [fechaHasta, setFechaHasta] = useState<Date>(new Date());



    const handleFilterSubmit = async () => {
        const nuevosFiltros = {
            ...filtros,
            fechaDesde: fechaDesde.toISOString().split('T')[0],
            fechaHasta: fechaHasta.toISOString().split('T')[0]
        };

        setFiltros(nuevosFiltros);

        try {
            const response = await ConsumosParaClienteResumen(nuevosFiltros);

            if (!response || !response.consumos) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response.consumos as ResumenConsumoType[]);
            setTotal(Number(response.numberOfPages));

        } catch (error) {
            console.error('Error al obtener los datos:', error);
            setData([]);
            setTotal(0);
        }
    };


    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        fetchdatacard();
    }, [])

    useEffect(() => {
        handleFilterSubmit();
    }, [rows, page]);

    const [dataCard, setDataCard] = useState<RecargasPagoCards>({ productos: 0, monto: 0 });

    return (
        <>
            <div>
                <StatisticsCard
                    title='Resumen'
                    subtitle='Actualizado hace un mes'
                    data={[
                        {
                            stats: formatNumber(dataCard.productos),
                            title: 'Productos',
                            color: 'primary',
                            icon: 'tabler-chart-pie-2'
                        },
                        {
                            color: 'info',
                            stats: formatNumber(dataCard.monto),
                            title: 'Monto',
                            icon: 'tabler-users'
                        }
                    ]
                    }
                />
                <Card className='mt-5'>
                    <CardContent>
                        <Typography variant='h2' component='h2'>
                            Resumen de Consumos
                        </Typography>
                    </CardContent>

                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                        <Grid container spacing={2}>

                            <Grid item xs={12} sm={6} md={3}>
                                <AppReactDatepicker
                                    placeholderText='Ingrese la fecha de Inicio'
                                    selected={fechaDesde}
                                    boxProps={{ className: 'is-full' }}
                                    id='payment-date'
                                    onChange={(e) => setFechaDesde(e as Date)}
                                    customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={3}>
                                <AppReactDatepicker
                                    placeholderText='Ingrese la fecha de Termino'
                                    selected={fechaHasta}
                                    boxProps={{ className: 'is-full' }}
                                    id='payment-date'
                                    onChange={(e) => setFechaHasta(e as Date)}
                                    customInput={<CustomTextField fullWidth label='Fecha de Termino' />}
                                />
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
                                    }
                                    }
                                    className='is-[70px]'
                                >
                                    <MenuItem value='10'>10</MenuItem>
                                    <MenuItem value='25'>25</MenuItem>
                                    <MenuItem value='50'>50</MenuItem>
                                </CustomTextField>
                            </div>
                        </div>
                        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>

                            <Button
                                variant='contained'
                                onClick={handleFilterSubmit}
                            >
                                Buscar
                            </Button>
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
                                            {data.length === 0 ? (
                                                <Typography variant='h6' color='textSecondary'>
                                                    NO DATA FOUND
                                                </Typography>
                                            ) : (
                                                <CircularProgress disableShrink />
                                            )}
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
    )
}

export default TableSupport
