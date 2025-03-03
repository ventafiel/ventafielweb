'use client'

//TODO: aqui
import React, { useState, /*useEffect,*/ useMemo, useEffect } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import TablePagination from '@mui/material/TablePagination'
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

//import type { RankingInfo } from '@tanstack/match-sorter-utils'
import CustomTextField from '@core/components/mui/TextField'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import Buttonexport from '@/components/utils/Buttonexport'

// Import custom components

import CustomAvatar from '@/@core/components/mui/Avatar'

// Define report data type
type ConsumoData = {
  numero: string
  fecha: string
  rnc: string
  nombre: string
  referencia: string
  tarjetahabiente: string
  identificacion: string
  producto: string
  tarjeta: string
  cantidad: number
  monto: number
  impuesto: number
  total: number
  terminal: string
  operador: string
}

// Mock data for testing
const mockData: ConsumoData[] = [
  {
    numero: 'TK00001336',
    fecha: '3/22/2024 11:35 PM',
    rnc: '402211936-8',
    nombre: 'ANGEL A VALDEZ MENDEZ',
    referencia: 'TICKET DE CONSUMO',
    tarjetahabiente: '',
    identificacion: '',
    producto: 'GASOLINA PREMIUM',
    tarjeta: '10001004414824214',
    cantidad: 0.80,
    monto: 318.50,
    impuesto: 64.00,
    total: 382.50,
    terminal: 'Prueba User003',
    operador: ''
  },
  {
    numero: 'TK00001337',
    fecha: '3/22/2024 11:37 PM',
    rnc: '402211936-8',
    nombre: 'ANGEL A VALDEZ MENDEZ',
    referencia: 'TICKET DE CONSUMO',
    tarjetahabiente: '',
    identificacion: '',
    producto: 'GASOLINA PREMIUM',
    tarjeta: '10001014738946',
    cantidad: 0.80,
    monto: 916.00,
    impuesto: 84.00,
    total: 1000.00,
    terminal: 'Prueba User003',
    operador: ''
  },
  {
    numero: 'PT00002479',
    fecha: '3/5/2024 10:27:33 PM',
    rnc: '40117863-0',
    nombre: 'LELIO ROSARIO',
    referencia: '0071',
    tarjetahabiente: 'LELIO JOMES',
    identificacion: '20112473394',
    producto: 'GASOLINA PREMIUM',
    tarjeta: '10010310249263160',
    cantidad: 0.40,
    monto: 100.20,
    impuesto: 14.12,
    total: 114.32,
    terminal: 'Prueba User003',
    operador: ''
  },
  {
    numero: 'PT00002474',
    fecha: '2/14/2024 10:18:46 PM',
    rnc: '40117863-0',
    nombre: 'LELIO ROSARIO',
    referencia: '0071',
    tarjetahabiente: 'LELIO JOMES',
    identificacion: '20112473394',
    producto: 'GASOLINA PREMIUM',
    tarjeta: '10010310249263160',
    cantidad: 0.04,
    monto: 10.20,
    impuesto: 1.62,
    total: 11.82,
    terminal: 'Prueba User003',
    operador: ''
  }
]

// Fuzzy filter function for table search
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

const columnHelper = createColumnHelper<ConsumoData>()

const Reportesdeconsumo = () => {
  // States

  const [data, setData] = useState<ConsumoData[]>(mockData)
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [date, setDate] = useState<Date | null>(null)

  const [params, setParams] = useState({
    empresaId: 0,
    grupoCliente: '',
    cxcFilter: '',
    estado: '',
    tipoCliente: '',
    fechaCorte: '',
    rows: 10,
    page: 1,
    total: mockData.length.toString()
  })

  //TODO: aqui

  useEffect(() => {
    setData([]);
  }, [])


  // Card data for the top section
  //TODO: aqui
  /*const cardsData = [
    {
      title: 'Total',
      value: '36.5%',
      porcentaje: '',
      porcentajeSubtitle: '',
      avatarIcon: 'tabler-shopping-cart'
    },
    {
      title: 'Balance',
      value: '$42.5k',
      porcentaje: '+18.2%',
      porcentajeSubtitle: '',
      avatarIcon: 'tabler-money'
    }
  ]

  // Chart series data
  const chartData = [
    {
      data: [25, 35, 20, 45, 30, 55, 35]
    }
  ]*/

  // Table columns definition
  const columns = useMemo<ColumnDef<ConsumoData, any>[]>(
    () => [
      columnHelper.accessor('numero', {
        header: 'NÚMERO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.numero}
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
      columnHelper.accessor('rnc', {
        header: 'RNC',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.rnc}
          </Typography>
        )
      }),
      columnHelper.accessor('nombre', {
        header: 'NOMBRE',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.nombre}
          </Typography>
        )
      }),
      columnHelper.accessor('referencia', {
        header: 'REFERENCIA',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.referencia}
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
      columnHelper.accessor('identificacion', {
        header: 'IDENTIFICACIÓN',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.identificacion}
          </Typography>
        )
      }),
      columnHelper.accessor('producto', {
        header: 'PRODUCTO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.producto}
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
      columnHelper.accessor('cantidad', {
        header: 'CANTIDAD',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.cantidad.toFixed(2)}
          </Typography>
        )
      }),
      columnHelper.accessor('monto', {
        header: 'MONTO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            ${row.original.monto.toFixed(2)}
          </Typography>
        )
      }),
      columnHelper.accessor('impuesto', {
        header: 'IMPUESTO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            ${row.original.impuesto.toFixed(2)}
          </Typography>
        )
      }),
      columnHelper.accessor('total', {
        header: 'TOTAL',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            ${row.original.total.toFixed(2)}
          </Typography>
        )
      }),
      columnHelper.accessor('terminal', {
        header: 'TERMINAL',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.terminal}
          </Typography>
        )
      }),
      columnHelper.accessor('operador', {
        header: 'OPERADOR',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.operador}
          </Typography>
        )
      })
    ],
    []
  )

  // Table instance
  const table = useReactTable({
    data,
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

  // Handle parameter changes
  const handleInputChange = (field: keyof typeof params, value: string | number | boolean | Date) => {
    setParams(prevData => ({
      ...prevData,
      [field]: value
    }))

    if (field === 'fechaCorte') {
      if (value === '' || value === null) {
        setParams(prev => ({ ...prev, fechaCorte: '' }))
        setDate(null)
      } else {
        setParams(prev => ({ ...prev, fechaCorte: String(value) }))
        setDate(value instanceof Date ? value : null)
      }
    }
  }

  return (
    <div>
      {/* Cards Section */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {/* Total Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <CustomAvatar skin='light' color='error' variant='rounded' size={42}>
                    <i className='tabler-shopping-cart text-[26px]' />
                  </CustomAvatar>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant='h5'>36.5%</Typography>
                  <Typography variant='body2' color='text.secondary'>Total</Typography>
                </Grid>
              </Grid>
            </CardContent>
            <div style={{ height: '80px' }}>
              {/* Red Line Chart */}
              <svg width="100%" height="100%" viewBox="0 0 300 80" preserveAspectRatio="none">
                <path d="M0,40 C30,10 60,60 90,40 C120,20 150,70 180,30 C210,50 240,20 270,40 C285,50 300,30 300,30"
                  fill="none" stroke="#f44336" strokeWidth="2" />
              </svg>
            </div>
          </Card>
        </Grid>

        {/* Balance Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant='body2' color='text.secondary'>Balance</Typography>
              <Typography variant='h5' color='text.primary'>$42.5k</Typography>
              <Typography variant='body2' sx={{ color: 'success.main' }}>+18.2%</Typography>

              <Grid container spacing={1} sx={{ mt: 2 }}>
                <Grid item xs={6}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <i className='tabler-shopping-cart' style={{ marginRight: '8px', color: '#2196f3' }}></i>
                    <div>
                      <Typography variant='body2' color='text.primary'>Prepago</Typography>
                      <Typography variant='body2'>62.2%</Typography>
                      <Typography variant='caption' color='text.secondary'>8,440</Typography>
                    </div>
                  </div>
                </Grid>
                <Grid item xs={6}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <i className='tabler-credit-card' style={{ marginRight: '8px', color: '#ff9800' }}></i>
                    <div>
                      <Typography variant='body2' color='text.primary'>Credito</Typography>
                      <Typography variant='body2'>25.5%</Typography>
                      <Typography variant='caption' color='text.secondary'>12,749</Typography>
                    </div>
                  </div>
                </Grid>
              </Grid>

              {/* Progress Bar */}
              <div style={{
                height: '6px',
                background: '#e0e0e0',
                borderRadius: '3px',
                marginTop: '16px'
              }}>
                <div style={{
                  width: '62.2%',
                  height: '100%',
                  background: 'linear-gradient(90deg, #00bcd4 0%, #2196f3 100%)',
                  borderRadius: '3px'
                }}></div>
              </div>
            </CardContent>
          </Card>
        </Grid>

        {/* Products Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <CustomAvatar skin='light' color='success' variant='rounded' size={42}>
                    <i className='tabler-chart-pie text-[26px]' />
                  </CustomAvatar>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant='h5'>97.5k</Typography>
                  <Typography variant='body2' color='text.secondary'>Productos</Typography>
                </Grid>
              </Grid>
            </CardContent>
            <div style={{ height: '80px' }}>
              {/* Green Line Chart */}
              <svg width="100%" height="100%" viewBox="0 0 300 80" preserveAspectRatio="none">
                <path d="M0,60 C30,50 60,40 90,45 C120,50 150,30 180,20 C210,10 240,30 270,15 C285,10 300,20 300,20"
                  fill="none" stroke="#4caf50" strokeWidth="2" />
              </svg>
            </div>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant='h4' component='h2' sx={{ mb: 4 }}>
            Reporte de Consumo
          </Typography>

          {/* Filter Section */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='Empresa'
                value={params.empresaId}
                onChange={e => handleInputChange('empresaId', Number(e.target.value))}
              >
                <MenuItem value={0}>Todas las Empresas</MenuItem>
                <MenuItem value={1}>Empresa A</MenuItem>
                <MenuItem value={2}>Empresa B</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='Grupo de Clientes'
                value={params.grupoCliente}
                onChange={e => handleInputChange('grupoCliente', e.target.value)}
              >
                <MenuItem value=''>Todos los Grupos</MenuItem>
                <MenuItem value='A'>Grupo A</MenuItem>
                <MenuItem value='B'>Grupo B</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='Filtro cuenta por cobrar'
                value={params.cxcFilter}
                onChange={e => handleInputChange('cxcFilter', e.target.value)}
              >
                <MenuItem value=''>Todas</MenuItem>
                <MenuItem value='1'>{`CXC > 0`}</MenuItem>
                <MenuItem value='0'>CXC = 0</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='Status'
                value={params.estado}
                onChange={e => handleInputChange('estado', e.target.value)}
              >
                <MenuItem value=''>Todos</MenuItem>
                <MenuItem value='ACT'>Activo</MenuItem>
                <MenuItem value='INA'>Inactivo</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='Tipo de Cliente'
                value={params.tipoCliente}
                onChange={e => handleInputChange('tipoCliente', e.target.value)}
              >
                <MenuItem value=''>Todos</MenuItem>
                <MenuItem value='ticket'>Consumo Ticket</MenuItem>
                <MenuItem value='tarjeta'>Consumo Tarjeta</MenuItem>
                <MenuItem value='ambos'>Consumo Ticket / Tarjeta</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <AppReactDatepicker
                selected={date}
                boxProps={{ className: 'is-full' }}
                id='fecha-corte'
                onChange={(date: Date | null) => handleInputChange('fechaCorte', date ? date.toISOString() : '')}
                customInput={<CustomTextField fullWidth label='Fecha de corte cuenta por cobrar' />}
              />
            </Grid>
          </Grid>

          {/* Table Controls */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => {
                  table.setPageSize(Number(e.target.value));
                  setParams(prev => ({ ...prev, rows: Number(e.target.value), page: 1 }));
                }}
                className='is-[70px]'
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                placeholder='Buscar'
                value={globalFilter ?? ''}
                onChange={e => setGlobalFilter(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant='contained'
                fullWidth
                startIcon={<i className='tabler-search'></i>}
              >
                Buscar
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Buttonexport data={data} />
            </Grid>
          </Grid>

          {/* Table */}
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
                      No hay datos disponibles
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
                      );
                    })}
                </tbody>
              )}
            </table>
          </div>

          {/* Pagination */}
          <TablePagination
            component={() => (
              <TablePaginationComponentv2
                table={table}
                total={Number(params.total)}
                onChange={(e) => setParams(prev => ({ ...prev, page: e }))}
                selectedPage={params.page}
              />
            )}
            count={Number(params.total)}
            rowsPerPage={table.getState().pagination.pageSize}
            page={table.getState().pagination.pageIndex}
            onPageChange={(_, page) => {
              table.setPageIndex(page);
              setParams(prev => ({ ...prev, page: page + 1 }));
            }}
            onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default Reportesdeconsumo
