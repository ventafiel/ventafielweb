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

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { Checkbox, Chip, IconButton } from '@mui/material'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

import CustomAvatar from '@/@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'
import type { ClientesType, ConfiguracionType } from '@/types/apps/Suscripciones/SuscripcionesType'
import { ActivarSuscripcionUsuario, InactivarSuscripcionUsuario, ReporteSuscripciones, ReporteSuscripcionesUsuarioEmpresa } from '@/libs/Suscripciones/SuscripcionesRequestApi'
import { updateTable } from '../Tutorial/atom'
import { useAtom } from 'jotai'
import { format } from 'date-fns'
import Swal from 'sweetalert2'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = ClientesType & {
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

const TableSuscripcionesCliente = () => {

  const param = useParams()
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [update, setUpdate] = useAtom(updateTable)

  const [data, setData] = useState<Array<ClientesType>>([])
  const [tipoSuscripcion, setTipoSuscripcion] = useState<Array<ConfiguracionType>>([])
  const [suscripcionID, setSuscripcionID] = useState(0)
  const [filterData, setFilterData] = useState<Array<ClientesType>>([])
  const [estado, setEstado] = useState<string>('TODOS')

  useEffect(() => {
    ReporteSuscripciones(valor.empresaId).then(response => {
      setTipoSuscripcion(response)
    })
  }, [])


  useEffect(() => {
    const params = {
      empresaId: valor.empresaId,
      suscripcionId: suscripcionID
    }

    ReporteSuscripcionesUsuarioEmpresa(params).then((response) => {
      setData(response)
    })
  }, [update, suscripcionID])

  useEffect(() => {
    if (estado == 'TODOS') {

      setFilterData(data)

    } else if (estado == 'ACT') {

      const filteredData = data.filter(item => item.status === 'ACT');

      setFilterData(filteredData)
    } else if (estado == 'INA') {

      const filteredData = data.filter(item => item.status === 'INA');

      setFilterData(filteredData)
    }
  }, [estado, data])

  const handleChangeStatus = (currentStatus: string, usuarioId: number, suscripcionid: number, empresaid: number, suscripcionUsuarioid: number) => {
    const params = {
      usuarioid: usuarioId,
      suscripcionid: suscripcionid,
      empresaid: empresaid,
      suscripcionUsuarioid: suscripcionUsuarioid
    }

    if (currentStatus === 'act' || currentStatus === 'ACT') {

      InactivarSuscripcionUsuario(params).then(() => {
        setUpdate(prev => !prev)
      })

    } else {

      ActivarSuscripcionUsuario(params).then(() => {
        setUpdate(prev => !prev)
      })
    }
  }

  const handleDeleteUsuario = () => {
    Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esta acción",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar!',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {

        /*  DeleteProspecto(rowdata.id) */
        setUpdate(prev => !prev)
        Swal.fire(
          'Eliminado!',
          'La suscripcion del usuario ha sido eliminada.',
          'success'
        );

      }
    });
  }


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

      columnHelper.accessor('id', {
        header: '#',
        cell: ({ row }) => (
          <div className='flex items-start gap-3'>
            <Typography className='font-medium text-indigo-600'>
              # {row.original.id}
            </Typography>
          </div>
        )
      }),

      columnHelper.accessor('status', {
        header: TraduccionPages(param).Suscripciones.TablaClientes.estado,
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.status == 'ACT' ? (
              <Chip label={`${TraduccionPages(param).Suscripciones.TablaClientes.activo}`} color='success' size='small' variant='tonal' />
            ) : (
              <Chip label={`${TraduccionPages(param).Suscripciones.TablaClientes.inactivo}`} color='error' size='small' variant='tonal' />
            )}
          </Typography>
        )
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(param).Suscripciones.TablaClientes.cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.foto })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
              <Typography className='font-medium' color='text.secundary'>
                {row.original.correo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('id', {
        header: TraduccionPages(param).Suscripciones.TablaClientes.total,
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.id}
          </Typography>
        )
      }),
      columnHelper.accessor('fechacreacion', {
        header: TraduccionPages(param).Suscripciones.TablaClientes.fecha_de_asunto,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fechacreacion
                  ? format(new Date(row.original.fechacreacion), 'dd/MM/yyyy')
                  : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: TraduccionPages(param).Suscripciones.TablaClientes.balance,
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.status == 'ACT' ? (
              <Chip label={`${TraduccionPages(param).Suscripciones.TablaClientes.pago}`} color='success' size='small' variant='tonal' />
            ) : (
              <Chip label={`${'800'}`} color='error' size='small' variant='tonal' />
            )}
          </Typography>
        )
      }),
      columnHelper.accessor('action', {
        header: TraduccionPages(param).Suscripciones.TablaClientes.acciones,
        cell: ({ row }) => (
          <div className='flex justify-start'>
            <IconButton color='secondary' onClick={() => { handleDeleteUsuario() }}>
              <i className='tabler-trash text-[23px]'></i>
            </IconButton>
            <IconButton color='secondary' onClick={() => { handleChangeStatus(row.original.status, row.original.usuarioid, row.original.suscripcionid, row.original.empresaid, row.original.id) }}>
              {row.original.status == 'ACT' || row.original.status == 'act' ? (
                <i className='tabler-eye text-[23px]'></i>
              ) : (<i className='tabler-eye-off text-[23px]'></i>)}
            </IconButton>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[

              ]}
            />
          </div>
        ),
        enableSorting: false
      })
    ],
    []
  )

  const table = useReactTable({
    data: filterData as ClientesType[],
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

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  return (
    <div>
      <Card>
        <CardContent className="flex justify-between items-start md:items-center md:flex-row gap-4">
          <div className="flex items-center gap-2">
            <CustomTextField
              select
              value={table.getState().pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              className="is-[70px]"
            >
              <MenuItem value="10">10</MenuItem>
              <MenuItem value="25">25</MenuItem>
              <MenuItem value="50">50</MenuItem>
            </CustomTextField>
          </div>

          <div className="flex flex-col sm:flex-row is-full sm:is-auto items-end sm:items-center gap-4">
            <DebouncedInput
              value={globalFilter ?? ""}
              onChange={(value) => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(param).Suscripciones.TablaClientes.buscar}
              className="is-[250px]"
            />
            <CustomTextField
              select
              value={suscripcionID}
              onChange={(e) => setSuscripcionID(Number(e.target.value))}
              className="is-[250px]"
            >
              <MenuItem value={0}>{TraduccionPages(param).Suscripciones.TablaClientes.tipo_de_suscripcion}</MenuItem>
              {
                tipoSuscripcion.map(option => (
                  <MenuItem key={option.id} value={option.id}>{option.nombre}</MenuItem>
                ))
              }

            </CustomTextField>
            <CustomTextField
              select
              value={estado}
              className="is-[150px]"
              onChange={(e) => setEstado(e.target.value)}
            >
              <MenuItem value="TODOS">{TraduccionPages(param).Suscripciones.TablaClientes.todos}</MenuItem>
              <MenuItem value="ACT">{TraduccionPages(param).Suscripciones.ConfiguracionPage.activos}</MenuItem>
              <MenuItem value="INA">{TraduccionPages(param).Suscripciones.ConfiguracionPage.inactivos}</MenuItem>
            </CustomTextField>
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
    </div>
  )
}

export default TableSuscripcionesCliente
