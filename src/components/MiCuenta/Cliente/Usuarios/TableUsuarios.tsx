'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'
import Alert from '@mui/material/Alert'

// import type { ThemeColor } from '@core/types'
import type { Usuario } from '@/types/apps/MiEmpresa/UsuariosTypes'

import { GetRolesByCliente, DeleteUsuario, GetUser } from '@/libs/MiEmpresaApi/UserList'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'
import CreateUser from '@/components/LoyaltyComponents/MiEmpresa/CreateNewUser'
import UsuarioRol from '@/components/LoyaltyComponents/MiEmpresa/UsuarioRol'
import AccesoTarjetasDialog from '@/components/LoyaltyComponents/MiEmpresa/AccesoTarjetasDialog'
import CustomAvatar from '@core/components/mui/Avatar'
import { ChangePasswordUserPlataforma } from '@/libs/LoginApi/LoginRequestApi'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import OptionMenu from '@/@core/components/option-menu'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = Usuario & {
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

// Modales

type Props = {
  UserTerminalesData: any
  params: any
  Refrescardata: () => void
}

// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const TableUsuariosPlataforma = ({ UserTerminalesData, params, Refrescardata }: Props) => {
  // const [pais, setPais] = useState<string>('') // Cambiado de string[] a string

  const Values = JSON.parse(localStorage.getItem('Values')!)
  const [ViewModal, SetViewModal] = useState(false)
  const [ViewAsignar, SetViewAsignar] = useState(false)
  const [Asignar, SetAsignar] = useState([])
  const [NewUSer, SetNewUSer] = useState([])

  const [TarjetasAccess, SetTarjetasAccess] = useState<{ open: boolean; usuario: any | null }>({
    open: false,
    usuario: null
  })

  const OpenModalCreateNewUser = async () => {
    const DataRequest = await GetRolesByCliente(Values.clienteId)

    const Params: any = {
      Roles: [...DataRequest]
    }

    SetNewUSer(...[Params])

    SetViewModal(true)
  }

  const OncloseHandler = () => {
    SetViewModal(false)
    SetViewAsignar(false)
  }

  const HandlerAsignarRol = async (row: any) => {
    const DataRequest = await GetRolesByCliente(Values.clienteId)

    const Params: any = {
      Roles: [...DataRequest],
      Usuario: [{ usuarioid: row.usuarioid, nombre: row.nombre }],
      Rol: row.rol
    }

    SetAsignar(...[Params])
    SetViewAsignar(true)
  }

  const HandlerModificar = async (row: any) => {
    const DataRequest = await GetRolesByCliente(Values.clienteId)

    const UserRequest = await GetUser(row.usuarioid)

    const Params: any = {
      Roles: [...DataRequest],
      User: [...UserRequest]
    }

    SetNewUSer(...[Params])
    SetViewModal(true)
  }

  const HandlerDeleteUser = async (row: any) => {
    const Params = {
      usuarioid: row.usuarioid,
      empresaid: Values.empresaId,
      currentUser: Values.usuarioid
    }

    await DeleteUsuario(Params).then(() => {
      Refrescardata()
    })
  }

  const HandlerAccesoTarjetas = (row: any) => {
    SetTarjetasAccess({
      open: true,
      usuario: row
    })
  }

  const HandleCloseAccesoTarjetas = () => {
    SetTarjetasAccess({
      open: false,
      usuario: null
    })
  }

  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[UserTerminalesData])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  setTimeout(() => {
    setAlert(null)
  }, 10000)

  useEffect(() => {
    setData(UserTerminalesData)
  }, [UserTerminalesData])

  const [globalFilter, setGlobalFilter] = useState('')

  // Hooks
  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('usuarioid', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.UsuarioID,
        cell: ({ row }) => (
          <div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <OptionMenu
                iconClassName='text-[22px] text-textSecondary step-25'
                tourClass='step-26'
                tourProps={25}
                options={[
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Modificar,
                    icon: 'tabler-edit text-[22px]',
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
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.AsignarRol,
                    icon: 'tabler-hierarchy-2 text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        HandlerAsignarRol(row.original)
                      }
                    }
                  },
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Eliminar,
                    icon: 'tabler-trash text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        HandlerDeleteUser(row.original)
                      }
                    }
                  },
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Restablecer,
                    icon: 'tabler-lock text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        ChangePasswordUserPlataforma(row.original, Values.empresaId).then(resp => {
                          setAlert({ message: resp, severity: 'warning' })
                        })
                      }
                    }
                  },
                  {
                    text: 'Acceso tarjetas',
                    icon: 'tabler-credit-card text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        HandlerAccesoTarjetas(row.original)
                      }
                    }
                  }
                ]}
              />
            </div>
            <div style={{ display: 'inline-block' }}>
              <Typography className='font-medium' color='text.primary'>
                {row.original.usuarioid}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.NombreUsuario,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.foto })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('correo', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.CorreoUsuario,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.correo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('rol', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Rol,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.rol}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('siteadmin', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.AdministraSitio,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.siteadmin}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as Usuario[],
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
  return (
    <>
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
      <Card>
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
            <Buttonexport data={data} />
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={OpenModalCreateNewUser}
              className='is-full sm:is-auto step-22'
            >
              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.NuevoUsuario}
            </Button>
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
                    No Data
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
          <CreateUser
            Refrescardata={Refrescardata}
            open={ViewModal}
            onClose={OncloseHandler}
            Filtros={NewUSer != null ? NewUSer : []}
            params={useParams()}
            isCliente={true}
          />
          <UsuarioRol
            open={ViewAsignar}
            Refrescardata={Refrescardata}
            onClose={OncloseHandler}
            Filtros={Asignar != null ? Asignar : []}
            params={useParams()}
            isCliente={true}
          />
          <AccesoTarjetasDialog open={TarjetasAccess.open} onClose={HandleCloseAccesoTarjetas} usuario={TarjetasAccess.usuario} />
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
    </>
  )
}

export default TableUsuariosPlataforma
