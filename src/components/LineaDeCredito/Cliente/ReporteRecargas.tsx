'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import InputAdornment from '@mui/material/InputAdornment'
import { CircularProgress, Grid } from '@mui/material'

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

import {
  GetReporteRecargas,
  GetFiltroEmpresaReporteRecargas,
  GetFiltroClienteReporteRecargas
} from '@/libs/CreditcLine/reportes'

//import { usuario } from '@/app/AppSubMenus/usuario'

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

type EmpresaFiltroType = {
  empresaid?: number | string
  nombre: string
}

type ClienteFiltroType = {
  clienteid?: number | string
  nombre: string
}

const fuzzyFilter: FilterFn<any> = (row: any, columnId: string, value: any, addMeta: any) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  
  addMeta({ itemRank })
  
  return itemRank.passed
}

const columnHelper = createColumnHelper<ReporteRecargasType>()

const pick = (obj: any, keys: string[], fallback: any = '') => {
  for (const k of keys) {
    const v = obj?.[k]
    
    if (v !== undefined && v !== null && v !== '') return v
  }
  
  return fallback
}

const normalizeResponse = (resp: any): { items: any[]; total: number } => {
  if (Array.isArray(resp)) return { items: resp, total: resp.length }

  const items = pick(resp, ['items', 'Items', 'data', 'Data', 'reporte', 'Reporte', 'result', 'Result'], [])
  const total = pick(resp, ['total', 'Total', 'count', 'Count', 'totalRecords', 'TotalRecords'], 0)

  const safeItems = Array.isArray(items) ? items : []
  const safeTotal = Number(total)

  return { items: safeItems, total: Number.isFinite(safeTotal) && safeTotal > 0 ? safeTotal : safeItems.length }
}

const safeParse = (s: string | null) => {
  try {
    return s ? JSON.parse(s) : {}
  } catch {
    return {}
  }
}

// const parseError = async (r: Response) => {
//   const text = await r.text()
  
//   try {
//     return JSON.parse(text)
//   } catch {
//     return text
//   }
// }

const RecargasPagos = () => {
  const [data, setData] = useState<ReporteRecargasType[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [globalFilter, setGlobalFilter] = useState('')

  // Values seguro
  const valor = safeParse(localStorage.getItem('Values'))

  // IDs seguros (por si vienen con distinta capitalización)
  const clienteidFromStorage =
    valor?.clienteId ?? valor?.clienteid ?? valor?.ClienteId ?? valor?.ClienteID ?? 0

  const usuarioidFromStorage =
    valor?.usuarioId ?? valor?.usuarioid ?? valor?.UsuarioId ?? valor?.UsuarioID ?? 0

  // filtros
  const [empresa, setEmpresa] = useState('0')
  const [cliente, setCliente] = useState('0')
  const [tipo, setTipo] = useState('0') // 0 todos
  const [mes, setMes] = useState<string>((new Date().getMonth() + 1).toString())
  const [year, setYear] = useState<string>(new Date().getFullYear().toString())
  const [mesSeleccionado, setMesSeleccionado] = useState(false)
  const [yearSeleccionado, setYearSeleccionado] = useState(false)

  // paginación (backend 1-based)
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(10)
  const [total, setTotal] = useState(0)

  // stats
  const [totalTransacciones, setTotalTransacciones] = useState(0)
  const [totalMonto, setTotalMonto] = useState(0)

  // combos
  const [empresas, setEmpresas] = useState<EmpresaFiltroType[]>([])
  const [clientes, setClientes] = useState<ClienteFiltroType[]>([])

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
    const yearsList: string[] = []
    
    for (let i = 0; i < 10; i++) yearsList.push((currentYear - i).toString())
    
        return yearsList
  }

  // --- Cargar Empresas (FiltroEmpresa) ---
  useEffect(() => {
    const cargarEmpresas = async () => {
      try {
        const clienteid = Number(clienteidFromStorage)
        const usuarioid = Number(usuarioidFromStorage)

        if (!clienteid || !usuarioid) {
          console.warn('No hay clienteid/usuarioid en localStorage Values:', valor)
          setEmpresas([])
          
          return
        }

        const res = await GetFiltroEmpresaReporteRecargas({ clienteid, usuarioid })

        const lista = Array.isArray(res) ? res : []
        
        setEmpresas(lista)

        // default empresa = primera (si existe)
        if (lista.length > 0) {
          setEmpresa(lista[0].empresaid?.toString() ?? '0')
        } else {
          setEmpresa('0')
        }
      } catch (error) {
        console.error('Error al cargar empresas:', error)
        setEmpresas([])
        setEmpresa('0')
      }
    }

    cargarEmpresas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clienteidFromStorage, usuarioidFromStorage])

  // --- Cargar Clientes (FiltroCliente) ---
  useEffect(() => {
    const cargarClientes = async () => {
      try {
        const clienteid = Number(clienteidFromStorage)
        const usuarioid = Number(usuarioidFromStorage)

        if (!clienteid || !usuarioid) {
          setClientes([])
          
          return
        }

        const res = await GetFiltroClienteReporteRecargas({  usuarioid })

        const lista = Array.isArray(res) ? res : []
        
        setClientes(lista)

        // opcional: seleccionar el primero
        if (lista.length > 0) {
          setCliente(lista[0].clienteid?.toString() ?? '0')
        } else {
          setCliente('0')
        }
      } catch (error) {
        console.error('Error al cargar clientes:', error)
        setClientes([])
        setCliente('0')
      }
    }

    cargarClientes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clienteidFromStorage, usuarioidFromStorage])

  // --- Traer data del reporte ---
  const getData = useCallback(async () => {
    try {
      setIsLoading(true)

      const resp = await GetReporteRecargas({
          rows,
          page,
          month: mes,
          year,
          tipo,
          clienteid: cliente !== '0' ? cliente : clienteidFromStorage,
          usuarioid: usuarioidFromStorage,
          empresaid: empresa !== '0' ? empresa : null
})

      const { items } = normalizeResponse(resp)

      // si tu backend te manda total en la primera fila:
      setTotal(Number((resp as any)?.[0]?.total || items.length))

      const mapped: ReporteRecargasType[] = items.map((x: any) => {
        const monto = Number(pick(x, ['monto', 'Monto', 'amount', 'Amount'], 0))
        const fechaRaw = String(pick(x, ['fecha', 'Fecha', 'date', 'Date'], ''))
        
        const fechaFormateada = fechaRaw
          ? new Date(fechaRaw).toLocaleDateString('es-DO', { year: 'numeric', month: '2-digit', day: '2-digit' })
          : ''

        const tarjetahabienteRaw = String(
          pick(x, ['usuario', 'Usuario', 'nombre', 'Nombre', 'tarjetahabiente', 'Tarjetahabiente', 'name', 'Name'], '')
        ).trim()
        
        const tarjetahabiente = tarjetahabienteRaw.split('(')[0].trim()

        return {
          id: Number(pick(x, ['ID', 'id', 'recargaid', 'RecargaId'], 0)),
          tarjeta: String(pick(x, ['tarjetaId', 'TarjetaId', 'tarjetaid', 'idTarjeta', 'IdTarjeta'], '-')).trim(),
          tarjetahabiente,
          rnc: String(pick(x, ['rnc', 'RNC', 'documento', 'Documento'], '-')),
          proveedor: String(pick(x, ['proveedor', 'Proveedor', 'supplier', 'Supplier'], '')),
          fecha: fechaFormateada,
          cantidad: `RD$${(Number.isFinite(monto) ? monto : 0).toLocaleString('es-DO', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`
        }
      })

      setData(mapped)
      setTotalTransacciones(mapped.length)

      const sumMonto = items.reduce((acc: number, x: any) => acc + Number(pick(x, ['monto', 'Monto', 'amount', 'Amount'], 0)), 0)
      
      setTotalMonto(Number.isFinite(sumMonto) ? sumMonto : 0)
    } catch (error) {
      console.error('[ReporteRecargas] error:', error)
      setData([])
      setTotal(0)
      setTotalTransacciones(0)
      setTotalMonto(0)
    } finally {
      setIsLoading(false)
    }
  }, [rows, page, mes, year, tipo, empresa, cliente, clienteidFromStorage])

  useEffect(() => {
    getData()
  }, [getData])

  const columns = useMemo<ColumnDef<ReporteRecargasType, any>[]>(
    () => [
      columnHelper.accessor('id', { header: 'ID', cell: ({ row }) => <Typography className='font-medium'>{row.original.id}</Typography> }),
      columnHelper.accessor('tarjeta', { header: 'TARJETA', cell: ({ row }) => <Typography className='font-medium'>{row.original.tarjeta}</Typography> }),
      columnHelper.accessor('tarjetahabiente', { header: 'TARJETAHABIENTE', cell: ({ row }) => <Typography className='font-medium'>{row.original.tarjetahabiente}</Typography> }),
      columnHelper.accessor('rnc', { header: 'RNC', cell: ({ row }) => <Typography className='font-medium'>{row.original.rnc}</Typography> }),
      columnHelper.accessor('proveedor', { header: 'PROVEEDOR', cell: ({ row }) => <Typography className='font-medium'>{row.original.proveedor}</Typography> }),
      columnHelper.accessor('fecha', { header: 'FECHA', cell: ({ row }) => <Typography className='font-medium'>{row.original.fecha}</Typography> }),
      columnHelper.accessor('cantidad', { header: 'CANTIDAD', cell: ({ row }) => <Typography className='font-medium'>{row.original.cantidad}</Typography> })
    ],
    []
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { globalFilter },
    initialState: { pagination: { pageSize: 10 } },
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
      <Grid container spacing={6} className='mb-6'>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent className='flex items-center gap-4'>
              <Box
                className='flex items-center justify-center'
                sx={{ width: 44, height: 44, borderRadius: 1, bgcolor: 'rgba(103, 58, 183, 0.12)', color: 'primary.main' }}
              >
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
              <Box
                className='flex items-center justify-center'
                sx={{ width: 44, height: 44, borderRadius: 1, bgcolor: 'rgba(76, 175, 80, 0.12)', color: 'success.main' }}
              >
                <i className='tabler-report-money text-[28px]' />
              </Box>
              <Box>
                <Typography variant='h4'>
                  RD${totalMonto.toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  Total
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant='h2' component='h2'>
            Filtros
          </Typography>

          <Grid container spacing={3} alignItems='center'>
            {/* Empresa */}
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                placeholder='Empresa'
                value={empresa}
                onChange={e => {
                  setEmpresa(e.target.value)
                  setPage(1)
                }}
                fullWidth
                
                // label='Empresa'
              >
                {empresas.length === 0 && <MenuItem value='0'>Todas</MenuItem>}
                {empresas.map(option => (
                  <MenuItem key={option.empresaid?.toString()} value={option.empresaid?.toString() ?? '0'}>
                    {option.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            {/* Cliente */}
            <Grid item xs={12} sm={6} md={2.4}>
              <CustomTextField
                select
                fullWidth
                placeholder='Cliente'
                value={cliente}
                onChange={e => {
                  setCliente(e.target.value)
                  setPage(1)
                }}
              >
                <MenuItem value='0'>Cliente</MenuItem>
                {clientes.map(c => (
                  <MenuItem key={c.clienteid?.toString()} value={c.clienteid?.toString() ?? '0'}>
                    {c.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            {/* Tipo */}
            <Grid item xs={12} sm={6} md={2.4}>
              <CustomTextField
                select
                fullWidth
                placeholder='Todos'
                value={tipo}
                onChange={e => {
                  setTipo(e.target.value)
                  setPage(1)
                }}
              >
                <MenuItem value='0'>Todos</MenuItem>
                <MenuItem value='C'>Recarga</MenuItem>
                <MenuItem value='P'>Disminucion</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={false} sm={false} md={true} />

            {/* Mes */}
            <Grid item xs={12} sm={6} md='auto'>
              <CustomTextField
                select
                placeholder='Mes'
                value={mes}
                onChange={e => {
                  setMes(e.target.value)
                  setMesSeleccionado(true)
                  setPage(1)
                }}
                style={{ minWidth: '110px' }}
                SelectProps={{
                  renderValue: value => (mesSeleccionado ? meses.find(m => m.value === value)?.label || 'Mes' : 'Mes'),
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
                {meses.map(m => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            {/* Año */}
            <Grid item xs={12} sm={6} md='auto'>
              <CustomTextField
                select
                placeholder='Año'
                value={year}
                onChange={e => {
                  setYear(e.target.value)
                  setYearSeleccionado(true)
                  setPage(1)
                }}
                style={{ minWidth: '110px' }}
                SelectProps={{
                  renderValue: value => (yearSeleccionado ? String(value) : 'Año'),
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
                {getYearsList().map(año => (
                  <MenuItem key={año} value={año}>
                    {año}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>
        </CardContent>

        <Divider />

        <CardContent className='flex justify-between items-center gap-4'>
          <div className='flex items-center gap-2'>
            <Typography variant='body2'>Mostrar</Typography>
            <CustomTextField
              select
              value={rows}
              onChange={e => {
                const newSize = Number(e.target.value)
                
                setRows(newSize)
                setPage(1)
                table.setPageSize(newSize)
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
                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            )}
          </table>
        </div>

        <TablePagination
          component={() => (
            <TablePaginationComponentv2
              table={table}
              total={total}
              onChange={e => setPage(Number(e))}
              selectedPage={page}
            />
          )}
          count={total}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, pageIndex) => {
            table.setPageIndex(pageIndex)
            setPage(pageIndex + 1)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </div>
  )
}

export default RecargasPagos