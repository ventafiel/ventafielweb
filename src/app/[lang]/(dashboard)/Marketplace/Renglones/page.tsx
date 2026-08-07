'use client'

// React Imports
import { useState, useEffect, useMemo, useCallback } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'

import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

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
import OptionMenu from '@/@core/components/option-menu'
import DialogCrearRenglon from '@/components/Marketplace/DialogCrearRenglon'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'

// API Imports
import {
  GetRenglonesTiendas,
  DeleteRenglonTienda,
  ToggleRenglonTiendaStatus
} from '@/libs/CRMApi/AppsRequests'

// Third-party Imports
import Swal from 'sweetalert2'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

// Tipo para los renglones según la respuesta del API
type RenglonType = {
  renglonId: number
  empresaid: number
  nombreRenglon: string
  iconoUrl?: string | null
  iconoTipo?: string | null
  activo: boolean
  tieneTiendasActivas?: boolean
  cantidadTiendasActivas?: number
  cantidadTiendasAsociadas?: number
}

type RenglonesTypeWithAction = RenglonType & {
  action?: string
}

const columnHelper = createColumnHelper<RenglonesTypeWithAction>()

// Filter function
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({
    itemRank
  })

  return itemRank.passed
}

// Global filter function that searches across all relevant columns
const globalFuzzyFilter: FilterFn<any> = (row, columnId, value) => {
  const searchValue = String(value).toLowerCase()
  const nombreRenglon = String(row.original.nombreRenglon || '').toLowerCase()

  return nombreRenglon.includes(searchValue)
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
} & Omit<React.ComponentProps<typeof TextField>, 'onChange'>) => {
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

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const RenglonesPage = () => {
  // States
  const [data, setData] = useState<RenglonType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [page, setPage] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [empresaid, setEmpresaid] = useState<number>(0)
  const [openCrearDialog, setOpenCrearDialog] = useState(false)
  const [renglonEditando, setRenglonEditando] = useState<RenglonType | null>(null)
  const [processingRenglonId, setProcessingRenglonId] = useState<number | null>(null)

  // Cargar empresaid del localStorage
  useEffect(() => {
    const valuesData = localStorage.getItem('Values')

    if (valuesData) {
      const parsedData = JSON.parse(valuesData)


      setEmpresaid(parsedData.empresaId || 0)
    }
  }, [])

  const loadRenglones = useCallback(async () => {
    if (empresaid <= 0) {

      setIsLoading(false)

      return
    }

    setIsLoading(true)

    try {
      const result = await GetRenglonesTiendas(empresaid)

      setData(result || [])
    } catch (error) {
      console.error('Error al cargar renglones:', error)
      setData([])
    } finally {
      setIsLoading(false)
    }
  }, [empresaid])

  // Cargar datos de la API
  useEffect(() => {
    loadRenglones()
  }, [loadRenglones])

  const handleDeleteRenglon = useCallback(async (renglon: RenglonType) => {
    const cantidadAsociadas = renglon.cantidadTiendasAsociadas || 0

    const warningText = cantidadAsociadas > 0
      ? `Este renglón tiene ${cantidadAsociadas} tienda${cantidadAsociadas === 1 ? '' : 's'} asociada${cantidadAsociadas === 1 ? '' : 's'}. Al eliminarlo, las tiendas no serán eliminadas y quedarán sin renglón asignado. ¿Deseas continuar?`
      : `El renglón "${renglon.nombreRenglon}" será eliminado permanentemente. ¿Deseas continuar?`

    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: warningText,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      try {
        setProcessingRenglonId(renglon.renglonId)
        const response = await DeleteRenglonTienda(renglon.renglonId)

        await loadRenglones()

        Swal.fire({
          icon: 'success',
          title: 'Eliminado',
          text: response?.message || 'El renglón se eliminó exitosamente',
          timer: 2000,
          showConfirmButton: false
        })
      } catch (error: any) {
        console.error('Error al eliminar renglón:', error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message || 'Ocurrió un error al eliminar el renglón'
        })
      } finally {
        setProcessingRenglonId(null)
      }
    }
  }, [loadRenglones])

  const handleToggleRenglon = useCallback(async (renglon: RenglonType) => {
    const nuevoEstado = !renglon.activo
    const accion = nuevoEstado ? 'habilitar' : 'deshabilitar'

    const result = await Swal.fire({
      title: `¿Deseas ${accion} este renglón?`,
      text: nuevoEstado
        ? `"${renglon.nombreRenglon}" volverá a estar visible en el Marketplace público.`
        : `"${renglon.nombreRenglon}" dejará de estar visible públicamente, pero conservará sus tiendas asociadas.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: nuevoEstado ? '#28c76f' : '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: nuevoEstado ? 'Sí, habilitar' : 'Sí, deshabilitar',
      cancelButtonText: 'Cancelar'
    })

    if (!result.isConfirmed) return

    try {
      setProcessingRenglonId(renglon.renglonId)

      const response = await ToggleRenglonTiendaStatus({
        renglonId: renglon.renglonId,
        activo: nuevoEstado
      })

      await loadRenglones()

      Swal.fire({
        icon: 'success',
        title: nuevoEstado ? 'Habilitado' : 'Deshabilitado',
        text: response?.message || `El renglón se ${nuevoEstado ? 'habilitó' : 'deshabilitó'} exitosamente`,
        timer: 2000,
        showConfirmButton: false
      })
    } catch (error: any) {
      console.error('Error al cambiar el estado del renglón:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Ocurrió un error al cambiar el estado del renglón'
      })
    } finally {
      setProcessingRenglonId(null)
    }
  }, [loadRenglones])

  // Column Definitions
  const columns = useMemo<ColumnDef<RenglonesTypeWithAction, any>[]>(
    () => [
      {
        id: 'action',
        header: 'ACCIÓN',
        cell: ({ row }) => (
          <PermisosAcciones
            submoduloId={SUBMODULE_IDS.MARKETPLACE_RENGLONES}
            options={[
              {
                text: 'Editar',
                icon: 'tabler-edit text-[22px]',
                accionId: ACTION_IDS.MARKETPLACE_EDITAR_RENGLON,
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary',
                  disabled: processingRenglonId !== null,
                  onClick: () => {
                    setRenglonEditando(row.original)
                    setOpenCrearDialog(true)
                  }
                }
              },
              {
                text: row.original.activo ? 'Deshabilitar' : 'Habilitar',
                icon: row.original.activo
                  ? 'tabler-toggle-right text-[22px]'
                  : 'tabler-toggle-left text-[22px]',
                accionId: ACTION_IDS.MARKETPLACE_TOGGLE_RENGLON,
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary',
                  disabled: processingRenglonId !== null,
                  onClick: () => {
                    handleToggleRenglon(row.original)
                  }
                }
              },
              {
                text: 'Eliminar',
                icon: 'tabler-trash text-[22px]',
                accionId: ACTION_IDS.MARKETPLACE_ELIMINAR_RENGLON,
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary',
                  disabled: processingRenglonId !== null,
                  onClick: () => {
                    handleDeleteRenglon(row.original)
                  }
                }
              }
            ]}
          >
            {filteredOptions => filteredOptions.length > 0 ? (
              <OptionMenu
                iconButtonProps={{ size: 'medium' }}
                iconClassName='text-textSecondary'
                options={filteredOptions}
              />
            ) : null}
          </PermisosAcciones>
        ),
        enableSorting: false
      },
      columnHelper.accessor('nombreRenglon', {
        header: 'RENGLON',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Avatar
              src={row.original.iconoUrl || undefined}
              alt={`Ícono de ${row.original.nombreRenglon}`}
              variant='rounded'
              sx={{ width: 40, height: 40 }}
            >
              <i className='tabler-category' />
            </Avatar>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary' style={{ textAlign: 'left' }}>
                {row.original.nombreRenglon}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('activo', {
        header: 'ESTADO',
        cell: ({ row }) => {
          const activo = Boolean(row.original.activo)

          return (
            <Chip
              size='small'
              variant='tonal'
              color={activo ? 'success' : 'secondary'}
              label={activo ? 'Habilitado' : 'Inhabilitado'}
            />
          )
        }
      })
    ],
    [handleDeleteRenglon, handleToggleRenglon, processingRenglonId]
  )

  const table = useReactTable({
    data,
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
    enableRowSelection: true,
    globalFilterFn: globalFuzzyFilter,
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
    <AccionPermisoWrapper
      submoduloId={SUBMODULE_IDS.MARKETPLACE_RENGLONES}
      accionId={ACTION_IDS.MARKETPLACE_VER_RENGLONES}
      defaultChildren={
        <Card>
          <CardContent>
            <Typography color='text.secondary'>No tienes permiso para ver renglones.</Typography>
          </CardContent>
        </Card>
      }
    >
      <Card>
      <CardHeader
        title='Lista de Renglones'
        action={
          <div className='flex items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar Renglon'
              size='small'
            />
            <AccionPermisoWrapper
              submoduloId={SUBMODULE_IDS.MARKETPLACE_RENGLONES}
              accionId={ACTION_IDS.MARKETPLACE_CREAR_RENGLON}
            >
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                onClick={() => {
                  setRenglonEditando(null)
                  setOpenCrearDialog(true)
                }}
              >
                Crear Renglon
              </Button>
            </AccionPermisoWrapper>
          </div>
        }
      />
      <CardContent>
        {isLoading ? (
          <div className='flex justify-center items-center py-10'>
            <CircularProgress />
          </div>
        ) : data.length === 0 ? (
          <div className='flex justify-center items-center py-10'>
            <Typography variant='body2' color='text.secondary'>
              No se encontraron renglones para esta empresa
            </Typography>
          </div>
        ) : (
          <>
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
                  {table
                    .getRowModel()
                    .rows.map(row => {
                      return (
                        <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          ))}
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
            {Math.ceil(table.getFilteredRowModel().rows.length / table.getState().pagination.pageSize) > 1 && (
              <TablePaginationComponentv2
                table={table}
                total={table.getFilteredRowModel().rows.length}
                onChange={(e) => {
                  setPage(Number(e) - 1)
                }}
                selectedPage={page + 1}
              />
            )}
          </>
        )}
      </CardContent>
      {/* {!isLoading && data.length > 0 && (
        <div className='flex justify-between items-center mt-4 px-6 pb-4'>
          <Typography variant='body2' color='text.secondary'>
            Mostrando {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} a{' '}
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length
            )}{' '}
            de {table.getFilteredRowModel().rows.length} entidades
          </Typography>
        </div>
      )} */}

      <DialogCrearRenglon
        open={openCrearDialog}
        onClose={() => {
          setOpenCrearDialog(false)
          setRenglonEditando(null)
        }}
        empresaid={empresaid}
        renglonEditando={renglonEditando}
        onSuccess={() => {
          loadRenglones()
          setRenglonEditando(null)
        }}
      />
      </Card>
    </AccionPermisoWrapper>
  )
}

export default RenglonesPage
