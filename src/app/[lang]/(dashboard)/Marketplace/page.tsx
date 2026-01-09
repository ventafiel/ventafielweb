'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'

import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

// API Imports
import { GetEmpresasTiendaByMarketplace, ToggleEmpresaTiendaStatus } from '@/libs/CRMApi/AppsRequests'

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
import DialogAgregarRenglon from '@/components/Marketplace/DialogAgregarRenglon'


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

// Tipo para las tiendas de Marketplace
type TiendaType = {
  id?: number
  cliente_tiendaID?: number
  nombre?: string
  tipo?: string
  renglones?: string
  activo?: boolean
  logo?: string
  photoNegocio?: string
  empresaid?: number
  appName?: string
  empresaUserEmail?: string
  clientName?: string
}


type TerminalsTypeWithAction = TiendaType & {
  action?: string
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

// Filter function for column-specific filtering (mantenida para compatibilidad)
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({
    itemRank
  })

  return itemRank.passed
}

// Datos de ejemplo - Ya no se usan, se obtienen del API
// const demoData: TiendaType[] = []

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const valuesString = localStorage.getItem('Values')

export const MarketplacePage = () => {
  // States
  const [data, setData] = useState<TiendaType[]>([])
  const [filteredData, setFilteredData] = useState<TiendaType[]>([])
  const [searchValue, setSearchValue] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [openRenglonDialog, setOpenRenglonDialog] = useState(false)
  const [selectedTienda, setSelectedTienda] = useState<TiendaType | null>(null)

  // Debounce para el search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue)
    }, 500) // 500ms de debounce

    return () => clearTimeout(timer)
  }, [searchValue])

  // Cargar datos al montar el componente
  useEffect(() => {
    loadTiendas()
  }, [])

  // Filtrar datos cuando cambie el search o los datos originales
  useEffect(() => {
    if (!debouncedSearch || debouncedSearch.trim() === '') {
      setFilteredData(data)
    } else {
      const searchLower = debouncedSearch.toLowerCase().trim()
      const filtered = data.filter(tienda => {
        const nombre = String(tienda.nombre || '').toLowerCase()
        const appName = String(tienda.appName || '').toLowerCase()
        return nombre.includes(searchLower) || appName.includes(searchLower)
      })
      setFilteredData(filtered)
    }
  }, [debouncedSearch, data])

  const loadTiendas = async () => {
    setIsLoading(true)

    try {
      // Obtener empresaid del localStorage
      const valuesString = localStorage.getItem('Values')

      if (valuesString) {
        const valores = JSON.parse(valuesString)
        const empresaid = valores.empresaId

        if (empresaid) {
          const response = await GetEmpresasTiendaByMarketplace({ empresaIdMarketplace: empresaid })

          setData(response || [])
        }
      }
    } catch (error) {
      console.error('Error loading tiendas:', error)
      setData([])
    } finally {
      setIsLoading(false)
    }
  }


  // Column Definitions
  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
    () => [
      {
        id: 'action',
        header: 'ACCIÓN',
        cell: ({row}) => (
          <OptionMenu
            iconButtonProps={{ size: 'medium' }}
            iconClassName='text-textSecondary'
            options={[
              {
                text: row.original.activo ? 'Desactivar' : 'Activar',
                icon: row.original.activo ? 'tabler-toggle-right text-[22px]' : 'tabler-toggle-left text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary',
                  onClick: async () => {
                    try {
                      await ToggleEmpresaTiendaStatus({
                        id: row.original.id,
                        activo: !row.original.activo
                      })



                      if (valuesString) {
                        const valores = JSON.parse(valuesString)
                        const empresaid = valores.empresaId

                        empresaid ? (async () => {
                        const response = await GetEmpresasTiendaByMarketplace({ empresaIdMarketplace: empresaid })

                        setData(response || [])
                        // El useEffect se encargará de actualizar filteredData
                        })() : null
                      }
                      } catch (error) {
                        console.error('Error toggling status:', error)
                      }
                      }
                    }
                    },
                    {
                      text: 'Agregar Renglon',
                      icon: 'tabler-category text-[22px]',
                      menuItemProps: {
                        className: 'flex items-center gap-2 text-textSecondary',
                        onClick: () => {
                          setSelectedTienda(row.original)
                          setOpenRenglonDialog(true)
                        }
                      }
                    }
                  ]}
                  />
                ),
                enableSorting: false
                },
      columnHelper.accessor('nombre', {
      header: 'TÍTULO',
      cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Avatar
              src={row.original.photoNegocio || row.original.logo}
              alt={row.original.nombre || row.original.appName}
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2
              }}
              variant="rounded"
            >
              {(row.original.nombre || row.original.appName || 'T').charAt(0)}
            </Avatar>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre || row.original.appName || 'Sin nombre'}
              </Typography>
            </div>
          </div>
        ),
        enableColumnFilter: true,
        enableSorting: true,
        filterFn: fuzzyFilter,
        sortingFn: (rowA, rowB) => {
          const nombreA = String(rowA.original.nombre || rowA.original.appName || '').toLowerCase()
          const nombreB = String(rowB.original.nombre || rowB.original.appName || '').toLowerCase()

          return nombreA.localeCompare(nombreB)
        }
      }),
      columnHelper.accessor('renglones', {
        header: 'RENGLÓN',
        cell: ({ row }) => (
          <Typography>{row.original.renglones}</Typography>
        ),
        enableSorting: true,
        sortingFn: (rowA, rowB) => {
          const renglonesA = String(rowA.original.renglones || '').toLowerCase()
          const renglonesB = String(rowB.original.renglones || '').toLowerCase()

          return renglonesA.localeCompare(renglonesB)
        }
      }),

      columnHelper.accessor('activo', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Chip
            label={row.original.activo ? 'ACTIVO' : 'INACTIVO'}
            size='small'
            sx={{
              minWidth: 80,
              backgroundColor: row.original.activo ? '#ddf6e8' : '#ffebee',
              color: row.original.activo ? '#28c76f' : '#f44336',
              fontWeight: 'medium'
            }}
          />
        ),
        enableSorting: true,
        sortingFn: (rowA, rowB) => {
          // Ordenar por estado: activo primero (true > false)
          if (rowA.original.activo === rowB.original.activo) {
            return 0
          }

          return rowA.original.activo ? 1 : -1
        }
      }),

    ],
    []
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    },
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  return (
    <>
      <Card>
        <CardHeader
          title='Tiendas'
          action={
            <div className='flex items-center gap-4'>

              <TextField
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                placeholder='Buscar por título'
                size='small'
              />

            </div>
          }
        />
      <CardContent>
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
              {isLoading ? (
                <tr>
                  <td colSpan={4} className='text-center' style={{ padding: '40px' }}>
                    <Box display='flex' justifyContent='center' alignItems='center'>
                      <CircularProgress />
                    </Box>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={4} className='text-center' style={{ padding: '40px' }}>
                    <Typography variant='body2' color='text.secondary'>
                      No hay tiendas registradas
                    </Typography>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={4} className='text-center' style={{ padding: '40px' }}>
                    <Typography variant='body2' color='text.secondary'>
                      No se encontraron tiendas que coincidan con la búsqueda
                    </Typography>
                  </td>
                </tr>
              ) : (
                table
                  .getRowModel()
                  .rows.map(row => {
                    return (
                      <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                        ))}
                      </tr>
                    )
                  })
              )}
            </tbody>
          </table>
        </div>
        <TablePaginationComponentv2
          table={table}
          total={filteredData.length}
          onChange={() => {
            // La tabla maneja su propio estado de paginación
          }}
          selectedPage={table.getState().pagination.pageIndex + 1}
        />
        {/* <div className='flex justify-between items-center mt-4'>
          <Typography variant='body2' color='text.secondary'>
            Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length
            )}{' '}
            of {table.getFilteredRowModel().rows.length} entries
          </Typography>
        </div> */}
      </CardContent>
    </Card>

    {/* Dialog para agregar renglón */}
    <DialogAgregarRenglon
      open={openRenglonDialog}
      onClose={() => setOpenRenglonDialog(false)}
      tiendaData={selectedTienda}
      onSuccess={() => {
        loadTiendas()
      }}
    />
    </>
  )
}

export default MarketplacePage
