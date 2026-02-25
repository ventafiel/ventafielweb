'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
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
import { format } from 'date-fns'

// import {
//   getAllCustomers,
//   getAllCountries,
//   getAllStates,
//   getAllCities
// } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'
import ButtonCrear2 from './ButtonCrear2'
import SolicitudesClientesEditDrawer from './SolicitudesClientesEditDrawer'
import OptionMenu from '@/@core/components/option-menu'
import DetallesSolicitud from './DetallesSolicitud'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
//import type { Locale } from '@configs/i18n'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

// import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'
import type { SupportRequestMappedType } from '@/types/apps/Request'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { cancelsolicitudcliente, getsolicitudescliente } from '@/libs/ContactosApi/ContactosRequestApi'
import { postEnviarATennos } from '@/libs/ContactosApi/SolicitudRequestApi'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { Alert } from '@mui/material'




declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = SupportRequestMappedType & {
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

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSupport = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const tipoUsuario = valor.tipoUsuariO
  const params = useParams()

  const [mes, setMes] = useState<string>(TraduccionPages(params).Support.filtros.todos)
  const [estado, setEstado] = useState(0)

  const [rowSelection, setRowSelection] = useState({})

  const [updated, setUpdateTable] = useState(false)
  const [deleted] = useState(false)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [editOpen, setEditOpen] = useState(false)
  const [editData, setEditData] = useState<SupportRequestMappedType>()
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewData, setViewData] = useState<SupportRequestMappedType | null>(null)



  const params2 = { clienteId: valor.clienteId, empresaId: valor.empresaId };

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  const getData = async () => {
    getsolicitudescliente(params2).then(response => {
      if (Array.isArray(response)) {

        const mappedResponse: SupportRequestMappedType[] = response.map(item => ({
          SolicitudID: item.solicitudID,
          clienteID: item.clienteID,
          empresaID: item.empresaID,
          nombreCliente: item.nombreCliente,
          titulo: item.titulo,
          tipoSolicitud: item.tipoSolicitud,
          fechaSolicitud: item.fechaSolicitud,
          descripcion: item.descripcion,
          estado: item.estado,
          adjunto: item.adjunto
        }))

        const now = new Date()

        let startDate: Date | null = null

        switch (mes) {
          case TraduccionPages(params).Support.filtros.ultimoMes:
            startDate = new Date(now.setMonth(now.getMonth() - 1))
            break
          case TraduccionPages(params).Support.filtros.ultimoDosMeses:
            startDate = new Date(now.setMonth(now.getMonth() - 2))
            break
          case TraduccionPages(params).Support.filtros.ultimoTresMeses:
            startDate = new Date(now.setMonth(now.getMonth() - 3))
            break
          case TraduccionPages(params).Support.filtros.todos:
            startDate = null
            break
          default:
            startDate = null
        }

        // const responseFiltradoEstado = mappedResponse.filter(item => item.estado === (estado === 1 ? 'Completado' : 'Pendiente'))
        const responseFiltradoEstado = mappedResponse;

        const responseFiltradoFecha: any = responseFiltradoEstado.filter(item => {
          const itemDate = new Date(item.fechaSolicitud)

          return startDate ? itemDate >= startDate : true
        })

        setData(responseFiltradoFecha)
      }
    })
  }

  //const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode).data

  const updateTable = () => {
    setAlert({ message: 'Solicitud creada', severity: 'success' })
    getData()
    setUpdateTable(updated => !updated)

  }



  const [data, setData] = useState([])



  useEffect(() => {
    getData()
  }, [updated, deleted, estado, mes])

  const [globalFilter, setGlobalFilter] = useState('')

  // if (true) {
  //   setData(fakeTerminalsData)
  // }

  // Función para obtener la lista de 5 años con el año actual primero
  /* function getYearsList() {
    const currentYear = new Date().getFullYear() // Año actual

    // Crea una lista de 5 años, comenzando por el año actual
    const yearsList = []

    for (let i = 0; i < 5; i++) {
      yearsList.push(currentYear - i)
    }

    return yearsList
  } */

  // Hooks
  // const { lang: locale } = useParams()

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: TraduccionPages(params).Support.acciones,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <PermisosAcciones
              options={[
                {
                  text: 'Ver detalles',
                  icon: 'tabler-eye text-[22px]',
                  accionId: ACTION_IDS.VER_DETALLES_SOLICITUDES,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      setViewData(row.original);
                      setViewDialogOpen(true);
                    }
                  }
                },

                // si es un cliente puede editar y cancelar su solicitud pero no el proveedor
                ...(tipoUsuario === 'c' ? [
                  {
                    text: 'Editar Contenido',
                    icon: 'tabler-edit text-[22px]',
                    accionId: ACTION_IDS.DETALLE_SUPPORT, // Using existing action ID for edit
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-textSecondary',
                      onClick: async () => {
                        setEditData(row.original);
                        setEditOpen(true);
                      }
                    }
                  },
                  
                  {
                    text: 'Cancelar Solicitud',
                    icon: 'tabler-x text-[22px]',
                    accionId: ACTION_IDS.CANCELAR_SOLICITUD_SUPPORT,
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-textSecondary',
                      onClick: async () => {
                        setEditData(row.original);

                        try {
                          const res = await cancelsolicitudcliente(row.original.SolicitudID);

                          if (res === "Solicitud cancelada correctamente" || res === 1) {
                            setAlert({ message: 'Solicitud cancelada correctamente', severity: 'success' });
                            getData();
                          } else {
                            setAlert({ message: 'No se pudo cancelar la solicitud', severity: 'error' });
                          }
                        } catch (error) {
                          setAlert({ message: 'Error al cancelar la solicitud', severity: 'error' });
                        }
                      }
                    }
                  },
                  {
                    text: 'Cancelar Solicitud',
                    icon: 'tabler-x text-[22px]',
                    accionId: ACTION_IDS.CANCELAR_SOLICITUD_SUPPORT,
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-textSecondary',
                      onClick: async () => {
                        setEditData(row.original);

                        try {
                          const res = await cancelsolicitudcliente(row.original.SolicitudID);

                          if (res === "Solicitud cancelada correctamente" || res === 1) {
                            setAlert({ message: 'Solicitud cancelada correctamente', severity: 'success' });
                            getData();
                          } else {
                            setAlert({ message: 'No se pudo cancelar la solicitud', severity: 'error' });
                          }
                        } catch (error) {
                          setAlert({ message: 'Error al cancelar la solicitud', severity: 'error' });
                        }
                      }
                    }
                  }

                  // solo el proveedor puede enviar la solicitud a tennos y cerrar
                ] : [
                  {
                    text: 'Enviar a tennos',
                    icon: 'tabler-check text-[22px]',
                    accionId: ACTION_IDS.ENVIAR_A_TENNOS_SOLICITUDES,
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-textSecondary',
                      onClick: async () => {
                        try {
                          await postEnviarATennos({
                            ClientCode: row.original.clienteID,
                            companyCode: row.original.empresaID,
                            contactCode: row.original.SolicitudID,
                            serviceTypeId: row.original.tipoSolicitud
                          });
                          setAlert({ message: 'Solicitud enviada a tennos correctamente', severity: 'success' });
                          getData();
                        } catch (error) {
                          setAlert({ message: 'Error al enviar a tennos', severity: 'error' });
                        }
                      }
                    }
                  },
                  {
                    text: 'Cerrar solicitud',
                    icon: 'tabler-check text-[22px]',
                    accionId: ACTION_IDS.CERRAR_SOLICIT_SOLICITUDES,
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-textSecondary',
                      onClick: async () => {
                        try {
                          setAlert({ message: 'Solicitud cerrada correctamente', severity: 'success' });
                          getData();
                        } catch (error) {
                          setAlert({ message: 'Error al cerrar solicitud', severity: 'error' });
                        }
                      }
                    }
                  },
                ])
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-17'
                  tourProps={17}
                  tourClass='step-18'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        )
      }),
      columnHelper.accessor('nombreCliente', {
        header: 'Cliente',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombreCliente}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fechaSolicitud', {
        header: TraduccionPages(params).Support.fecha,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fechaSolicitud
                  ? format(new Date(row.original.fechaSolicitud), 'dd/MM/yyyy')
                  : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('titulo', {
        header: TraduccionPages(params).Support.titulo || 'Título',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.titulo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tipoSolicitud', {
        header: TraduccionPages(params).Support.tipo || 'Tipo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipoSolicitud}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('estado', {
        header: TraduccionPages(params).Support.estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estado === 'Completado' ? 'Completado' : 'Pendiente'}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('descripcion', {
        header: TraduccionPages(params).Support.descripcion,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.descripcion}
              </Typography>
            </div>
          </div>
        )
      }),
    ],
    [data, mes, estado]
  )

  const table = useReactTable({
    data: data as SupportRequestMappedType[],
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
              <Typography className='hidden sm:block'>Show</Typography>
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
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4 step-2'>
            <CustomTextField
              select
              id='select-month'
              value={mes}
              onChange={e => setMes(e.target.value)}
              className='is-[200px]'
            >
              <MenuItem value={TraduccionPages(params).Support.filtros.ultimoMes}>
                {TraduccionPages(params).Support.filtros.ultimoMes}
              </MenuItem>
              <MenuItem value={TraduccionPages(params).Support.filtros.ultimoDosMeses}>
                {TraduccionPages(params).Support.filtros.ultimoDosMeses}
              </MenuItem>
              <MenuItem value={TraduccionPages(params).Support.filtros.ultimoTresMeses}>
                {TraduccionPages(params).Support.filtros.ultimoTresMeses}
              </MenuItem>
              <MenuItem value={TraduccionPages(params).Support.filtros.todos}>
                {TraduccionPages(params).Support.filtros.todos}
              </MenuItem>
            </CustomTextField>
            <CustomTextField
              select
              id='select-sucursal'
              value={estado}
              onChange={e => setEstado(parseInt(e.target.value))}
              className='is-[200px]'
            >
              <MenuItem value={0}>{TraduccionPages(params).Support.filtros.nuevos}</MenuItem>
              <MenuItem value={3}>{TraduccionPages(params).Support.filtros.enProgreso}</MenuItem>
              <MenuItem value={4}>{TraduccionPages(params).Support.filtros.cerrada}</MenuItem>
              <MenuItem value={5}>{TraduccionPages(params).Support.filtros.validada}</MenuItem>
              <MenuItem value={9}>{TraduccionPages(params).Support.filtros.cancelada}</MenuItem>
              <MenuItem value={14}>{TraduccionPages(params).Support.filtros.completada}</MenuItem>
            </CustomTextField>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(params).Support.buscar}
              className='is-[250px] step-3'
            />
            <div className='step-4'>
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_SOLICITUDES}>
                <Buttonexport data={data} />
              </AccionPermisoWrapper>
            </div>
            {/* Solo los clientes pueden crear nuevas solicitudes. Los proveedores solo pueden ver, leer y responder solicitudes existentes */}
            {tipoUsuario === 'c' && (
              <div className='step-5'>
                <AccionPermisoWrapper accionId={ACTION_IDS.NUEVA_SOLICITUD_SOLICITUDES}>
                  <ButtonCrear2 buttonTitle={TraduccionPages(params).Support.nuevaSolicitud} updateTable={updateTable} />
                </AccionPermisoWrapper>
              </div>
            )}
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
      <SolicitudesClientesEditDrawer open={editOpen} setOpen={setEditOpen} data={editData} updateTable={updateTable} />
      <DetallesSolicitud open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} data={viewData} />
    </>

  )
}

export default TableSupport
