'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'

import CardContent from '@mui/material/CardContent'

import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import OptionMenu from '@core/components/option-menu'

import TablePagination from '@mui/material/TablePagination'
import MenuItem from '@mui/material/MenuItem'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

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

import type { PremiosInstaType } from '@/types/apps/Sorteo/PremiosInsta'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import type { PuntosRedimidos } from '@/types/apps/Fidelizacion/PuntosRedimidos'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type PuntosRedimidosTypeWithAction = PuntosRedimidos & {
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

// Column Definitions
const columnHelper = createColumnHelper<PuntosRedimidosTypeWithAction>()

const UserListTable = () => {
  const tableData: PremiosInstaType[] = []

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(tableData)
  const [initDate, setInitDate] = useState<Date>(new Date())
  const [endDate, setEndDate] = useState<Date>(new Date())
  const [operarioId, setOperarioId] = useState('')
  const [tarjetaId, setTarjetaId] = useState('')

  // const [deleteTrigger, setDeleteTrigger] = useState(false)
  // const [updateTrigger, setUpdateTrigger] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')

  const valor = JSON.parse(localStorage.getItem('Values')!)

  console.log('valor', valor)

  const [rncEmpresa, setRncEmpresa] = useState<String>(valor.rnc)

  useEffect(() => {
    // GetPremiosInstantaneos(empresaId).then(response => {
    //   setData(response)
    // })
  }, [])

  const columns = useMemo<ColumnDef<PuntosRedimidosTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('id', {
        header: 'ID',
        cell: ({ row }) => <Typography>{row.original.id}</Typography>
      }),
      columnHelper.accessor('fecha', {
        header: 'FECHA',
        cell: ({ row }) => <Typography>{row.original.fecha}</Typography>
      }),
      columnHelper.accessor('tarjeta', {
        header: 'TARJETA',
        cell: ({ row }) => <Typography>{row.original.tarjeta}</Typography>
      }),
      columnHelper.accessor('puntos', {
        header: 'PUNTOS',
        cell: ({ row }) => <Typography>{row.original.puntos}</Typography>
      }),
      columnHelper.accessor('valor', {
        header: 'VALOR',
        cell: ({ row }) => <Typography>{row.original.puntos}</Typography>
      }),
      columnHelper.accessor('boletos', {
        header: 'BOLETOS',
        cell: ({ row }) => <Typography>{row.original.boletos}</Typography>
      }),
      columnHelper.accessor('identificacion', {
        header: 'IDENTIFICACIÓN',
        cell: ({ row }) => <Typography>{row.original.identificacion}</Typography>
      }),
      columnHelper.accessor('nombre', {
        header: 'NOMBRE',
        cell: ({ row }) => <Typography>{row.original.nombre}</Typography>
      }),
      columnHelper.accessor('detalle', {
        header: 'DETALLE',
        cell: ({ row }) => <Typography>{row.original.detalle}</Typography>
      }),
      columnHelper.accessor('cantidad', {
        header: 'CANTIDAD',
        cell: ({ row }) => <Typography>{row.original.cantidad}</Typography>
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as PremiosInstaType[],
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

  // const getAvatar = (params: Pick<UsersType, 'avatar' | 'fullName'>) => {
  //   const { avatar, fullName } = params

  //   if (avatar) {
  //     return <CustomAvatar src={avatar} size={34} />
  //   } else {
  //     return <CustomAvatar size={34}>{getInitials(fullName as string)}</CustomAvatar>
  //   }
  // }

  return (
    <>
      <Card>
        <Grid container spacing={6}>
          <Grid item xs={15} sm={6} md={4} lg={4}>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
              <h1>Puntos redimidos</h1>
            </CardContent>
          </Grid>
        </Grid>
        <CardContent>
          <Grid container spacing={1}>
            <Grid item xs={12} sm={3}>
              <AppReactDatepicker
                boxProps={{ className: 'is-full' }}
                selected={initDate}
                placeholderText='YYYY-MM-DD'
                dateFormat={'yyyy-MM-dd'}
                onChange={(date: Date) => setInitDate(date)}
                customInput={<CustomTextField fullWidth />}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <AppReactDatepicker
                boxProps={{ className: 'is-full' }}
                selected={endDate}
                placeholderText='YYYY-MM-DD'
                dateFormat={'yyyy-MM-dd'}
                onChange={(date: Date) => setEndDate(date)}
                customInput={<CustomTextField fullWidth />}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <CustomTextField
                fullWidth
                id='select-plan'
                value={tarjetaId}
                placeholder='Numero de Tarjeta'
                onChange={e => setTarjetaId(e.target.value)}
                SelectProps={{ displayEmpty: true }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <CustomTextField
                select
                fullWidth
                id='select-plan'
                value={operarioId}
                placeholder='Operario'
                onChange={e => setOperarioId(e.target.value)}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value='9'>Operario 1</MenuItem>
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
            <Button
              color='secondary'
              variant='tonal'
              startIcon={<i className='tabler-refresh' />}
              className='is-full sm:is-auto'
            >
              Refrescar
            </Button>
            <Button variant='contained' startIcon={<i className='tabler-upload' />} className='is-full sm:is-auto'>
              Exportar a Excel
            </Button>
            <Button variant='contained' startIcon={<i className='tabler-upload' />} className='is-full sm:is-auto'>
              Exportar a archivo de texto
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
