'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'

import CardContent from '@mui/material/CardContent'

import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import OptionMenu from '@core/components/option-menu'

import { GetOffertas, ActiveCategory, InactivarCategory } from '@/libs/OffersApi/categoriaRequest'

import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

// import DialogCreatePremio from '@/components/Sorteo/DialogModificarPremio'
import DialogCrearOferta from '@/components/Offers/DialogCrearOferta'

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

import type { OfertasType } from '@/types/apps/Offers/Oferta'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import type { SnackbarCloseReason } from '@mui/material'
import { Alert, Snackbar } from '@mui/material'
import { useTour } from '@reactour/tour'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type OfertasTypeWithAction = OfertasType & {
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

// Column Definitions
const columnHelper = createColumnHelper<OfertasTypeWithAction>()

const UserListTable = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(19)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const tableData: OfertasType[] = []
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(tableData)

  const [updateTrigger, setUpdateTrigger] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [type, setType] = useState<number>(0)
  const [dataOffer, setDataOffer] = useState<OfertasType>()

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [open, setOpen] = useState(false)

  const handleClickOpen = (rowdata: any, type: number) => {
    setType(type)
    setDataOffer(rowdata)
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = (type: number) => {
    setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
    setOpenCreate(false)

    setAlert({
      message: type == 1 ? 'Se ha modificado la categoria' : 'Se ha agregado una nueva categoria',
      severity: 'success'
    })
    setOpen(true)
  }

  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return
    }

    setOpen(false)
  }

  const [estadoSelected, setEstadoSelected] = useState<String>('ALL')

  useEffect(() => {
    GetOffertas(empresaId).then(response => {
      let data = response

      if (estadoSelected !== 'ALL') data = response.filter((item: OfertasType) => item.estado === estadoSelected)

      setData(data)
    })
  }, [estadoSelected, updateTrigger, empresaId])

  const menuItems = [
    { id: 'ALL', nombre: 'Todos' },
    { id: 'ACT', nombre: 'Activo' },
    { id: 'INA', nombre: 'Inactivo' }
  ]

  const columns = useMemo<ColumnDef<OfertasTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: 'Modificar',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1)
                    }
                  }
                },
                {
                  text: row.original.estado == 'INA' ? 'Activar' : 'Desactivar',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      const { id, estado } = row.original

                      if (estado == 'INA') {
                        await ActiveCategory({ id, empresaId })
                      } else {
                        await InactivarCategory({ id, empresaId })
                      }

                      setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)

                      // setDeleteTrigger(prevDeleteTrigger => !prevDeleteTrigger) // Invierte el valor actual del estado
                    }
                  }
                }
              ]}
            />
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('nombre', {
        header: 'Categoria',
        cell: ({ row }) => <Typography>{row.original.nombre}</Typography>
      }),
      columnHelper.accessor('estado', {
        header: 'Estado',
        cell: ({ row }) => <Typography>{row.original.estado == 'ACT' ? 'Activo' : 'Inactivo'}</Typography>
      }),
      columnHelper.accessor('descripcion', {
        header: 'Descripcion',
        cell: ({ row }) => <Typography>{row.original.descripcion}</Typography>
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as OfertasType[],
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
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={alert?.severity} variant='filled' sx={{ width: '100%' }}>
          {alert?.message}
        </Alert>
      </Snackbar>
      <Card className='step-20'>
        <DialogCrearOferta
          open={openCreate}
          onClose={handleClose}
          onCloseUpdate={handleCloseUpdate}
          data={dataOffer}
          type={type}
        />
        <CardContent>
          <Grid container spacing={6}>
            <Typography fontSize={30} fontWeight={500} style={{ marginLeft: 15, marginTop: 10 }}>
              Configuracion de Categoria
            </Typography>
          </Grid>
        </CardContent>
        <CardContent>
          <Grid container spacing={6}>
            <Grid item xs={12} sm={4}>
              <CustomTextField
                select
                fullWidth
                id='select-plan'
                value={estadoSelected}
                onChange={e => setEstadoSelected(e.target.value)}
                SelectProps={{ displayEmpty: true }}
              >
                {menuItems.map(item => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>
        </CardContent>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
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
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar Nombre'
              className='is-full sm:is-auto'
            />
            <Button
              color='secondary'
              variant='tonal'
              startIcon={<i className='tabler-upload' />}
              className='is-full sm:is-auto'
            >
              Export
            </Button>
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={() => handleClickOpen(null, 0)}
              className='is-full sm:is-auto step-21'
            >
              Crear Categoria
            </Button>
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
                    No se encontro ningun registro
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
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default UserListTable
