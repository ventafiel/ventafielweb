'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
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

import { GetRolesList, DeleteUsuario, GetUser } from '@/libs/MiEmpresaApi/UserList'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'
import CreateUser from './CreateNewUser'
import UsuarioRol from './UsuarioRol'
import CustomAvatar from '@core/components/mui/Avatar'
import CircularProgress from '@mui/material/CircularProgress'
import { ChangePasswordUserPlataforma, ChangePasswordDirect } from '@/libs/LoginApi/LoginRequestApi'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import OptionMenu from '@/@core/components/option-menu'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'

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
  const [Asignar] = useState([])
  const [NewUSer, SetNewUSer] = useState([])
  const [openChangePasswordDialog, setOpenChangePasswordDialog] = useState(false)
  const [selectedUserForPasswordChange, setSelectedUserForPasswordChange] = useState<Usuario | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const [sucursales, setSucursales] = useState<SucursalesTypes[]>([])
  const [selectedSucursal, setSelectedSucursal] = useState<string>('0')

  const OpenModalCreateNewUser = async () => {
    const DataRequest = await GetRolesList(Values.empresaId)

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

  /* const HandlerAsignarRol = async (row: any) => {
     const DataRequest = await GetRolesList(Values.empresaId)
 
     const Params: any = {
       Roles: [...DataRequest],
       Usuario: [{ usuarioid: row.usuarioid, nombre: row.nombre }],
       Rol: row.rol
     }
 
     SetAsignar(...[Params])
     SetViewAsignar(true)
   }*/

  const HandlerModificar = async (row: any) => {
    const DataRequest = await GetRolesList(Values.empresaId)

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

  const handleOpenChangePasswordDialog = (user: Usuario) => {
    setSelectedUserForPasswordChange(user)
    setNewPassword('')
    setConfirmPassword('')
    setPasswordError(null)
    setOpenChangePasswordDialog(true)
  }

  const handleCloseChangePasswordDialog = () => {
    setOpenChangePasswordDialog(false)
    setSelectedUserForPasswordChange(null)
    setNewPassword('')
    setConfirmPassword('')
    setPasswordError(null)
  }

  const handleSubmitChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      setPasswordError('La contraseña y la confirmación son requeridas.')

      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Las contraseñas no coinciden.')

      return
    }

    if (!selectedUserForPasswordChange) {
      return
    }

    try {
      const params = {
        userId: Number(Values.usuarioid),
        newPassword,
        confirmPassword,
        userPasswordId: String(selectedUserForPasswordChange.usuarioid),
        empresaId: Number(Values.empresaId)
      }

      const resp = await ChangePasswordDirect(params)

      setAlert({ message: String(resp), severity: 'success' })
      handleCloseChangePasswordDialog()
    } catch (error) {
      setAlert({ message: (error as Error)?.message || 'Ocurrió un error', severity: 'error' })
    }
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

  useEffect(() => {
    if (!Values?.rnc) return

    GetSucursales({ rnc: Values.rnc, status: 'ACT' }).then(res => {
      setSucursales(res)
    })
  }, [Values?.rnc])

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('usuarioid', {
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
                    accionId: ACTION_IDS.MODIFICAR_USUARIO_LISTA,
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
                    accionId: ACTION_IDS.ELIMINAR_USUARIO_LISTA,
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
                    accionId: ACTION_IDS.RESTABLECER_CLAVE_USUARIO,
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
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.CambiarPasswordDirecto,
                    icon: 'tabler-lock text-[22px]',
                    accionId: ACTION_IDS.CAMBIAR_PASSWORD_USUARIO,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        handleOpenChangePasswordDialog(row.original)
                      }
                    }
                  }
                ]}
              >
                {(filteredOptions) => (
                  <OptionMenu
                    iconClassName='text-[22px] text-textSecondary step-25'
                    tourClass='step-26'
                    tourProps={25}
                    options={filteredOptions}
                  />
                )}
              </PermisosAcciones>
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
      })
    ],
    [HandlerDeleteUser, HandlerModificar]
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

            <CustomTextField
              select
              value={selectedSucursal}
              onChange={e => setSelectedSucursal(String(e.target.value))}
              className='is-[270px]'
            >
              <MenuItem value='0'>Todas las sucursales</MenuItem>
              {sucursales.map(sucursal => (
                <MenuItem key={sucursal.rnc} value={sucursal.rnc}>
                  {sucursal.nombre}
                </MenuItem>
              ))}

            </CustomTextField>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_LISTA_USUARIOS}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.NUEVO_USUARIO_LISTA}>
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                onClick={OpenModalCreateNewUser}
                className='is-full sm:is-auto step-22'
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
          <Dialog
            open={openChangePasswordDialog}
            onClose={handleCloseChangePasswordDialog}
            maxWidth='xs'
            fullWidth
            PaperProps={{ sx: { borderRadius: 3 } }}
          >
            <DialogTitle sx={{ textAlign: 'center', fontSize: '1.5rem' }}>
              Cambiar contraseña de {selectedUserForPasswordChange?.nombre ?? ''}
            </DialogTitle>
            <DialogContent sx={{ pt: 3, px: 3 }}>
              <CustomTextField
                fullWidth
                type='password'
                label='Nueva contraseña'
                value={newPassword}
                onChange={e => {
                  setNewPassword(e.target.value)
                  setPasswordError(null)
                }}
                sx={{ mb: 3 }}
              />
              <CustomTextField
                fullWidth
                type='password'
                label='Confirmar contraseña'
                value={confirmPassword}
                onChange={e => {
                  setConfirmPassword(e.target.value)
                  setPasswordError(null)
                }}
                error={Boolean(passwordError)}
                helperText={passwordError ?? ''}
              />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
              <Button variant='outlined' onClick={handleCloseChangePasswordDialog}>
                Cancelar
              </Button>
              <Button variant='contained' onClick={handleSubmitChangePassword}>
                Guardar
              </Button>
            </DialogActions>
          </Dialog>
          <CreateUser
            Refrescardata={Refrescardata}
            open={ViewModal}
            onClose={OncloseHandler}
            Filtros={NewUSer != null ? NewUSer : []}
            params={useParams()}
            sucursales={sucursales}
          />
          <UsuarioRol
            open={ViewAsignar}
            Refrescardata={Refrescardata}
            onClose={OncloseHandler}
            Filtros={Asignar != null ? Asignar : []}
            params={useParams()}
          />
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
