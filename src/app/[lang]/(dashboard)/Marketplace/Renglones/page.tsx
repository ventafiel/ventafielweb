'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'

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

// API Imports
import { GetRenglonesTiendas } from '@/libs/CRMApi/AppsRequests'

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

  // Cargar empresaid del localStorage
  useEffect(() => {
    const valuesData = localStorage.getItem('Values')
    
    if (valuesData) {
      const parsedData = JSON.parse(valuesData)

      
      setEmpresaid(parsedData.empresaId || 0)
    }
  }, [])

  // Cargar datos de la API
  useEffect(() => {
    loadRenglones()
  }, [empresaid])

  const loadRenglones = async () => {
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
  }

  const total = data.length

  // Column Definitions
  const columns = useMemo<ColumnDef<RenglonesTypeWithAction, any>[]>(
    () => [
      {
        id: 'action',
        header: 'ACCIÓN',
        cell: () => (
          <OptionMenu
            iconButtonProps={{ size: 'medium' }}
            iconClassName='text-textSecondary'
            options={[
              {
                text: 'Editar',
                icon: 'tabler-edit text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary'
                }
              },
              {
                text: 'Eliminar',
                icon: 'tabler-trash text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary'
                }
              }
            ]}
          />
        ),
        enableSorting: false
      },
      columnHelper.accessor('nombreRenglon', {
        header: 'CATEGORÍA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombreRenglon}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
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
    <Card>
      <CardHeader 
        title='Lista de Renglones'
        action={
          <div className='flex items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar Categoría'
              size='small'
            />
            <Button 
              variant='contained' 
              startIcon={<i className='tabler-plus' />}
              onClick={() => setOpenCrearDialog(true)}
            >
              Crear Categoría
            </Button>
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
              </table>
            </div>
            <TablePaginationComponentv2
              table={table}
              total={total}
              onChange={(e) => {
                setPage(Number(e))
              }}
              selectedPage={page}
            />
            <div className='flex justify-between items-center mt-4'>
              <Typography variant='body2' color='text.secondary'>
                Mostrando {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} a{' '}
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  table.getFilteredRowModel().rows.length
                )}{' '}
                de {table.getFilteredRowModel().rows.length} entradas
              </Typography>
            </div>
          </>
        )}
      </CardContent>

      <DialogCrearRenglon
        open={openCrearDialog}
        onClose={() => setOpenCrearDialog(false)}
        empresaid={empresaid}
        onSuccess={() => loadRenglones()}
      />
    </Card>
  )
}

export default RenglonesPage