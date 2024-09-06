'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import AddCategoryDrawer from '@/components/E-Commerce/Categoria/AddCategoryDrawer'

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

// Type Imports
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'

// Component Imports
//import AddUserDrawer from './AddUserDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { Checkbox, CircularProgress } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import ButtonCrear from './ButtonCrear'

// api
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import OptionMenu from '@/@core/components/option-menu'
import { useTour } from '@reactour/tour'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CategoriaTypeWithAction = CategoriaTypes & {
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

// Vars

// Column Definitions
const columnHelper = createColumnHelper<CategoriaTypeWithAction>()

const TablaCategoria = () => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const { setCurrentStep } = useTour()

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')

  const [data, setData] = useState<CategoriaTypes[]>([])
  const [updated, setUpdateTable] = useState(false)
  const [deleted, setDeleteTable] = useState(false)
  const [open, setOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<CategoriaTypes | null>(null)

  const updateTable = () => {
    setUpdateTable(updated => !updated)
  }

  const deleteTable = () => {
    setDeleteTable(deleted => !deleted)
  }

  const handleClickOpen = (rowdata: CategoriaTypes) => {
    setOpen(true)

    setSelectedCategory(rowdata)
    console.log('DATOS A EDITAR', rowdata)
  }

  useEffect(() => {
    GetAllCategories(valor.empresaId).then(response => {
      if (Array.isArray(response)) {
        const data: any = response.map(item => ({
          ...item,
          isEnable: item.isEnable ? 1 : 0,
          isCategoria_principal: item.isCategoria_principal ? 1 : 0
        }))

        setData(data)
      }
    })
  }, [updated, deleted])

  const columns = useMemo<ColumnDef<CategoriaTypeWithAction, any>[]>(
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
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params).Compras.CategoriaTabla.categoria,
        cell: ({ row }) => (
          <div className='flex flex-wrap justify-between items-center gap-x-4 gap-y-1 is-full'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
              <Typography variant='body2'>{row.original.descripcion}</Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cantidadProducto', {
        header: TraduccionPages(params).Compras.CategoriaTabla.totalProductos,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.cantidadProducto}
          </Typography>
        )
      }),
      columnHelper.accessor('totalGanacias', {
        header: TraduccionPages(params).Compras.CategoriaTabla.totalGanacias,
        cell: (/* { row } */) => (
          <Typography className='capitalize justify-center' color='text.primary'>
            {/* ${row.original.totalGanacias} */}$ 0
          </Typography>
        )
      }),
      columnHelper.accessor('acciones', {
        header: TraduccionPages(params).Compras.CategoriaTabla.acciones,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary step-20'
              tourProps={20}
              tourClass='step-21'
              options={[
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit,
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original)
                      setCurrentStep(21)
                    }
                  }
                },
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.Funciones.Eliminar,
                  icon: 'tabler-trash text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      deleteTable()
                    }
                  }
                }
              ]}
            />
          </div>
        )

        //   (
        //   <div className='flex items-center gap-4'>
        //     <div>
        //       <EditDeleteDropdown
        //         data={row.original}
        //         titulo={TraduccionPages(params)?.Compras.CategoriaDrawer.tituloModificar}
        //         deleteTable={deleteTable}
        //         updateTable={updateTable}
        //       />
        //     </div>
        //   </div>
        // )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as any,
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
    enableRowSelection: true, //enable row selection for all rows
    // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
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

  return (
    <>
      <Card className='step-16'>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder={TraduccionPages(params).Compras.CategoriaTabla.buscarCategoria}
            className='is-full sm:is-auto'
          />

          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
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

            <Buttonexport data={data} />
            <div className='step-17'>
              <ButtonCrear
                buttonTitle={TraduccionPages(params).Compras.CategoriaDrawer.tituloAgregar}
                Dialog={AddCategoryDrawer}
                updateTable={updateTable}
              />
            </div>
          </div>
        </div>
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
                    <CircularProgress disableShrink />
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
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
        />
      </Card>
      <AddCategoryDrawer
        open={open}
        data={selectedCategory}
        titulo={TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.modificar}
        setOpen={value => setOpen(value)}
        updateTable={updateTable}
      />
    </>
  )
}

export default TablaCategoria
