'use client'

// React Imports
import { useState, useEffect, useMemo, useRef } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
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
import CustomAvatar from '@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'

import Buttonexport from '@/components/utils/Buttonexport'
import { GetSucursales, InactivarSucursal, ActivarSucursal, DeleteSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import CircularProgress from '@mui/material/CircularProgress'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'
import { GetEmpresasByEmpresaid } from '@/libs/UserData'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'

import DialogCreateSucursales from '@/components/MyCompanyComponets/Sucursales/DialogCreateSucursales'
import ModificarSucursales from '@/components/MyCompanyComponets/Sucursales/ModificarSucursales'
import DialogVerMesas from './DialogVerMesas'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type optionsEmpresas = {
  empresaid: number
  nombre: string
  rnc: string
}[]

type CustomerTypeWithAction = SucursalesTypes & {
  action?: string
}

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
} & Omit<TextFieldProps, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

type Props = {
  SucursalesData: SucursalesTypes[]
  params: any
}

// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const SucursalesListTable = ({ params }: Props) => {
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<SucursalesTypes[]>([])
  const [datatable, setdatatable] = useState<any>()
  const [globalFilter, setGlobalFilter] = useState('')
  const [status, setStatus] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = sessionStorage.getItem('sucursales_status_filter')
        if (saved && ['All', 'ACT', 'INA'].includes(saved)) {
          return saved
        }
      }
    } catch {
      // ignore
    }

    return 'ACT'
  })
  const [create, setCreate] = useState<boolean>(false)
  const [sucursalMesas, setSucursalMesas] = useState<SucursalesTypes | null>(null)
  const [modificar, setModificar] = useState<boolean>(false)
  const [prevStatus, setPrevStatus] = useState(status)
  const statusRef = useRef(status)

  useEffect(() => {
    statusRef.current = status
  }, [status])

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus)
    statusRef.current = newStatus
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('sucursales_status_filter', newStatus)
      }
    } catch {
      // ignore
    }
  }

  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, Values.empresaId).data as optionsEmpresas
  const [empresa, setEmpresa] = useState(Values.empresaId)
  const [isLoading, setIsLoading] = useState(true)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const isPalaPizza = Number(Values.empresaId) === 1339
  
  const param = {
    rnc: Values.rnc,
    status: status
  }

  const SucursalesData = UseFidelizacionHook(GetSucursales, param)

  const dataStatus = [
    {
      name: 'Todos',
      id: 'All'
    },
    {
      name: 'Activo',
      id: 'ACT'
    },
    {
      name: 'Inactivo',
      id: 'INA'
    }
  ]

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const Refrescardata = () => {
    setIsLoading(true)
    const currentStatus = statusRef.current || sessionStorage.getItem('sucursales_status_filter') || status || 'ACT'

    GetSucursales({ rnc: Values.rnc, status: currentStatus })
      .then(res => {
        setData(Array.isArray(res) ? res : [])
      })
      .catch(error => {
        console.error('Error fetching sucursales:', error)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  useEffect(() => {
    if (SucursalesData.data) {
      setData(Array.isArray(SucursalesData.data) ? SucursalesData.data : [])
      setIsLoading(false)
    }
  }, [SucursalesData.data])

  useEffect(() => {
    if (status !== prevStatus) {
      Refrescardata()
      setPrevStatus(status)
    }
  }, [status, prevStatus])

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null)
      }, 4000)

      return () => clearTimeout(timer)
    }
  }, [alert])

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              submoduloId={SUBMODULE_IDS.SUCURSALES}
              options={[
                ...(isPalaPizza
                  ? [
                      {
                        text: 'Ver mesas',
                        icon: 'tabler-eye text-[22px]',
                        linkProps: {},
                        menuItemProps: {
                          onClick: () => {
                            setSucursalMesas(row.original)
                          }
                        }
                      }
                    ]
                  : []),
                {
                  text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.modificar,
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.MODIFICAR_SUCURSAL,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    onClick: () => {
                      setModificar(true)
                      setdatatable(row.original)
                    }
                  }
                },
                {
                  text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Activar,
                  icon: 'tabler-check text-[22px]',
                  accionId: ACTION_IDS.ACTIVAR_SUCURSAL,
                  menuItemProps: {
                    onClick: () => {
                      ActivarSucursal({ sucursalid: row.original.empresaid, usuarioid: Values.usuarioid, empresaid: Values.empresaId })
                        .then(response => {
                          setAlert({ message: response, severity: 'success' })
                          Refrescardata()
                        })
                        .catch(error => {
                          setAlert({ message: error, severity: 'success' })
                        })
                    }
                  }
                },
                {
                  text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Desactivar,
                  icon: 'tabler-ban text-[22px]',
                  accionId: ACTION_IDS.DESACTIVAR_SUCURSAL,
                  menuItemProps: {
                    onClick: () => {
                      InactivarSucursal({ sucursalid: row.original.empresaid, usuarioid: Values.usuarioid, empresaid: Values.empresaId })
                        .then(response => {
                          setAlert({ message: response, severity: 'success' })
                          Refrescardata()
                        })
                        .catch(error => {
                          setAlert({ message: error, severity: 'success' })
                        })
                    }
                  }
                },
                {
                  text: 'Eliminar',
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_SUCURSAL,
                  menuItemProps: {
                    onClick: () => {
                      DeleteSucursal({ rnc: row.original.rnc, usuarioid: Values.usuarioid, empresaid: Values.empresaId })
                        .then(response => {
                          setAlert({ message: response, severity: 'success' })
                          Refrescardata()
                        })
                        .catch(error => {
                          setAlert({ message: String(error), severity: 'error' })
                        })
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-18'
                  tourClass='step-19'
                  tourProps={18}
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Sucursales,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('rnc', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.sucursalid,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.rnc}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.status,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.status}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('pais', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Pais,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.bandera })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.pais}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('estado2', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estado2}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('ciudad', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.ciudad}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    [params, isPalaPizza, status]
  )

  const table = useReactTable({
    data: data as SucursalesTypes[],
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
    enableRowSelection: true,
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

  const handleOnClick = () => {
    setCreate(true)
  }

  const handleClose = () => {
    setCreate(false)
    setModificar(false)
  }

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
        {isPalaPizza && sucursalMesas && (
          <DialogVerMesas
            sucursal={sucursalMesas}
            onClose={() => setSucursalMesas(null)}
          />
        )}
        <DialogCreateSucursales open={create} onClose={handleClose} Refrescardata={Refrescardata} />
        <ModificarSucursales
          open={modificar}
          showPaymentMethods={isPalaPizza}
          dataTable={datatable}
          onClose={handleClose}
          Refrescardata={Refrescardata}
        />
        <Grid container spacing={6}>
          <Grid item xs={15} sm={6} md={4} lg={2}>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
              <Typography
                variant='h1' // Cambia el tamaño de la letra a un tamaño grande (h4)
                fontWeight='bold' // Aplica negritas al texto
                className='font-medium'
                color='text.primary'
              >
                {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Sucursales}
              </Typography>
            </CardContent>
          </Grid>
        </Grid>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={8} className='step-13'>
            <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                fullWidth
                required
                id='select-company'
                value={empresa}
                onChange={e => setEmpresa(Number(e.target.value))}
                SelectProps={{ displayEmpty: true }}
              >
                {optionsEmpresas.map((option: any) => (
                  <MenuItem key={option.empresaid} value={option.empresaid}>
                    {option.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={15} sm={8} md={5} lg={2}>
              <CustomTextField
                select
                fullWidth
                required
                id='select-company'
                value={status}
                onChange={e => handleStatusChange(String(e.target.value))}
                SelectProps={{ displayEmpty: true }}
              >
                {dataStatus.map((option: any) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>
        </CardContent>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder={TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Buscar}
                className='is-[250px] step-14'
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
            <div className='step-15'>
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_SUCURSALES}>
                <Buttonexport data={data} />
              </AccionPermisoWrapper>
            </div>
            <AccionPermisoWrapper accionId={ACTION_IDS.NUEVA_SUCURSAL}>
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                className='is-full sm:is-auto step-16'
                onClick={handleOnClick}
              >
                {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.NuevaSucursal}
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
            {table.getFilteredRowModel().rows.length === 0 ? isLoading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                    <CircularProgress disableShrink />
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                    No hay datos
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
                    );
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
    </>
  )
}

export default SucursalesListTable
