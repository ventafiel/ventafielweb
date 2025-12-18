'use client'

import React, { useMemo, useState, useEffect } from 'react'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import CustomTextField from '@core/components/mui/TextField'
import IconButton from '@mui/material/IconButton'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import SearchIcon from '@mui/icons-material/Search'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Grid from '@mui/material/Grid'
import CircularProgress from '@mui/material/CircularProgress'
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
import type { FilterFn, Table, Row } from '@tanstack/react-table'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'

import TablePaginationComponent from '@/components/TablePaginationComponent'
import OptionMenu from '@/@core/components/option-menu'
import ModificarTarjetahabienteDialog from './ModificarTarjetahabienteDialog'
import { CrearTarjetaHabiente, ModificarTarjetaHabiente, ActualizarEstadoTarjetaHabiente } from '@/libs/CreditcLine/Cliente/Tarjeta'
import Alert from '@mui/material/Alert'
import { GetReporteTarjetBienteCliente } from '@/libs/CreditcLine/reportes'
import type { TarjetaHabienteCliente } from '@/types/apps/LineaDeCredito/TarjetaHabienteType'

// Define the data type aligned with TarjetaHabienteCliente
export type TarjetahabienteData = {
  tarjetahabienteid: number
  nombre: string
  identificacion: string
  correo: string | null
  status: string
}

// Fuzzy filter for global search
export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(String(row.getValue(columnId)), String(value))

  addMeta({ itemRank })

  return itemRank.passed
}

// Column Helper
const columnHelper = createColumnHelper<TarjetahabienteData>()

interface TarjetahabienteTableProps {
  data?: TarjetaHabienteCliente[]
  onRefresh?: () => void
  loading?: boolean
}

const TarjetahabienteTable: React.FC<TarjetahabienteTableProps> = ({
  data = [],
  onRefresh,
  loading = false
}) => {
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [params, setParams] = useState({
    rows: 10,
    page: 0,
    total: '0'
  })

  // Estados para el diálogo de crear
  const [openCrearDialog, setOpenCrearDialog] = useState(false)

  const [crearForm, setCrearForm] = useState({
    codigo: '',
    nombre: '',
    identificacion: '',
    correo: ''
  })

  const [crearErrors, setCrearErrors] = useState({
    nombre: '',
    identificacion: '',
    correo: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const valor = JSON.parse(localStorage.getItem('Values') || '{}')

  // Estados para el diálogo de modificar
  const [openModificarDialog, setOpenModificarDialog] = useState(false)
  const [selectedTarjeta, setSelectedTarjeta] = useState<TarjetahabienteData | null>(null)

  const [principalData, setPrincipalData] = useState<TarjetaHabienteCliente[]>([])

  // Estado para alertas
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  // Estado para confirmación
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    message: string;
    onConfirm: () => void;
  }>({
    open: false,
    message: '',
    onConfirm: () => { }
  })

  useEffect(() => {
    setParams(prev => ({
      ...prev,
      total: principalData.length.toString()
    }))
  }, [principalData])

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null)
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [alert])

  const getData = async () => {
    try {
      const response = await GetReporteTarjetBienteCliente(valor.clienteId)

      setPrincipalData(response)

      // Llamar a onRefresh para actualizar también el componente padre
      onRefresh?.()
    } catch (error) {
      console.error('Error al obtener datos:', error)
      setAlert({
        message: 'Error al cargar los datos',
        severity: 'error'
      })
    }
  }

  useEffect(() => {
    getData()
  }, [])

  useEffect(() => {
    if (data && data.length > 0) {
      setPrincipalData(data)
    }
  }, [data])

  const handleExport = () => {
    const dataToExport = statusFilter
      ? principalData.filter(item => item.status === statusFilter)
      : principalData

    const headers = ["tarjetahabienteid", "NOMBRE", "IDENTIFICACIÓN", "CORREO ELECTRÓNICO", "ESTATUS"]

    const csvContent = [
      headers.join(','),
      ...dataToExport.map(row => [
        row.tarjetahabienteid,
        row.nombre,
        row.identificacion,
        row.correo || 'N/A',
        row.status
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.setAttribute('href', url)
    link.setAttribute('download', 'tarjetahabientes.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Funciones para crear tarjeta habiente
  const handleCrearTarjetaHabiente = () => {
    setOpenCrearDialog(true)
    setCrearForm({
      codigo: '[Automatico]',
      nombre: '',
      identificacion: '',
      correo: ''
    })
    setCrearErrors({
      nombre: '',
      identificacion: '',
      correo: ''
    })
  }

  const handleCloseCrearDialog = () => {
    setOpenCrearDialog(false)
    setCrearForm({
      codigo: '',
      nombre: '',
      identificacion: '',
      correo: ''
    })
    setCrearErrors({
      nombre: '',
      identificacion: '',
      correo: ''
    })
    getData()
  }

  const validateCrearForm = () => {
    const errors = {
      nombre: '',
      identificacion: '',
      correo: ''
    }

    let isValid = true

    if (!crearForm.nombre.trim()) {
      errors.nombre = 'El nombre es requerido'
      isValid = false
    }

    if (!crearForm.identificacion.trim()) {
      errors.identificacion = 'La identificación es requerida'
      isValid = false
    }

    if (crearForm.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(crearForm.correo)) {
      errors.correo = 'El correo electrónico no es válido'
      isValid = false
    }

    setCrearErrors(errors)

    return isValid
  }

  const handleGuardarCrear = async () => {
    if (!validateCrearForm()) return

    setIsSubmitting(true)

    try {
      const valor = JSON.parse(localStorage.getItem('Values') || '{}')

      const response = await CrearTarjetaHabiente({
        nombre: crearForm.nombre,
        identificacion: crearForm.identificacion,
        correo: crearForm.correo || null,
        clave: crearForm.identificacion,
        clienteid: valor.clienteId,
        usuarioid: valor.usuarioId
      })

      // Verificar si la respuesta contiene 'correctamente'
      const responseText = JSON.stringify(response).toLowerCase()

      const isSuccess = response.success ||
        response.tarjetahabienteid ||
        responseText.includes('correctamente') ||
        responseText.includes('exitosamente')

      if (isSuccess) {
        console.log('Tarjeta habiente creada:', response)
        setAlert({
          message: 'Tarjeta habiente creada exitosamente',
          severity: 'success'
        })
        handleCloseCrearDialog()
      } else {
        throw new Error(response.message || 'Error al crear tarjeta habiente')
      }
    } catch (error) {
      console.error('Error al crear tarjeta habiente:', error)
      setAlert({
        message: 'Error al crear tarjeta habiente. Por favor, intenta de nuevo.',
        severity: 'error'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Funciones para modificar tarjeta habiente
  const handleModificar = (tarjeta: TarjetahabienteData) => {
    setSelectedTarjeta(tarjeta)
    setOpenModificarDialog(true)
  }

  const handleCloseModificarDialog = () => {
    setOpenModificarDialog(false)
    setSelectedTarjeta(null)
    getData()
  }

  const handleGuardarModificar = async (updatedData: TarjetahabienteData) => {
    try {
      const valor = JSON.parse(localStorage.getItem('Values') || '{}')

      const response = await ModificarTarjetaHabiente({
        tarjetahabienteid: updatedData.tarjetahabienteid,
        codigo: updatedData.tarjetahabienteid.toString(),
        nombre: updatedData.nombre,
        identificacion: updatedData.identificacion,
        correo: updatedData.correo || null,
        fotoUrl: null,
        usuarioid: valor.usuarioId,
        clienteid: valor.clienteId,
        token: `${Date.now()}_${updatedData.tarjetahabienteid}`
      })

      // Verificar si la respuesta contiene 'correctamente'
      const responseText = JSON.stringify(response).toLowerCase()

      const isSuccess = response.success ||
        response.TarjetaHabienteId ||
        responseText.includes('correctamente') ||
        responseText.includes('exitosamente')

      if (isSuccess) {
        console.log('Tarjeta habiente modificada:', response)
        setAlert({
          message: 'Tarjeta habiente modificada exitosamente',
          severity: 'success'
        })
        handleCloseModificarDialog()
      } else {
        throw new Error(response.message || 'Error al modificar tarjeta habiente')
      }
    } catch (error) {
      console.error('Error al modificar tarjeta habiente:', error)
      setAlert({
        message: 'Error al modificar tarjeta habiente. Por favor, intenta de nuevo.',
        severity: 'error'
      })
      throw error
    }
  }

  const handleCambiarEstado = async (tarjeta: TarjetahabienteData, nuevoEstado: string) => {
    const accion = nuevoEstado === 'ACT' ? 'activar' : 'inactivar'

    setConfirmDialog({
      open: true,
      message: `¿Está seguro que desea ${accion} esta tarjeta habiente?`,
      onConfirm: async () => {
        setConfirmDialog({ ...confirmDialog, open: false })

        try {
          const valor = JSON.parse(localStorage.getItem('Values') || '{}')

          const response = await ActualizarEstadoTarjetaHabiente({
            tarjetahabienteid: tarjeta.tarjetahabienteid,
            status: nuevoEstado,
            codigo: tarjeta.tarjetahabienteid.toString(),
            clienteid: valor.clienteId,
            usuarioid: valor.usuarioId,
            token: `EST_${Date.now()}_${tarjeta.tarjetahabienteid}`
          })

          // Verificar si la respuesta contiene 'correctamente'
          const responseText = JSON.stringify(response).toLowerCase()

          const isSuccess = response === undefined ||
            response.success ||
            responseText.includes('correctamente') ||
            responseText.includes('exitosamente')

          if (isSuccess) {
            console.log(`Tarjeta habiente ${accion}da:`, response)
            setAlert({
              message: `Tarjeta habiente ${accion}da exitosamente`,
              severity: 'success'
            })
            getData()
          } else {
            throw new Error(response.message || `Error al ${accion} tarjeta habiente`)
          }
        } catch (error) {
          console.error(`Error al ${accion} tarjeta habiente:`, error)
          setAlert({
            message: `Error al ${accion} tarjeta habiente. Por favor, intenta de nuevo.`,
            severity: 'error'
          })
        }
      }
    })
  }

  const columns = useMemo(() => [
    {
      id: 'actions',
      header: () => 'ACCIONES',
      cell: ({ row }: { row: Row<TarjetahabienteData> }) => (
        <OptionMenu
          iconClassName='text-[22px] text-textSecondary'
          options={[
            {
              text: 'Modificar',
              icon: 'tabler-edit text-[20px]',
              menuItemProps: {
                onClick: () => handleModificar(row.original)
              }
            },
            {
              text: 'Inactivar',
              icon: 'tabler-ban text-[20px]',
              menuItemProps: {
                disabled: row.original.status === 'INA',
                onClick: () => handleCambiarEstado(row.original, 'INA')
              }
            },
            {
              text: 'Activar',
              icon: 'tabler-check text-[20px]',
              menuItemProps: {
                disabled: row.original.status === 'ACT',
                onClick: () => handleCambiarEstado(row.original, 'ACT')
              }
            }
          ]}
        />
      )
    },
    columnHelper.accessor('tarjetahabienteid', {
      header: 'CÓDIGO',
      cell: ({ row }: { row: Row<TarjetahabienteData> }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.tarjetahabienteid}
        </Typography>
      )
    }),
    columnHelper.accessor('nombre', {
      header: 'NOMBRE',
      cell: ({ row }: { row: Row<TarjetahabienteData> }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.nombre}
        </Typography>
      )
    }),
    columnHelper.accessor('identificacion', {
      header: 'IDENTIFICACIÓN',
      cell: ({ row }: { row: Row<TarjetahabienteData> }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.identificacion}
        </Typography>
      )
    }),
    columnHelper.accessor('correo', {
      header: 'CORREO ELECTRÓNICO',
      cell: ({ row }: { row: Row<TarjetahabienteData> }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.correo || 'N/A'}
        </Typography>
      )
    }),
    columnHelper.accessor('status', {
      header: 'ESTATUS',
      cell: ({ row }: { row: Row<TarjetahabienteData> }) => (
        <Chip
          label={row.original.status === 'ACT' ? 'Activo' : 'Inactivo'}
          color={row.original.status === 'ACT' ? 'success' : 'error'}
          size="small"
          variant="outlined"
        />
      )
    })
  ], [])

  const filteredData = useMemo(() => {
    if (!principalData || principalData.length === 0) return []
    if (!statusFilter) return principalData

    return principalData.filter(item => item.status === statusFilter)
  }, [principalData, statusFilter])

  const table = useReactTable({
    data: filteredData,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: params.rows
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

  const hasFilteredRows = table.getFilteredRowModel()?.rows?.length > 0

  return (
    <Card>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 2, alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
          <Box sx={{ mr: 2 }}>
            <CustomTextField
              select
              value={params.rows.toString()}
              onChange={(e) => setParams(prev => ({ ...prev, rows: Number(e.target.value) }))}
              sx={{ width: '70px' }}
            >
              <MenuItem value="10">10</MenuItem>
              <MenuItem value="25">25</MenuItem>
              <MenuItem value="50">50</MenuItem>
              <MenuItem value="100">100</MenuItem>
            </CustomTextField>
          </Box>

          <Box sx={{ mx: 2 }}>
            <CustomTextField
              select
              label="Estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: '120px' }}
            >
              <MenuItem value={""}>Todos</MenuItem>
              <MenuItem value="ACT">Activo</MenuItem>
              <MenuItem value="INA">Inactivo</MenuItem>
            </CustomTextField>
          </Box>

          <Box>
            <CustomTextField
              placeholder="Buscar"
              value={globalFilter || ''}
              onChange={e => setGlobalFilter(e.target.value)}
              sx={{ width: '200px' }}
              InputProps={{
                endAdornment: (
                  <IconButton size="small">
                    <SearchIcon />
                  </IconButton>
                )
              }}
            />
          </Box>

        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            color="success"
            onClick={handleCrearTarjetaHabiente}
            sx={{ height: '40px' }}
            startIcon={<i className='tabler-plus' />}
          >
            Crear Tarjeta Habiente
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={onRefresh}
            sx={{ height: '40px' }}
            disabled={loading}
          >
            {loading ? 'Cargando...' : 'Refrescar'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExport}
            disabled={!principalData || principalData.length === 0}
          >
            Exportar
          </Button>
        </Box>
      </Box>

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
          {!hasFilteredRows ? (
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
                  )
                })}
            </tbody>
          )}
        </table>
      </div>

      <TablePagination
        component={() => <TablePaginationComponent table={table as unknown as Table<unknown>} />}
        count={table.getFilteredRowModel().rows.length}
        rowsPerPage={table.getState().pagination.pageSize}
        page={table.getState().pagination.pageIndex}
        onPageChange={(_, page) => {
          table.setPageIndex(page)
        }}
      />

      {/* Diálogo de Crear Tarjeta Habiente */}
      <Dialog open={openCrearDialog} onClose={handleCloseCrearDialog} maxWidth='sm' fullWidth>
        <DialogTitle>
          Tarjetahabiente
          <IconButton
            onClick={handleCloseCrearDialog}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <i className='tabler-x' />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                disabled
                label='Código'
                value={crearForm.codigo}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                label='Nombre'
                value={crearForm.nombre}
                onChange={(e) => setCrearForm({ ...crearForm, nombre: e.target.value })}
                error={!!crearErrors.nombre}
                helperText={crearErrors.nombre}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                label='Identificación'
                value={crearForm.identificacion}
                onChange={(e) => setCrearForm({ ...crearForm, identificacion: e.target.value })}
                error={!!crearErrors.identificacion}
                helperText={crearErrors.identificacion}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                label='Correo'
                type='email'
                value={crearForm.correo}
                onChange={(e) => setCrearForm({ ...crearForm, correo: e.target.value })}
                error={!!crearErrors.correo}
                helperText={crearErrors.correo}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 3 }}>
          <div>
            <Button onClick={handleCloseCrearDialog} color='secondary' sx={{ mr: 2 }}>
              Cancelar
            </Button>
            <Button
              onClick={handleGuardarCrear}
              variant='contained'
              disabled={isSubmitting}
            >
              {isSubmitting ? <CircularProgress size={24} /> : 'Guardar'}
            </Button>
          </div>
        </DialogActions>
      </Dialog>

      {/* Diálogo de Modificar Tarjeta Habiente */}
      <ModificarTarjetahabienteDialog
        open={openModificarDialog}
        onClose={handleCloseModificarDialog}
        data={selectedTarjeta}
        onSave={handleGuardarModificar}
      />

      {/* Diálogo de Confirmación */}
      <Dialog open={confirmDialog.open} onClose={() => setConfirmDialog({ ...confirmDialog, open: false })} maxWidth='xs' fullWidth>
        <DialogTitle>
          Confirmación
        </DialogTitle>
        <DialogContent>
          <Typography>{confirmDialog.message}</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setConfirmDialog({ ...confirmDialog, open: false })} color='secondary'>
            Cancelar
          </Button>
          <Button onClick={confirmDialog.onConfirm} variant='contained' color='primary'>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

export default TarjetahabienteTable
