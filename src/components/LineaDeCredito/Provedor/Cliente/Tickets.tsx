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
// import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import type { Empresas, Grupo, Operario, SubGrupo, SucursalGPS, Terminal } from '@/types/apps/LineaDeCredito/Reportes'
import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
import { GetConsumosReportes } from '@/libs/CreditcLine/reportes'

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
            columnHelper.accessor('status', {
                header: TraduccionPages(useParams).Tickets.TicketsClientes.statusTickets,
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


    const [rows] = useState(10)
    const [page, setPage] = useState(1)
    const [mes, setMes] = useState<number>(1)
    const [year, setYear] = useState<number>(new Date().getFullYear())
    const [total, setTotal] = useState(0)
    const [sucursales, setSucursales] = useState<SucursalGPS[]>([]);
    const [terminales, setTerminales] = useState<Terminal[]>([]);
    const [operarios, setOperarios] = useState<Operario[]>([]);
    const [grupos, setGrupos] = useState<Grupo[]>([]);
    const [empresas] = useState<Empresas[]>([]);
    const [subGrupos, setSubgrupos] = useState<SubGrupo[]>([]);
    const valor = JSON.parse(localStorage.getItem('Values')!)
    const [loading, setLoading] = useState(false);

    interface year {
        mes: number;
        monto: number;
    }

    const [filtros, setFiltros] = useState({
        sucursales: '0',
        operario: "0",
        grupo: 0,
        clienteId: params.clienteId,
        empresaId: params.empresaId,
        mes: mes,
        year: year,
        subGrupo: 0,
        formaPago: '0',
        status: '0',
        terminal: 0,
        busqueda: '',
        rows: 10,
        page: 1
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

    const handleFilterSubmit = async () => {
        const nuevosFiltros = {
            ...filtros,
        };

        setFiltros(nuevosFiltros);
        setLoading(true);

        try {
            const response = await ReporteTicketDetalleCliente(nuevosFiltros);

            if (!response || !response.ticket) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response.ticket as Ticket[]);
            setTotal(Number(response.numberOfPages));

        } catch (error) {
            console.error('Error al obtener los datos:', error);
            setData([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    const fetchData = async () => {
        try {
            setLoading(true); // Activamos la carga

            if (filtros.empresaId == 0) filtros.empresaId = params.empresaId;
            const filtrosCopy = { ...filtros };

            const response = await ReporteTicketDetalleCliente(filtrosCopy);

            setData(response.ticket as Ticket[]);
            setTotal(Number(response.numberOfPages));
        } catch (err) {
            console.error("Error fetching data:", err);
            setData([]);
            setTotal(0);
        } finally {
            setLoading(false); // Desactivamos la carga después de obtener los datos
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

    const getConsumosFiltros = async () => {
        try {
            const res = await GetConsumosReportes({ rnc: valor.rnc, empresaid: valor.empresaId, clienteid: params.clienteId });

            setSucursales(res.sucursales || [])
            setOperarios(res.operarios || [])
            setGrupos(res.grupos || [])
            setTerminales(res.terminales || [])
            setSubgrupos(res.subgrupos || [])


        } catch (error) {
            console.error(error)
        }
    }

    const getFiltrosByCliente = async () => {
        try {
            const res = await GetConsumosReportes({ rnc: valor.rnc, empresaid: valor.empresaId, clienteid: params.clienteId });

            const sGrupos = res.subGrupos as SubGrupo[] || []

            setSubgrupos(sGrupos)

            // Crear un nuevo objeto para actualizar filtros
            setFiltros(prevFiltros => ({
                ...prevFiltros,
                subgrupos: sGrupos.length > 0 ? sGrupos[0].subgrupoid || 0 : 0,
                grupo: grupos.length > 0 ? grupos[0].idGrupo || 0 : 0
            }));

        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        getConsumosFiltros();
        fetchData();
    }, [page, rows]);

    useEffect(() => {
        fetchdatacard();
    }, [])

    useEffect(() => {
        getFiltrosByCliente()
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
                                value={filtros.empresaId}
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
                                value={filtros.sucursales}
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
                                        operario: String(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                {operarios?.map(option => (
                                    <MenuItem key={option.operarioId} value={option.operario}>
                                        {option.operario}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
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
                                <MenuItem key={1} value={'ACT'}>
                                    Activos
                                </MenuItem>
                                <MenuItem key={2} value={'INA'}>
                                    Inactivos
                                </MenuItem>
                                <MenuItem key={3} value={'CON'}>
                                    Consumidos
                                </MenuItem>
                                <MenuItem key={4} value={'ANU'}>
                                    Anulados
                                </MenuItem>
                                <MenuItem key={5} value={'VAL'}>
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

                            <YearSelector2 onYearChange={(e) => {
                                setYear(Number(e));
                                setFiltros(prev => ({ ...prev, year: Number(e) }));
                            }} />
                            <MonthSelector2 onMonthChange={(e) => {
                                setMes(Number(e));
                                setFiltros(prev => ({ ...prev, mes: Number(e) }));
                            }} />



                        </div>
                    </div>
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder='Buscar'
                            className='is-[250px]'
                        />
                        <Button variant='contained' onClick={handleFilterSubmit} disabled={loading}>
                            {loading ? <CircularProgress size={24} /> : 'Buscar'}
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

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        <CircularProgress disableShrink />
                                    </td>
                                </tr>
                            ) : !data || data.length === 0 ? ( // Validación para evitar que data sea undefined
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        <Typography variant='h6' color='textSecondary'>
                                            NO DATA FOUND
                                        </Typography>
                                    </td>
                                </tr>
                            ) : (
                                table
                                    .getRowModel()
                                    .rows.slice(0, table.getState().pagination.pageSize)
                                    .map(row => (
                                        <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                                            {row.getVisibleCells().map(cell => (
                                                <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                                            ))}
                                        </tr>
                                    ))
                            )}
                        </tbody>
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
