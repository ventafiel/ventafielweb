'use client'

// React Imports
import { useState, useEffect, useMemo, useCallback } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import InputAdornment from '@mui/material/InputAdornment'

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

import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'

import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { CircularProgress, Grid } from '@mui/material'

//import OptionMenu from '@/@core/components/option-menu'
//import { GetRecargasPagos } from '@/libs/CreditcLine/reportes'
// import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
// import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type ReporteRecargasType = {
    id: number
    tarjeta: string
    tarjetahabiente: string
    rnc: string
    proveedor: string
    fecha: string
    cantidad: string
}

const fuzzyFilter: FilterFn<any> = (row: any, columnId: string, value: any, addMeta: any) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({ itemRank })

    return itemRank.passed
}

const columnHelper = createColumnHelper<ReporteRecargasType>()

const RecargasPagos = () => {
    // Estados
    const [data, setData] = useState<ReporteRecargasType[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [globalFilter, setGlobalFilter] = useState('')
    
    // Filtros
    //const [cliente, setCliente] = useState('0')
    const [empresa, setEmpresa] = useState('0')
    const [tipo, setTipo] = useState('0')
    const [mes, setMes] = useState<string>((new Date().getMonth() + 1).toString())
    const [year, setYear] = useState<string>(new Date().getFullYear().toString())
    
    // Meses y años para los selectores
    const meses = [
        { value: '1', label: 'Enero' },
        { value: '2', label: 'Febrero' },
        { value: '3', label: 'Marzo' },
        { value: '4', label: 'Abril' },
        { value: '5', label: 'Mayo' },
        { value: '6', label: 'Junio' },
        { value: '7', label: 'Julio' },
        { value: '8', label: 'Agosto' },
        { value: '9', label: 'Septiembre' },
        { value: '10', label: 'Octubre' },
        { value: '11', label: 'Noviembre' },
        { value: '12', label: 'Diciembre' }
    ]
    
    const getYearsList = () => {
        const currentYear = new Date().getFullYear()
        const yearsList = []

        for (let i = 0; i < 10; i++) {
            yearsList.push((currentYear - i).toString())
        }

        return yearsList
    }
    
    // Paginación
    const [page, setPage] = useState(1)
    const [rows, setRows] = useState(10)
    const [total, setTotal] = useState(0)
    
    // Estadísticas
    const [totalTransacciones, setTotalTransacciones] = useState(0)
    const [totalMonto] = useState(0)

    const getData = useCallback(async () => {
        try {
            setIsLoading(true)
            
            // Datos de ejemplo - reemplazar con la llamada real a la API
            // Uso de filtros: mes, year, cliente, empresa, tipo
            //console.log('Filtros aplicados:', { mes, year, cliente, empresa, tipo })
            
            const datosEjemplo: ReporteRecargasType[] = [
                { id: 3428, tarjeta: '101027797', tarjetahabiente: 'Jordan Stevenson', rnc: '101027797', proveedor: 'Jordan Stevenson', fecha: '2/5/2025', cantidad: 'RD$200.00' },
                { id: 3429, tarjeta: '101027798', tarjetahabiente: 'Emma Thompson', rnc: '101027798', proveedor: 'Emma Thompson', fecha: '2/6/2025', cantidad: 'RD$150.00' },
                { id: 3430, tarjeta: '101027799', tarjetahabiente: 'Michael Johnson', rnc: '101027799', proveedor: 'Michael Johnson', fecha: '2/7/2025', cantidad: 'RD$250.00' },
                { id: 3431, tarjeta: '101027800', tarjetahabiente: 'Sophia Martinez', rnc: '101027800', proveedor: 'Sophia Martinez', fecha: '2/8/2025', cantidad: 'RD$300.00' },
                { id: 3432, tarjeta: '101027801', tarjetahabiente: 'David Lee', rnc: '101027801', proveedor: 'David Lee', fecha: '2/9/2025', cantidad: 'RD$180.00' },
                { id: 3433, tarjeta: '101027802', tarjetahabiente: 'Olivia Brown', rnc: '101027802', proveedor: 'Olivia Brown', fecha: '2/10/2025', cantidad: 'RD$220.00' },
                { id: 3434, tarjeta: '101027803', tarjetahabiente: 'Lucas Wilson', rnc: '101027803', proveedor: 'Lucas Wilson', fecha: '2/11/2025', cantidad: 'RD$190.00' },
                { id: 3435, tarjeta: '101027804', tarjetahabiente: 'Ava Moore', rnc: '101027804', proveedor: 'Ava Moore', fecha: '2/12/2025', cantidad: 'RD$230.00' },
                { id: 3436, tarjeta: '101027805', tarjetahabiente: 'Ethan Jackson', rnc: '101027805', proveedor: 'Ethan Jackson', fecha: '2/13/2025', cantidad: 'RD$160.00' },
                { id: 3437, tarjeta: '101027806', tarjetahabiente: 'Isabella Harris', rnc: '101027806', proveedor: 'Isabella Harris', fecha: '2/14/2025', cantidad: 'RD$270.00' }
            ]
            
            setData(datosEjemplo)
            setTotal(50) // Total de registros de ejemplo
            setTotalTransacciones(datosEjemplo.length)
            
            setIsLoading(false)
        } catch (error) {
            setData([])
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        getData()
    }, [rows, page, getData])

    useEffect(() => {
        getData()
    }, [getData])

    const columns = useMemo<ColumnDef<ReporteRecargasType, any>[]>(
        () => [
            columnHelper.accessor('id', {
                header: 'ID',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.id}
                    </Typography>
                )
            }),
            columnHelper.accessor('tarjeta', {
                header: 'TARJETA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.tarjeta}
                    </Typography>
                )
            }),
            columnHelper.accessor('tarjetahabiente', {
                header: 'TARJETAHABIENTE',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.tarjetahabiente}
                    </Typography>
                )
            }),
            columnHelper.accessor('rnc', {
                header: 'RNC',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.rnc}
                    </Typography>
                )
            }),
            columnHelper.accessor('proveedor', {
                header: 'PROVEEDOR',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.proveedor}
                    </Typography>
                )
            }),
            columnHelper.accessor('fecha', {
                header: 'FECHA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.fecha}
                    </Typography>
                )
            }),
            columnHelper.accessor('cantidad', {
                header: 'CANTIDAD',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.cantidad}
                    </Typography>
                )
            })
        ],
        []
    )

    const table = useReactTable({
        data: data,
        columns,
        filterFns: {
            fuzzy: fuzzyFilter
        },
        state: {
            globalFilter
        },
        initialState: {
            pagination: {
                pageSize: 10
            }
        },
        globalFilterFn: fuzzyFilter,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues()
    })

    return (
        <div>
            {/* Tarjetas de estadísticas */}
            <Grid container spacing={6} className='mb-6'>
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent className='flex items-center gap-4'>
                            <Box className='flex items-center justify-center' sx={{ 
                                width: 44, 
                                height: 44, 
                                borderRadius: 1, 
                                bgcolor: 'rgba(103, 58, 183, 0.12)',
                                color: 'primary.main'
                            }}>
                                <i className='tabler-arrows-left-right text-[28px]' />
                            </Box>
                            <Box>
                                <Typography variant='h4'>{totalTransacciones}</Typography>
                                <Typography variant='body2' color='text.secondary'>
                                    Transacciones
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent className='flex items-center gap-4'>
                            <Box className='flex items-center justify-center' sx={{ 
                                width: 44, 
                                height: 44, 
                                borderRadius: 1, 
                                bgcolor: 'rgba(76, 175, 80, 0.12)',
                                color: 'success.main'
                            }}>
                                <i className='tabler-report-money text-[28px]' />
                            </Box>
                            <Box>
                                <Typography variant='h4'>RD${totalMonto.toFixed(2)}</Typography>
                                <Typography variant='body2' color='text.secondary'>
                                    Total
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Card>
                {/* Sección de filtros */}
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Filtros
                    </Typography>
                    <Grid container spacing={3} alignItems='center'>
                        {/* <Grid item xs={12} sm={6} md={2.4}>
                            <CustomTextField
                                select
                                fullWidth
                                placeholder='Cliente'
                                value={cliente}
                                onChange={(e) => setCliente(e.target.value)}
                            >
                                <MenuItem value='0'>Cliente</MenuItem>
                                <MenuItem value='1'>Cliente 1</MenuItem>
                                <MenuItem value='2'>Cliente 2</MenuItem>
                            </CustomTextField>
                        </Grid> */}
                        <Grid item xs={12} sm={6} md={2.4}>
                            <CustomTextField
                                select
                                fullWidth
                                placeholder='Empresa'
                                value={empresa}
                                onChange={(e) => setEmpresa(e.target.value)}
                            >
                                <MenuItem value='0'>Empresa</MenuItem>
                                <MenuItem value='1'>Empresa 1</MenuItem>
                                <MenuItem value='2'>Empresa 2</MenuItem>
                            </CustomTextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={2.4}>
                            <CustomTextField
                                select
                                fullWidth
                                placeholder='Tipo'
                                value={tipo}
                                onChange={(e) => setTipo(e.target.value)}
                            >
                                <MenuItem value='0'>Tipo</MenuItem>
                                <MenuItem value='C'>Crédito</MenuItem>
                                <MenuItem value='P'>Prepago</MenuItem>
                            </CustomTextField>
                        </Grid>
                        <Grid item xs={false} sm={false} md={true} />
                        <Grid item xs={12} sm={6} md='auto'>
                            <CustomTextField
                                select
                                placeholder='Mes'
                                value={mes}
                                onChange={(e) => setMes(e.target.value)}
                                style={{ minWidth: '110px' }}
                                SelectProps={{
                                    renderValue: () => 'Mes',
                                    IconComponent: () => null
                                }}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position='end'>
                                            <i className='tabler-calendar' style={{ fontSize: '20px' }} />
                                        </InputAdornment>
                                    )
                                }}
                            >
                                {meses.map((mes) => (
                                    <MenuItem key={mes.value} value={mes.value}>
                                        {mes.label}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md='auto'>
                            <CustomTextField
                                select
                                placeholder='Año'
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                style={{ minWidth: '110px' }}
                                SelectProps={{
                                    renderValue: () => 'Año',
                                    IconComponent: () => null
                                }}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position='end'>
                                            <i className='tabler-calendar' style={{ fontSize: '20px' }} />
                                        </InputAdornment>
                                    )
                                }}
                            >
                                {getYearsList().map((año) => (
                                    <MenuItem key={año} value={año}>
                                        {año}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>
                    </Grid>
                </CardContent>

                <Divider />

                {/* Sección de controles */}
                <CardContent className='flex justify-between items-center gap-4'>
                    <div className='flex items-center gap-2'>
                        <Typography variant='body2'>Mostrar</Typography>
                        <CustomTextField
                            select
                            value={table.getState().pagination.pageSize}
                            onChange={(e) => {
                                table.setPageSize(Number(e.target.value))
                                setPage(1)
                                setRows(Number(e.target.value))
                            }}
                            className='is-[70px]'
                            size='small'
                        >
                            <MenuItem value='10'>10</MenuItem>
                            <MenuItem value='25'>25</MenuItem>
                            <MenuItem value='50'>50</MenuItem>
                        </CustomTextField>
                    </div>

                    <CustomTextField
                        value={globalFilter ?? ''}
                        onChange={e => setGlobalFilter(e.target.value)}
                        placeholder='Buscar'
                        className='min-is-[200px]'
                        size='small'
                    />
                </CardContent>

                {/* Tabla */}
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
                        {table.getFilteredRowModel().rows.length === 0 ? (
                            <tbody>
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        {isLoading ? <CircularProgress /> : 'No hay datos disponibles'}
                                    </td>
                                </tr>
                            </tbody>
                        ) : (
                            <tbody>
                                {table
                                    .getRowModel()
                                    .rows.slice(0, table.getState().pagination.pageSize)
                                    .map(row => (
                                        <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                                            {row.getVisibleCells().map(cell => (
                                                <td key={cell.id}>
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                            </tbody>
                        )}
                    </table>
                </div>

                {/* Paginación */}
                <TablePagination
                    component={() => (
                        <TablePaginationComponentv2
                            table={table}
                            total={total}
                            onChange={(e) => setPage(Number(e))}
                            selectedPage={page}
                        />
                    )}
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

export default RecargasPagos
