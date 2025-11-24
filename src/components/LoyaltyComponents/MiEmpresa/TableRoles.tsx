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

import { /*GetProducts, GetRol,*/ DeleteRol } from '@/libs/MiEmpresaApi/UserList'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { Roles } from '@/types/apps/MiEmpresa/RolesTypes'
import CircularProgress from '@mui/material/CircularProgress'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'
import CreateRol from './CreateNewRol'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import OptionMenu from '@/@core/components/option-menu'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

//import type { ProductoType } from '../../../types/apps/MiEmpresa/UsuariosTypes';
import DialogConfigRoles from './DialogConfigRoles'
import { getModuleIcon, getModuleName } from '@/utils/moduleIcons'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = Roles & {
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
  Refrescardata: () => void

  params: any
}

// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const TableRolessPlataforma = ({ UserTerminalesData, params, Refrescardata }: Props) => {
  // const [pais, setPais] = useState<string>('') // Cambiado de string[] a string

  const Values = JSON.parse(localStorage.getItem('Values')!)
  const { tipoUsuariO } = JSON.parse(localStorage.getItem('Values')!)

  const [ViewModal, SetViewModal] = useState(false)
  const [ViewAccesos, SetViewAccesos] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [rolid, setRolid] = useState<number>(0)

  // const [, SetAccesos] = useState([])
  const [Roles,] = useState([])

  //const [, SetProductos] = useState<ProductoType | undefined>()

  /*const OpenModalCreateNewUser = () => {
    SetRoles([])
    SetViewModal(true)
  }*/

  const OpenCreateRol = () => {
    SetViewAccesos(true)
  }

  const OncloseHandler = () => {
    SetViewModal(false)
  }

  const OncloseHandlerAccesos = () => {
    SetViewAccesos(false)
    setIsEdit(false)
    setRolid(0)
    Refrescardata()
  }

  /*const HandlerAccesos = async (rolid: number) => {
    const Params = {
      empresaId: Values.empresaId,
      RolId: rolid
    }

    const DataRequest = await GetRol(Params)
    const ProductosRequest = await GetProducts(Params)

    SetAccesos(...[DataRequest])
    SetProductos(...[ProductosRequest])
    SetViewAccesos(true)
  }*/

  const HandlerDelete = async (row: any) => {
    const Params = { rolid: row.rolid, clienteid: row.clienteid, empresaId: Values.empresaId, usuarioid: Values.usuarioid }

    await DeleteRol(Params).then(() => Refrescardata())
  }

  /*const HandlerRol = async (row: any) => {
    const Params: any = {
      Rol: [{ rolid: row.rolid, nombre: row.nombre }]
    }
 
    SetRoles(...[Params])
    SetViewModal(true)
  }*/

  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[UserTerminalesData])

  useEffect(() => {
    setData(UserTerminalesData)
  }, [UserTerminalesData])

  const [globalFilter, setGlobalFilter] = useState('')

  // const Refrescardata = () => {
  //   const DataRequest = UseFidelizacionHook(GetRolesList, Values.empresaId)

  //   // // setData([])

  //   // if (DataRequest.data && typeof DataRequest.data === 'object') {
  //   //   setTimeout(() => {
  //   //     // setData([DataRequest.data])
  //   //   }, 300)
  //   // }

  //   // GetSucursales(param).then(res => {
  //   //   setData([])

  //   // })
  // }

  // Hooks

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.NombreRol,
        cell: ({ row }) => (
          <div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <PermisosAcciones
                submoduloId={(tipoUsuariO == 'c') ? SUBMODULE_IDS.CLIENT_MY_ACCOUNT :
                  SUBMODULE_IDS.USUARIOS_MI_EMPRESA
                }
                options={[
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Modificar,
                    icon: 'tabler-edit text-[22px]',
                    accionId: ((tipoUsuariO == 'c') ? ACTION_IDS.CLIENT_MODIFICAR_ROL : ACTION_IDS.EDITAR_ROL),
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setIsEdit(true)
                        setRolid(row.original.rolid)
                        SetViewAccesos(true)
                      }
                    }
                  },
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Eliminar,
                    icon: 'tabler-trash text-[22px]',
                    accionId: (tipoUsuariO == 'c') ? ACTION_IDS.CLIENT_ELIMINAR_ROL : ACTION_IDS.ELIMINAR_ROL,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        HandlerDelete(row.original)
                      }
                    }
                  }
                ]}
              >
                {(filteredOptions) => (
                  <OptionMenu
                    iconClassName='text-[22px] text-textSecondary step-31'
                    tourClass='step-32'
                    tourProps={31}
                    options={filteredOptions}
                  />
                )}
              </PermisosAcciones>
            </div>
            <div style={{ display: 'inline-block' }}>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: 'Accesos',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                <div className='flex items-center gap-1'>
                  {row.original.modulos?.map(modulo => (
                    <Button
                      key={modulo.moduloid}
                      variant="tonal"
                      size="small"
                      title={getModuleName(modulo?.moduloid, params)}
                      sx={{
                        cursor: 'default',
                        minWidth: '28px',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        padding: 0
                      }}
                    >
                      <i className={getModuleIcon(modulo?.moduloid, params) + ' text-[20px]'} />
                    </Button>
                  ))}
                </div>
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: '          ',
        cell: ({ }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: '        ',
        cell: ({ }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as Roles[],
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
    <Card className='overflow-x-hidden'>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4 overflow-x-hidden'>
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
          <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ROLES}>
            <Buttonexport data={data} />
          </AccionPermisoWrapper>
          <AccionPermisoWrapper accionId={ACTION_IDS.NUEVO_ROL}>
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={() => { OpenCreateRol() }}
              className='is-full sm:is-auto step-29'
            >
              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.NuevoRol}
            </Button>
          </AccionPermisoWrapper>
        </div>
      </CardContent>
      <div >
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
        <CreateRol
          open={ViewModal}
          Refrescardata={Refrescardata}
          onClose={OncloseHandler}
          Filtros={Roles != null ? Roles : []}
          params={useParams()}
        />

        <DialogConfigRoles
          open={ViewAccesos}
          isEdit={isEdit}
          handleClose={OncloseHandlerAccesos}
          rolid={rolid}
        />
        {/* <Accesoss
          open={ViewAccesos}
          onClose={OncloseHandlerAccesos}
          Filtros={Accesos != null ? Accesos : []}
          Products={Productos}
        />*/}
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

export default TableRolessPlataforma
