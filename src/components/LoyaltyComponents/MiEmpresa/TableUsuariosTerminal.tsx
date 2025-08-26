'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'

// import Grid from '@mui/material/Grid'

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
import DialogCreaNewUserTerminal from './DialogCreaNewUserTerminal'
import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { Usuarios } from '@/types/apps/MiEmpresa/UsuariosTerminalesTypes'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
import OptionMenu from '@/@core/components/option-menu'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { DeleteUsuarioTerminal } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import CircularProgress from '@mui/material/CircularProgress'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = Usuarios & {
  action?: string
}

// type InvoiceStatusObj = {
//   [key: string]: {
//     icon: string
//     color: ThemeColor
//   }
// }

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

// // Vars
// const invoiceStatusObj: InvoiceStatusObj = {
//   Sent: { color: 'secondary', icon: 'tabler-send-2' },
//   Paid: { color: 'success', icon: 'tabler-check' },
//   Draft: { color: 'primary', icon: 'tabler-mail' },
//   'Partial Payment': { color: 'warning', icon: 'tabler-chart-pie-2' },
//   'Past Due': { color: 'error', icon: 'tabler-alert-circle' },
//   Downloaded: { color: 'info', icon: 'tabler-arrow-down' }
// }

type Props = {
  params: any
  UserTerminalesData: Usuarios[]
  Refrescardata: () => void
}

// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const SucursalesListTable = ({ UserTerminalesData, params, Refrescardata }: Props) => {
  console.log(UserTerminalesData)
  const Values = JSON.parse(localStorage.getItem('Values')!)

  // const [pais, setPais] = useState<string>('') // Cambiado de string[] a string

  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[UserTerminalesData])
  const [ViewModal, SetViewModal] = useState(false)

  useEffect(() => {
    setData(UserTerminalesData)
  }, [UserTerminalesData])

  const [globalFilter, setGlobalFilter] = useState('')

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  // Hooks
  const [NewUSer, SetNewUSer] = useState([])

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('clave', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.UsuarioID,
        cell: ({ row }) => (
          <div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <PermisosAcciones
                submoduloId={SUBMODULE_IDS.USUARIOS_MI_EMPRESA}
                options={[
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Modificar,
                    icon: 'tabler-edit text-[22px]',
                    accionId: ACTION_IDS.MODIFICAR_USUARIO_TERMINAL,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        HandlerModificar(row.original)
                      }
                    }
                  },
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Eliminar,
                    icon: 'tabler-trash text-[22px]',
                    accionId: ACTION_IDS.ELIMINAR_USUARIO_TERMINAL,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        DeleteUsuarioTerminal({ usuarioid: row.original.usuarioId, empresaid: Values.empresaId, currentUser: Values.usuarioid }, Values.rnc)
                        Refrescardata()
                      }
                    }
                  }
                ]}
              >
                {(filteredOptions) => (
                  <OptionMenu
                    iconClassName='text-[22px] text-textSecondary'
                    options={filteredOptions}
                  />
                )}
              </PermisosAcciones>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('usuarioId', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Codigo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.usuarioId}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('usuario', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.NombreUsuario,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.foto })}

            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.usuario}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('turno', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Turno,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.turno}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('limite', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Limite,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.limite}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('administrador', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Administrador,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.administrador}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('recarga_celular', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.RecargaCelular,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.recarga_celular}
              </Typography>
            </div>
          </div>
        )
      })

      // columnHelper.accessor('direccion1', {
      //   header: 'Dirreccion',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.direccion1}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),
    ],
    []
  )

  // useEffect(() => {
  //   const filteredData = invoiceData?.filter(invoice => {
  //     if (status && invoice.invoiceStatus.toLowerCase().replace(/\s+/g, '-') !== status) return false

  //     return true
  //   })

  //   setData(filteredData)
  // }, [status,])

  const table = useReactTable({
    data: data as Usuarios[],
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

  // const getAvatar = (params: Pick<SucursalesTypes, 'avatar' | 'Nombre'>) => {
  //   const { avatar, Nombre } = params

  //   if (avatar) {
  //     return <CustomAvatar src={avatar} skin='light' size={34} />
  //   } else {
  //     return (
  //       <CustomAvatar skin='light' size={34}>
  //         {getInitials(Nombre as string)}
  //       </CustomAvatar>
  //     )
  //   }
  // }

  //   useEffect(() => {
  //     const filteredData = UserTerminalesData?.filter(sucursal => {
  //       if (
  //         (pais && sucursal.Country !== pais)
  //       )
  //         return false

  //       return true
  //     })

  //     setData(filteredData)
  //   }, [pais, UserTerminalesData, setData])

  const Close = () => {
    SetViewModal(false)
  }

  const HandlerModificar = async (row: any) => {
    // const Params: any = {
    //   User: [...row]
    // }

    SetNewUSer(row)
    SetViewModal(true)
  }

  return (
    <Card>
      <DialogCreaNewUserTerminal
        open={ViewModal}
        onClose={Close}
        params={useParams()}
        datos={NewUSer}
        Refrescardata={Refrescardata}
      />
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Buscar}
              className='is-[250px]'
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
          <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_USUARIOS_TERMINAL}>
            <Buttonexport data={data} />
          </AccionPermisoWrapper>
          <AccionPermisoWrapper accionId={ACTION_IDS.NUEVO_USUARIO_TERMINAL}>
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              className='is-full sm:is-auto step-36'
              onClick={() => {
                SetNewUSer([])
                SetViewModal(true)
              }}
            >
              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.NuevoUsuario}
            </Button>
          </AccionPermisoWrapper>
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
                  <CircularProgress />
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
  )
}

export default SucursalesListTable
