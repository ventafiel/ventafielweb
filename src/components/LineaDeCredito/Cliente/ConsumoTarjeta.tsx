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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
// import TablePaginationComponent from '@components/TablePaginationComponent'

import CustomTextField from '@core/components/mui/TextField'

import type { Consumos } from '@/types/apps/LineaDeCredito/TarjetaHabienteType'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { CircularProgress, Grid } from '@mui/material'

// import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'


// import { useAtom } from 'jotai'

import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { ReporteConsumosTarjeta, ReporteConsumosTarjetasCards } from '@/libs/CreditcLine/Clientes'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import SalesOverviewv2 from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import LineAreaYearlySalesChart from '@/components/CRM/Dashboard/LineAreaYearlySalesChart'
import { misTarjetasNavigation } from './Tarjetas/atom'
import { useAtom } from 'jotai'


declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = Consumos & {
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
    const clienteId = valor.clienteId
    const [data, setData] = useState<Consumos[]>([])
    const [fecha_desde, setfecha_desde] = useState<Date>(new Date());
    const [fecha_hasta, setFecha_hasta] = useState<Date>(new Date());
    const [rows, setRows] = useState(10)
    const [page, setPage] = useState(1)
    const [total, setTotal] = useState(0)
    const [globalFilter, setGlobalFilter] = useState('')
    const [tarjetaNav] = useAtom(misTarjetasNavigation)

    const [filtros, setFiltros] = useState({
        rnc_sucursal: '0',
        clienteid: clienteId,
        rnc_empresa: valor.rnc,
        fecha_desde: new Date().toISOString().split('T')[0],
        fecha_hasta: new Date().toISOString().split('T')[0],
        tarjetaid: tarjetaNav.tarjetaid,
        offSet: page,
        pageSize: rows
    });


    const paramsCard = {
        clienteid: clienteId,
        empresaid: valor.empresaId,
        tarjetaid: tarjetaNav.tarjetaid,
    }

    const [totalCards, setTotalCards] = useState<TotalCardsResponse>({
        consumosLastWeek: 0,
        creditoCard: 0,
        prepagoCard: 0,
        total: 0,

    })

    useEffect(() => { }, [])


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

            columnHelper.accessor('ncf', {
                header: 'Numero',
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
            columnHelper.accessor('terminal_nombre', {
                header: 'Terminal',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.terminal_nombre}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('fecha', {
                header: 'Fecha',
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
            columnHelper.accessor('rnc_cliente', {
                header: 'RNC',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rnc_cliente}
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
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('nombre_cliente', {
                header: 'Nombre',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.nombre_cliente}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('referencia', {
                header: 'Referencia',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.referencia}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('nombre_tarjeta', {
                header: 'Tarjeta Habiente',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.nombre_tarjeta}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('Identificacion', {
                header: 'Identificación',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.Identificacion}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('producto', {
                header: 'Producto Consumo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.producto}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tarjetaid', {
                header: 'Tarjeta',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tarjetaid}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('cantidad', {
                header: 'Cantidad Consumo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.cantidad}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('monto', {
                header: 'Monto',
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
            columnHelper.accessor('itbis', {
                header: 'Impuesto',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.itbis}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('total', {
                header: 'Total',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.total}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('operario', {
                header: 'Operario',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.operario}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('grupo', {
                header: 'Grupo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.grupo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('Kilometraje', {
                header: 'Kilometraje',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.Kilometraje}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('rendimiento', {
                header: 'Rendimiento',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rendimiento}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('status', {
                header: 'Estado',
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
        ],
        []
    )

    const table = useReactTable({
        data: data as Consumos[],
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



    interface TotalCardsResponse {
        consumosLastWeek: number
        creditoCard: number
        prepagoCard: number
        total: number
    }


    const fetchData = async () => {
        try {

            const nuevosFiltros = {
                ...filtros,
                fecha_desde: fecha_desde.toISOString().split('T')[0],
                fecha_hasta: fecha_hasta.toISOString().split('T')[0],
                offSet: page,
                pageSize: rows
            };

            setFiltros(nuevosFiltros);


            const response = await ReporteConsumosTarjeta(nuevosFiltros);

            if (!response || !response.consumos) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response.consumos as Consumos[]);
            setTotal(Number(response.numberOfPages));
        } catch (err) {
            console.error("Error fetching data:", err);
            setData([]);
            setTotal(0);
        }
    };

    const fetchdatacard = async () => {

        try {
            const response = await ReporteConsumosTarjetasCards(paramsCard);

            setTotalCards({
                consumosLastWeek: response.consumosLastWeek?.[0]?.consumosLastWeek ?? 0,
                creditoCard: response.creditoCard?.[0]?.creditoCard ?? 0,
                prepagoCard: response.prepagoCard?.[0]?.prepagoCard ?? 0,
                total: response.total ?? 0,
            });
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    }


    // const getConsumosFiltros = async () => {
    //     try {
    //         const res = await GetConsumosReportes({ rnc: valor.rnc, empresaid: valor.empresaId, clienteid: valor.clienteId });

    //         setSucursales(res.sucursales || [])
    //         setOperarios(res.operarios || [])
    //         setGrupos(res.grupos || [])
    //         setTerminales(res.terminales || [])
    //         setTarjetasHabientes(res.tarjetasHabiente || [])
    //         setEmpresas(res.empresas || [])
    //         setSubgrupos(res.subgrupos || [])


    //     } catch (error) {
    //         console.error(error)
    //     }
    // }

    // const getFiltrosByCliente = async () => {
    //     try {
    //         const res = await GetConsumosReportes({ rnc: valor.rnc, empresaid: valor.empresaId, clienteid: valor.clienteId });

    //         const tarjetas = res.tarjetasHabiente as TarjetaHabiente[] || []
    //         const sGrupos = res.subGrupos as SubGrupo[] || []

    //         setTarjetasHabientes(tarjetas)
    //         setSubgrupos(sGrupos)

    //         // Crear un nuevo objeto para actualizar filtros
    //         setFiltros(prevFiltros => ({

    //             ...prevFiltros,

    //             // tarjetahabienteid: tarjetas.length > 0 ? tarjetas[0].tarjetahabienteid || 0 : 0,
    //             // subgrupoid: sGrupos.length > 0 ? sGrupos[0].subgrupoid || 0 : 0,
    //             grupoid: grupos.length > 0 ? grupos[0].idGrupo || 0 : 0

    //         }));

    //     } catch (error) {
    //         console.error(error)
    //     }
    // }

    useEffect(() => {
        fetchData();
    }, [rows, page]);

    useEffect(() => {
        fetchdatacard();
    }, [])

    return (
        <div>
            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={4} lg={2}>
                    <CardStatsVertical
                        title='Transacciones'
                        subtitle='Última semana'
                        stats={totalCards.consumosLastWeek.toString()}
                        avatarColor='error'
                        avatarIcon='tabler-credit-card'
                        avatarSkin='light'
                        avatarSize={44}
                        avatarIconSize={28}
                        chipText={'0%'}
                        chipColor='error'
                        chipVariant='tonal'
                    />
                </Grid>
                {/* <Card className="w-full sm:w-1/3 p-4 shadow-sm"> */}

                <Grid item xs={12} sm={6} md={4} lg={6}>
                    <SalesOverviewv2
                        Total={totalCards.total.toString()}
                        title={'Total de consumo'}
                        title1v={'Disponible Prepago'}
                        title2v={'Disponible Credito'}
                        SubStotal={totalCards.creditoCard.toString()}
                        SubVtotal={totalCards.prepagoCard.toString()}
                        porcertaje=''
                        SubSporcertaje={'0%'}
                        SubVporcertaje={'0%'}
                        valor={0}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={4}>
                    <LineAreaYearlySalesChart
                        title='Transacciones'
                        subheader='Totales'
                        value={totalCards.consumosLastWeek.toString()}
                        percentage={'0%'}
                        series={[{ data: [...Array(12)].map(() => 0) }]}
                    />
                </Grid>
                {/* </Card> */}
                <Grid xs={12} sm={6} md={4} lg={4}>


                </Grid>
            </Grid>

            <Card className='mt-5'>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Consumo de Tarjetas
                    </Typography>
                </CardContent>

                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                    {/* <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={4}>
                            <CustomTextField
                                select
                                value={filtros.rnc_empresa}
                                fullWidth
                                label='Empresa'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        rnc_empresa: Number(e.target.value)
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
                                value={filtros.rnc_sucursal}
                                fullWidth
                                label='Sucursal'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        rnc_sucursal: e.target.value
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={'0'}>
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
                        </Grid> */}

                    <Grid item xs={12} sm={6} md={3}>
                        <AppReactDatepicker
                            placeholderText='Ingrese la fecha de Inicio'
                            selected={fecha_desde}
                            boxProps={{ className: 'is-full' }}
                            id='payment-date'
                            onChange={(e) => setfecha_desde(e as Date)}
                            customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <AppReactDatepicker
                            placeholderText='Ingrese la fecha de Termino'
                            selected={fecha_hasta}
                            boxProps={{ className: 'is-full' }}
                            id='payment-date'
                            onChange={(e) => setFecha_hasta(e as Date)}
                            customInput={<CustomTextField fullWidth label='Fecha de Termino' />}
                        />
                    </Grid>

                    {/* <Grid item xs={12} sm={6} md={3}>
                        <CustomTextField
                            value={filtros.busqueda}
                            placeholder='Ingrese su busqueda'
                            fullWidth
                            label='Busqueda'
                            onChange={(e) => setFiltros((prevValue) => ({
                                ...prevValue,
                                busqueda: e.target.value
                            }))}
                        />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.estado}
                                fullWidth
                                label='Estatus'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        estado: Number(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={'0'}>
                                    Todos
                                </MenuItem>
                                <MenuItem key={2} value={1}>
                                    Emitidos
                                </MenuItem>
                                <MenuItem key={3} value={2}>
                                    Anulados
                                </MenuItem>

                            </CustomTextField>
                        </Grid>


                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.grupoid}
                                fullWidth
                                label='Grupo'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        grupoid: Number(e.target.value)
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
                                value={filtros.subgrupoid}
                                fullWidth
                                label='SubGrupo'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        subgrupoid: Number(e.target.value)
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
                                value={filtros.tarjetahabienteid}
                                fullWidth
                                label='Tarjeta Habiente'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        tarjetahabienteid: Number(e.target.value)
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
                                value={filtros.tipoconsumo}
                                fullWidth
                                label='Tipo de consumo'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        tipoconsumo: e.target.value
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
                                value={filtros.formaConsumir}
                                fullWidth
                                label='Forma de consumir'
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        formaConsumir: String(e.target.value)
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={0}>
                                    Todos
                                </MenuItem>
                                <MenuItem key={1} value={6}>
                                    Tarjeta
                                </MenuItem>
                                <MenuItem key={2} value={7}>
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
                                        terminal: String(e.target.value)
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
                        </Grid> */}

                    {/* </Grid> */}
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
                            onClick={fetchData}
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
    )
}

export default TableSupport
