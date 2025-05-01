'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import type { TextFieldProps } from '@mui/material/TextField'
import { CircularProgress, Grid } from '@mui/material'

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

// Component Imports
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import type { TarjetaType } from '@/types/apps/LineaDeCredito/TarjetaType'
import tableStyles from '@core/styles/table.module.css'
import HorizontalWithSubtitle from './Cards/HorizontalWithSubtitle'
import { paramsNavigationLc } from './atoms'
import { useAtom } from 'jotai'
import OptionMenu from '@/@core/components/option-menu'

// API Imports
import { GetInfoTarjetasParaCards, getTarjetasPorClienteID, PutCancelarTarjeta, PutActualizarPinTarjeta } from "@/libs/CreditcLine/CreditLineCards"

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
    statusFilter: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = TarjetaType & {
  action?: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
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
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value, debounce, onChange])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const valor = JSON.parse(localStorage.getItem('Values')!) // sacar usuarioId valor.usuarioId y valor.correo

console.log(valor.usuarioid, valor.correo)

// Status mapping for display and colors
const statusMap: { [key: string]: { label: string; color: 'success' | 'error' | 'secondary' } } = {
  ACT: { label: 'Activa', color: 'success' },
  INA: { label: 'Inactiva', color: 'secondary' },
  CAN: { label: 'Cancelada', color: 'error' }
}

// Safe render function to ensure valid Typography children
const safeRender = (value: any): string => {
  if (value === null || value === undefined) return '-'
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  if (typeof value === 'object' && value !== null) return JSON.stringify(value)
  return String(value)
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSupport = () => {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [params] = useAtom(paramsNavigationLc)
  const [tarjetas, setTarjetas] = useState<TarjetaType[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [openCancelDialog, setOpenCancelDialog] = useState<boolean>(false)
  const [openPinDialog, setOpenPinDialog] = useState<boolean>(false)
  const [selectedTarjeta, setSelectedTarjeta] = useState<TarjetaType | null>(null)
  const [currentPin, setCurrentPin] = useState<string>('')
  const [newPin, setNewPin] = useState<string>('')
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false)
  const [snackbarMessage, setSnackbarMessage] = useState<string>('')
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success')

  const fetchTarjetas = async () => {
    try {
      setIsLoading(true)
      const data = await getTarjetasPorClienteID(params.clienteId)
      setTarjetas(data)
      setIsLoading(false)
      if (data.length > 0) {
        console.log('Sample row data:', data[0])
      }
    } catch (error) {
      setIsLoading(false)
      setTarjetas([])
      console.error('Error fetching tarjetas:', error)
    }
  }

  useEffect(() => {
    fetchTarjetas()
  }, [params.clienteId])

  // Action handlers
  const handleCancelTarjeta = (tarjeta: TarjetaType) => {
    setSelectedTarjeta(tarjeta)
    setOpenCancelDialog(true)
  }

  const confirmCancelTarjeta = async () => {
    if (!selectedTarjeta) return
    try {
      const response = await PutCancelarTarjeta({
        tarjetaid: selectedTarjeta.tarjetaid,
        usuarioid: valor.usuarioId
      })
      console.log('PutCancelarTarjeta response:', response)

      // Check for various success response formats
      const isSuccess =
        response?.success === true ||
        response?.status === 'success' ||
        response?.message?.toLowerCase().includes('cancelada') ||
        (response && !response.error) // Fallback: no explicit error

      if (isSuccess) {
        setSnackbarMessage(`Tarjeta ${selectedTarjeta.tarjetaid} cancelada con éxito`)
        setSnackbarSeverity('success')
        setSnackbarOpen(true)
        setOpenCancelDialog(false)
        setSelectedTarjeta(null)
        await fetchTarjetas() // Refresh table data
      } else {
        throw new Error(response?.message || 'Cancellation failed')
      }
    } catch (error) {
      console.error('Error cancelling tarjeta:', error)
      setSnackbarMessage(error.message || 'Error al cancelar la tarjeta')
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    }
  }

  const handleChangePin = (tarjeta: TarjetaType) => {
    setSelectedTarjeta(tarjeta)
    setCurrentPin(tarjeta.pin || '') // Pre-fill with current PIN
    setNewPin('')
    setOpenPinDialog(true)
  }

  const confirmChangePin = async () => {
    if (!selectedTarjeta) return
    if (!currentPin || !newPin) {
      setSnackbarMessage('Por favor, completa ambos campos de PIN')
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
      return
    }

    try {
      const response = await PutActualizarPinTarjeta({
        nuevopin: newPin,
        pinanterior: currentPin,
        tarjetaid: selectedTarjeta.tarjetaid,
        correousuario: valor.correo
      })
      console.log('PutActualizarPinTarjeta response:', response)

      // Check for various success response formats
      const isSuccess =
        response?.success === true ||
        response?.status === 'success' ||
        response?.message?.toLowerCase().includes('actualizado') ||
        (response && !response.error) // Fallback: no explicit error

      if (isSuccess) {
        setSnackbarMessage(`PIN de la tarjeta ${selectedTarjeta.tarjetaid} actualizado con éxito`)
        setSnackbarSeverity('success')
        setSnackbarOpen(true)
        setOpenPinDialog(false)
        setSelectedTarjeta(null)
        setCurrentPin('')
        setNewPin('')
        await fetchTarjetas() // Refresh table data
      } else {
        throw new Error(response?.message || 'PIN update failed')
      }
    } catch (error) {
      console.error('Error updating PIN:', error)
      setSnackbarMessage(error.message || 'Error al actualizar el PIN')
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    }
  }

  const handleSnackbarClose = () => {
    setSnackbarOpen(false)
    setSnackbarMessage('')
  }

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: 'Acciones',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: 'Cancelar Tarjeta',
                  icon: 'tabler-x text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => handleCancelTarjeta(row.original),
                    disabled: row.original.status === 'CAN' // Disable for canceled cards
                  }
                },
                {
                  text: 'Cambiar PIN',
                  icon: 'tabler-key text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => handleChangePin(row.original),
                    disabled: row.original.status === 'CAN' // Disable for canceled cards
                  }
                }
              ]}
            />
          </div>
        )
      }),
      columnHelper.accessor('tarjetaid', {
        header: 'Tarjeta ID',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.tarjetaid)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tarjetaHabienteNombre', {
        header: 'Tarjeta habiente',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.tarjetaHabienteNombre)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('balance', {
        header: 'Balance',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.balance)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('controlada', {
        header: 'Controlada',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.controlada)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tipoConsumo', {
        header: 'Tipo Consumo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.tipoConsumo)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('celular', {
        header: 'Celular',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.celular)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('vehiculo', {
        header: 'Vehiculo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.vehiculo)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('placa', {
        header: 'Placa',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.placa)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('kilometraje', {
        header: 'Kilometraje',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.kilometraje)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: 'Estado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Chip
              label={statusMap[row.original.status]?.label || safeRender(row.original.status) || 'Desconocido'}
              color={statusMap[row.original.status]?.color || 'default'}
              size='small'
            />
          </div>
        )
      }),
      columnHelper.accessor('fecha_Vence', {
        header: 'Vence',
        cell: ({ row }) => {
          const dateStr = row.original.fecha_Vence
          let formattedDate = '-'

          if (dateStr) {
            try {
              const date = new Date(dateStr)
              if (!isNaN(date.getTime()) && date.getFullYear() >= 2000) {
                formattedDate = dateStr.split('T')[0] || '-'
              }
            } catch {
              formattedDate = '-'
            }
          }

          return (
            <div className='flex items-center gap-3'>
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {formattedDate}
                </Typography>
              </div>
            </div>
          )
        }
      }),
      columnHelper.accessor('pin', {
        header: 'PIN',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {safeRender(row.original.pin)}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const statusFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
    if (!filterValue) return true
    return row.getValue(columnId) === filterValue
  }

  const columnFilters = useMemo(
    () => (statusFilter ? [{ id: 'status', value: statusFilter }] : []),
    [statusFilter]
  )

  const table = useReactTable({
    data: tarjetas,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter,
      statusFilter: statusFilterFn
    },
    state: {
      globalFilter,
      columnFilters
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

  interface TarjetasInfoResponse {
    totalTarjetas: number
    tarjetasACT: number
    tarjetasINA: number
    porcentajeCambioTotal: number
    porcentajeCambioACT?: number
    porcentajeCambioINA?: number
  }

  const [tarjetasInfo, setTarjetasInfo] = useState<TarjetasInfoResponse>({
    totalTarjetas: 0,
    tarjetasACT: 0,
    tarjetasINA: 0,
    porcentajeCambioTotal: 0,
    porcentajeCambioACT: 0,
    porcentajeCambioINA: 0
  })

  const _GetInfoTarjetasParaCards = async () => {
    try {
      const data = await GetInfoTarjetasParaCards({ clienteID: params.clienteId })
      setTarjetasInfo({
        totalTarjetas: data[0].totalTarjetas ?? 0,
        tarjetasACT: data[0].tarjetasACT ?? 0,
        tarjetasINA: data[0].tarjetasINA ?? 0,
        porcentajeCambioTotal: data[0].porcentajeCambioTotal ?? 0,
        porcentajeCambioACT: data[0].porcentajeCambioACT ?? 0,
        porcentajeCambioINA: data[0].porcentajeCambioINA ?? 0
      })
    } catch (error) {
      console.error('Error fetching tarjetas info:', error)
    }
  }

  useEffect(() => {
    _GetInfoTarjetasParaCards()
  }, [params.clienteId])

  const dataCards = tarjetasInfo
    ? [
        {
          title: 'Total',
          value: tarjetasInfo.totalTarjetas.toString(),
          porcentaje: tarjetasInfo.porcentajeCambioTotal.toString() + '%',
          porcentajeSubtitle: 'than last week',
          avatarIcon: 'tabler-truck'
        },
        {
          title: 'Activos',
          value: tarjetasInfo.tarjetasACT.toString(),
          porcentaje: (tarjetasInfo.porcentajeCambioACT ?? 0).toString() + '%',
          porcentajeSubtitle: 'than last week',
          avatarIcon: 'tabler-truck'
        },
        {
          title: 'Inactivos',
          value: tarjetasInfo.tarjetasINA.toString(),
          porcentaje: (tarjetasInfo.porcentajeCambioINA ?? 0).toString() + '%',
          porcentajeSubtitle: 'than last week',
          avatarIcon: 'tabler-truck'
        }
      ]
    : []

  return (
    <div>
      <Grid container spacing={4}>
        {dataCards.map((item, i) => (
          <Grid key={i} item xs={4}>
            <HorizontalWithSubtitle {...item} />
          </Grid>
        ))}
      </Grid>
      <Card>
        <CardContent>
          <Typography variant='h2' component='h2'>
            Tarjeta
          </Typography>
        </CardContent>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <Typography className='hidden sm:block'>Show</Typography>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[70px]'
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
              </CustomTextField>
            </div>
            <CustomTextField
              select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className='is-[150px]'
              SelectProps={{
                displayEmpty: true,
                renderValue: value => (value ? statusMap[value]?.label : 'Todos')
              }}
            >
              <MenuItem value=''>Todos</MenuItem>
              <MenuItem value='ACT'>Activa</MenuItem>
              <MenuItem value='INA'>Inactiva</MenuItem>
              <MenuItem value='CAN'>Cancelada</MenuItem>
            </CustomTextField>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar'
              className='is-[250px]'
            />
            <Button variant='contained'>Aceptar</Button>
            <Buttonexport data={tarjetas} />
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
            {table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    {isLoading ? (
                      <CircularProgress disableShrink />
                    ) : (
                      <p>NO DATA FOUND</p>
                    )}
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table
                  .getRowModel()
                  .rows.slice(0, table.getState().pagination.pageSize)
                  .map(row => (
                    <tr key={row.id}>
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
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>

      {/* Confirmation Dialog for Cancel Tarjeta */}
      <Dialog open={openCancelDialog} onClose={() => setOpenCancelDialog(false)}>
        <DialogTitle>Confirmar Cancelación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que deseas cancelar la tarjeta {selectedTarjeta?.tarjetaid}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCancelDialog(false)} color='primary'>
            Cancelar
          </Button>
          <Button onClick={confirmCancelTarjeta} color='error' variant='contained'>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog for Change PIN */}
      <Dialog open={openPinDialog} onClose={() => setOpenPinDialog(false)}>
        <DialogTitle>Cambiar PIN</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Tarjeta: {selectedTarjeta?.tarjetaid}
          </Typography>
          <CustomTextField
            label="PIN Actual"
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value)}
            fullWidth
            margin="normal"
            type="password"
            inputProps={{ maxLength: 4 }}
          />
          <CustomTextField
            label="Nuevo PIN"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            fullWidth
            margin="normal"
            type="password"
            inputProps={{ maxLength: 4 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPinDialog(false)} color='primary'>
            Cancelar
          </Button>
          <Button onClick={confirmChangePin} color='primary' variant='contained'>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for Success/Error Messages */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  )
}

export default TableSupport