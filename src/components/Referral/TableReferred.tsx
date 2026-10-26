'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'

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

import Buttonexport from '@/components/utils/Buttonexport'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'
import DialogNuevoReferido from './DialogNuevoReferido'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { GetReferidos } from '@/libs/ReferimientosAPi/ReferimientosRequest'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import type { ReferidoType } from '@/types/apps/Referimientos/ReferidoType'
import CustomAvatar from '@/@core/components/mui/Avatar'

// import { Button } from '@mui/material'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = ReferidoType & {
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

const columnHelper = createColumnHelper<ProductsTypesWithAction>()

const TableReferimientos = ({ code }: { updateCards: () => void, code: string }) => {
  const params = useParams()
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [data, setData] = useState<Array<ReferidoType>>([])
  const [updated, setUpdateTable] = useState(false)


  useEffect(() => {
    GetReferidos(valor.empresaId).then(response => {
      if (Array.isArray(response)) {
        setData(response)
      }
    })

  }, [updated])

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  // const handlerClikc = async () => {

  //   if (code.length == 0) {

  //     const params = {
  //       Empresa: valor.empresaId,
  //       Usuario: valor.usuarioid
  //     }

  //     const codigo = await InsertReferimiento(params)

  //     code = codigo;

  //   }



  //   setUpdateTable(true)

  // }


  const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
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

      columnHelper.accessor('Nombre', {
        header: TraduccionPages(params).Referimiento.ReferidosTabla.cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.Nombre}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Telefono', {
        header: TraduccionPages(params).Referimiento.ReferidosTablaDetalles.telefono,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.Telefono}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Correo', {
        header: 'Correo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.Correo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Estado', {
        header: TraduccionPages(params).Referimiento.ReferidosTablaDetalles.completado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              {row.original.Estado === 1 ?
                <Typography className='font-medium' color='text.primary'>
                  <CustomAvatar variant='circular' skin='light' color='success'>
                    <i className={classnames('tabler-check', `text-[28px]`)} />
                  </CustomAvatar>
                </Typography>

                :
                <Typography className='font-medium' color='text.primary'>
                  <CustomAvatar variant='circular' skin='light' color='error'>
                    <i className={classnames('tabler-x', `text-[28px]`)} />
                  </CustomAvatar>
                </Typography>

              }

            </div>
          </div>
        )
      }),
      columnHelper.accessor('FechaRegistro', {
        header: 'Fecha',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {new Date(row.original.FechaRegistro).toLocaleDateString("es-DO")}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('UsuarioName', {
        header: TraduccionPages(params).Referimiento.ReferidosTablaDetalles.referido,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.ImageUrl })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.UsuarioName}
              </Typography>
              <Typography className='font-medium' color='text.secundary'>
                {row.original.UsuarioCorreo}
              </Typography>
            </div>
          </div>
        )
      }),
    ],
    []
  )

  const table = useReactTable({
    data: data as ReferidoType[],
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
    <Card>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
              className='is-[250px] step-2'
            />
          </div>
        </div>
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
          <div className='step-3'>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_REFERIMIENTOS}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
          </div>

          {/* <div className='step-4'>
            <AccionPermisoWrapper accionId={ACTION_IDS.COMPARTIR_LINK}>
              <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto' onClick={() => handlerClikc()}>
                Compartir Link
              </Button>
            </AccionPermisoWrapper>
          </div> */}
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
                  No data available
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

        <DialogNuevoReferido open={updated} setOpen={setUpdateTable} code={code}></DialogNuevoReferido>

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


  )
}

export default TableReferimientos
