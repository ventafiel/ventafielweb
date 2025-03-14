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

import type { TextFieldProps } from '@mui/material/TextField'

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

import type { Ticket } from '@/types/apps/LineaDeCredito/TarjetaHabienteType'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { CircularProgress, Grid } from '@mui/material'

// import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
import CardStatVertical from '@/components/card-statistics/Vertical'
import { ReporteTicketDetalleCliente, ReporteTicketDetalleClienteCards } from '@/libs/Tickets/TicketsMain'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import BarChartDailyTraffic from '@/components/Tickets/BarChartDailyTraffic'
import { useAtom } from 'jotai'
import { paramsNavigationLc } from './atoms'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { formatNumber } from '@/utils/formatNumber'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = Ticket & {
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

const TicketsClientes = () => {
    const [rowSelection, setRowSelection] = useState({})

    const [data, setData] = useState<Ticket[]>([])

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

            columnHelper.accessor('ticketid', {
                header: TraduccionPages(useParams).Tickets.TicketsClientes.idTicket,
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.ticketid}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('secuencia', {
                header: 'Secuencia',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.secuencia}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('factura', {
                header: TraduccionPages(useParams).Tickets.TicketsClientes.factura,
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.factura}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('valor', {
                header: 'Valor',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.valor}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('estado', {
                header: TraduccionPages(useParams).Tickets.TicketsClientes.statusTickets,
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.estado}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('clienteNombre', {
                header: 'Nombre',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.clienteNombre}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('ordenid', {
                header: 'Orden #',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.ordenid}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('fecha_emision', {
                header: 'Fecha emision',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.fecha_emision ? row.original.fecha_emision.split('T')[0] : ''}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('fecha_vence', {
                header: 'Fecha vence',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.fecha_vence ? row.original.fecha_vence.split('T')[0] : ''}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('fechaCancelado', {
                header: 'Fecha Cancelado',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.fechaCancelado ? row.original.fechaCancelado.split('T')[0] : ''}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('ncf', {
                header: 'NCF',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.ncf}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('consumo_fecha', {
                header: TraduccionPages(useParams).Tickets.TicketsClientes.consumofecha,
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.consumo_fecha ? row.original.consumo_fecha.split('T')[0] : ''}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('sucursalConsumo', {
                header: TraduccionPages(useParams).Tickets.TicketsClientes.sucursalconsumo,
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.sucursalConsumo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('consumo_producto', {
                header: 'Producto Consumo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.consumo_producto}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('consumo_cantidad', {
                header: 'Cantidad Consumo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.consumo_cantidad}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('consumo_usuario', {
                header: 'Usuario Consumo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.consumo_usuario}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('terminal', {
                header: 'Terminal',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.terminal}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('cedula', {
                header: 'Cedula',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.cedula}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('consumidor_fisico', {
                header: 'Consumidor Fisico',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.consumidor_fisico}
                            </Typography>
                        </div>
                    </div>
                )
            }),
        ],
        []
    )

    const table = useReactTable({
        data: data as Ticket[],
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

    const [params] = useAtom(paramsNavigationLc);


    const [rows, setRows] = useState(10)
    const [page, setPage] = useState(1)

    const [total, setTotal] = useState(0)
    const [fechaInicio, setFechaInicio] = useState<Date | null>(null);
    const [fechaTermino, setFechaTermino] = useState<Date | null>(null);
    const [empresas, setEmpresas] = useState<any[]>([]);
    const [sucursales, setSucursales] = useState<any[]>([]);
    const [clientes, setClientes] = useState<any[]>([]);
    const [operarios, setOperarios] = useState<any[]>([]);
    const [grupos, setGrupos] = useState<any[]>([]);
    const [subGrupos, setSubGrupos] = useState<any[]>([]);
    const [tarjetasHabientes, setTarjetasHabientes] = useState<any[]>([]);
    const [terminales, setTerminales] = useState<any[]>([]);
    const [clienteId, setClienteId] = useState<number>(0);
    const [filtros, setFiltros] = useState({
        sucursal: 'Todos',
        terminal: 0,
        operario: 0,
        tarjetaHabienteId: 0,
        grupo: 0,
        cliente: 0,
        empresa: 0,
        fechaInicio: '',
        fechaTermino: '',
        busqueda: '',
        subGrupo: 0,
        consumoxPagina: 30,
        formaPago: '0',
        tipoConsumo: 0,
        status: '0'
    })

    interface TotalCardsResponse {
        totalTickets: number
        totalConsumos: number
        ticketsConsumos: number
        totalPendientes: number
        ticketsPendientes: number
        TicketsActivos: number
    }

    const [totalCards, setTotalCards] = useState<TotalCardsResponse>({
        totalTickets: 0,
        totalConsumos: 0,
        ticketsConsumos: 0,
        totalPendientes: 0,
        ticketsPendientes: 0,
        TicketsActivos: 0
    })

    const fetchData = async () => {
        try {
            const response = await ReporteTicketDetalleCliente(
                {
                    pageNumber: page,
                    pageSize: rows
                },
                params);

            setData(response.ticket as Ticket[]);

            setTotal(Number(response.numberOfPages));
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    };

    const fetchdatacard = async () => {
        try {
            const response = await ReporteTicketDetalleClienteCards(params);

            setTotalCards({
                totalTickets: response.totalTicket?.[0]?.totalTickets ?? 0,
                totalConsumos: response.consumos?.totalConsumo ?? 0,
                ticketsConsumos: response.consumos?.totalTicketsConsumo ?? 0,
                totalPendientes: response.pendientes?.totalPendiente ?? 0,
                ticketsPendientes: response.pendientes?.totalTicketsPendientes ?? 0,
                TicketsActivos: response.activos ?? 0
            });
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    }

    useEffect(() => {

        fetchData();

    }, [rows, page]);

    useEffect(() => {
        fetchdatacard();
    }, [])

    return (
        <div>
            <Grid container spacing={6}>
                <Grid item xs={12} sm={6} md={4} lg={3}>
                    <BarChartDailyTraffic
                        Datos={[{ data: [40, 53, 66, 79, 92, 105, 118] }]}
                        Total={formatNumber(totalCards.totalTickets)}
                        subtitulo={TraduccionPages(useParams).Tickets.TicketsClientes.totaltickets}
                    />
                </Grid>

                <Grid item xs={12} sm={6} md={4} lg={3}>
                    <SalesOverview
                        title='Total de Consumos'
                        Total={formatNumber(totalCards.totalConsumos)}
                        title1v='Cantidad'
                        title2v='Monto'
                        porcertaje='0'
                        SubVporcertaje='0'
                        SubVtotal={formatNumber(totalCards.ticketsConsumos)}
                        SubSporcertaje='0'
                        SubStotal='0'
                        valor={10}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={3}>
                    <SalesOverview
                        title='Total Pendientes'
                        Total={formatNumber(totalCards.totalPendientes)}
                        title1v='Cantidad'
                        title2v='Monto'
                        porcertaje='0'
                        SubVporcertaje='0'
                        SubVtotal={formatNumber(totalCards.ticketsPendientes)}
                        SubSporcertaje='0'
                        SubStotal='0'
                        valor={10}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={3}>
                    <CardStatVertical
                        title={TraduccionPages(useParams).Tickets.TicketsClientes.Activo}
                        subtitle={TraduccionPages(useParams).Tickets.TicketsClientes.ActivoSub}
                        stats={formatNumber(totalCards.TicketsActivos)}
                        avatarColor='success'
                        avatarIcon='tabler-currency-dollar'
                        avatarSkin='light'
                        avatarSize={44}
                        avatarIconSize={28}
                        chipText=''
                        chipColor='success'
                        chipVariant='tonal'
                    />
                </Grid>
            </Grid>
            <Card className='mt-5'>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Tickets
                    </Typography>
                </CardContent>

                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={4}>
                            <CustomTextField
                                select
                                value={filtros.empresa}
                                fullWidth
                                label='Empresa'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        empresas: e.target.value
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                {empresas?.map(option => (
                                    <MenuItem key={option.empresaid} value={option.rnc_empresa}>
                                        {option.nombreEmpresa}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <CustomTextField
                                select
                                value={filtros.sucursal}
                                fullWidth
                                label='Sucursal'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        sucursal: e.target.value
                                    }))
                                }}
                            >
                                <MenuItem key={'Todos'} value={'Todos'}>
                                    Todos
                                </MenuItem>
                                {sucursales?.map(option => (
                                    <MenuItem key={option.rncSucursal} value={option.rncSucursal}>
                                        {option.sucursal}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.operario}
                                fullWidth
                                label='Operario'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        operario: Number(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                {operarios?.map(option => (
                                    <MenuItem key={option.operarioId} value={option.operarioId}>
                                        {option.operario}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <AppReactDatepicker
                                placeholderText='Ingrese la fecha de Inicio'
                                selected={fechaInicio}
                                boxProps={{ className: 'is-full' }}
                                id='payment-date'
                                onChange={(e) => {
                                    setFechaInicio(e as Date)

                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        fechaInicio: String(e)
                                    }))
                                }}
                                customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <AppReactDatepicker
                                placeholderText='Ingrese la fecha de Termino'
                                selected={fechaTermino}
                                boxProps={{ className: 'is-full' }}
                                id='payment-date'
                                onChange={(e) => {
                                    setFechaTermino(e as Date)

                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        fechaTermino: String(e)
                                    }))
                                }}
                                customInput={<CustomTextField fullWidth label='Fecha de Termino' />}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                value={filtros.busqueda}
                                placeholder='Ingrese su busqueda'
                                fullWidth
                                label='Busqueda'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        busqueda: e.target.value
                                    }))
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.status}
                                fullWidth
                                label='Estatus'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        status: e.target.value
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={'0'}>
                                    Todos
                                </MenuItem>
                                <MenuItem key={1} value={'1'}>
                                    Activos
                                </MenuItem>
                                <MenuItem key={2} value={'2'}>
                                    Inactivos
                                </MenuItem>
                                <MenuItem key={3} value={'3'}>
                                    Consumidos
                                </MenuItem>
                                <MenuItem key={4} value={'4'}>
                                    Cancelados
                                </MenuItem>
                                <MenuItem key={5} value={'5'}>
                                    Validados
                                </MenuItem>

                            </CustomTextField>
                        </Grid>


                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.grupo}
                                fullWidth
                                label='Grupo'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        grupo: Number(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                {grupos?.map(option => (
                                    <MenuItem key={option.idGrupo} value={option.idGrupo}>
                                        {option.grupo}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.subGrupo}
                                fullWidth
                                label='SubGrupo'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        subGrupo: Number(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                {subGrupos?.map(option => (
                                    <MenuItem key={option.subgrupoid} value={option.subgrupoid}>
                                        {option.subGrupo}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>


                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.tarjetaHabienteId}
                                fullWidth
                                label='Tarjeta Habiente'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        tarjetaHabienteId: Number(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                {tarjetasHabientes?.map(option => (
                                    <MenuItem key={option.tarjetahabienteid} value={option.tarjetahabienteid}>
                                        {option.tarjeta}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.formaPago}
                                fullWidth
                                label='Tipo de consumo'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        formaPago: e.target.value
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={'0'}>
                                    Todos
                                </MenuItem>
                                <MenuItem key={1} value={'C'}>
                                    Crédito
                                </MenuItem>
                                <MenuItem key={1} value={'P'}>
                                    Prepago
                                </MenuItem>
                            </CustomTextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.tipoConsumo}
                                fullWidth
                                label='Forma de consumir'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        tipoConsumo: Number(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                <MenuItem key={1} value={1}>
                                    Tarjeta
                                </MenuItem>
                                <MenuItem key={2} value={2}>
                                    Tickets
                                </MenuItem>
                            </CustomTextField>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.terminal}
                                fullWidth
                                label='Terminal'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        terminal: Number(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                {terminales.map(option => (
                                    <MenuItem key={option.idTerminal} value={option.idTerminal}>
                                        {option.terminal}
                                    </MenuItem>
                                ))}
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
                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder='Buscar'
                            className='is-[250px]'
                        />
                        <Button variant='contained'>Aceptar</Button>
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
                                        <CircularProgress disableShrink />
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
                            onChange={value => {
                                setPage(value)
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

export default TicketsClientes
