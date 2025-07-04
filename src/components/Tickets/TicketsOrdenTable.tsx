'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'

import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import OptionMenu from '@/@core/components/option-menu'

// import CircularProgress from '@mui/material/CircularProgress'
import Buttonexport from '@/components/utils/Buttonexport'
import Button from '@mui/material/Button'

// import Grid from '@mui/material/Grid'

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
import Alert from '@mui/material/Alert'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { CardContent, MenuItem, Typography } from '@mui/material'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetTicketOrden, ActivarOrden, AnularOrden, InactivarOrden } from '@/libs/Tickets/TicketsMain'
import VerTicketsDialog from './VerTicketsDialog'
import { GetClienteByEmpresaid, GetEmpresasByEmpresaid } from '@/libs/UserData'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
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

type UsersTypeWithAction = any & {
  action?: string
}

type optionsClientes = {
  clienteid: number
  nombre: string
  rnc: string
}[]

type optionsEmpresas = {
  empresaid: number
  nombre: string
  rnc: string
}[]

interface Params {
  empresaid: any
  clienteid?: any
  fechadesde?: any
  fechahasta?: any
  buscar?: any
  status?: any
}
interface State {
  id: string
  description: string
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
const columnHelper = createColumnHelper<UsersTypeWithAction>()

const TicketsOrdenTable = () => {
  const param = useParams()

  // // States
  const Values = JSON.parse(localStorage.getItem('Values')!)
  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, Values.empresaId).data as optionsEmpresas

  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [startdate, SetStartdate] = useState<Date | null | undefined>(new Date())
  const [enddate, SetEnddate] = useState<Date | null | undefined>(new Date())
  const [open, setOpen] = useState<boolean>(false)
  const [dataDialog, setDataDialog] = useState<any>([])
  const [empresa, SetEmprea] = useState<number>(optionsEmpresas[0]?.empresaid)
  const [estatus, SetEstates] = useState<string>()

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [cliente, Setcliente] = useState<number>()

  const params: Params = {
    empresaid: Values.empresaId,
    fechadesde: formatDateString(String(startdate)),
    fechahasta: formatDateString(String(enddate))
  }

  const optionsClientes = UseFidelizacionHook(GetClienteByEmpresaid, Values.empresaId).data as optionsClientes

  const tabletdataTicketOrdenes = UseFidelizacionHook(GetTicketOrden, params).data

  const states: State[] = [
    { id: 'All', description: 'Todas' },
    { id: 'ACT', description: 'Active' },
    { id: 'ANU', description: 'Annual' },
    { id: 'INA', description: 'Inactive' }
  ]

  function formatDateString(dateString: string): string {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  // useEffect(() => {
  const DatosFiltros = () => {
    setData([])
    params.clienteid = cliente
    params.empresaid = Values.empresaId
    params.fechadesde = formatDateString(String(startdate))
    params.fechahasta = formatDateString(String(enddate))
    params.status = estatus && estatus.trim() != 'All' ? estatus : null
    params.buscar = globalFilter && globalFilter.trim() !== '' ? globalFilter : null
    GetTicketOrden(params).then(result => {
      setData(...[result])
    })
  }

  // }, [cliente, empresa, enddate, startdate, estatus, globalFilter])

  useEffect(() => {
    if (tabletdataTicketOrdenes && typeof tabletdataTicketOrdenes === 'object') {
      console.log(tabletdataTicketOrdenes)
      setData(...[tabletdataTicketOrdenes])
    }
  }, [tabletdataTicketOrdenes])

  const handleClose = () => {
    setOpen(false)
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  const columns = useMemo<ColumnDef<UsersTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('numero', {
        header: 'Acciones',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              submoduloId={SUBMODULE_IDS.TICKETS_ORDEN}
              options={[
                {
                  text: 'Ver Tickets',
                  icon: 'tabler-eye text-[22px]',
                  accionId: ACTION_IDS.VER_TICKETS,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    onClick: () => {
                      const data = {
                        ordenid: row.original.ordenid,
                        cliente_nombre: row.original.cliente_nombre,
                        Valor: row.original.Valor,
                        Fecha: row.original.Fecha
                      }

                      setDataDialog(data)
                      setOpen(true)
                    }
                  }
                },
                {
                  text: 'Activar Tickets',
                  icon: 'tabler-ticket text-[22px]',
                  accionId: ACTION_IDS.ACTIVAR_TICKETS,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      const data = {
                        ordenid: row.original.ordenid,
                        usuario: Values.empresaId,
                        empresaid: Values.empresaId
                      }

                      ActivarOrden(data).then(response => {
                        if (response == 'Tickets activados correctamente') {
                          setAlert({ message: response, severity: 'success' })
                        } else {
                          setAlert({ message: response, severity: 'error' })
                        }
                      })
                    }
                  }
                },
                {
                  text: 'Anular Orden',
                  icon: 'tabler-circle-x text-[22px]',
                  accionId: ACTION_IDS.ANULAR_ORDEN,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      const data = {
                        ordenid: row.original.ordenid,
                        usuario: Values.empresaId,
                        empresaid: Values.empresaId
                      }

                      AnularOrden(data).then(response => {
                        if (response == 'Tickets cancelados correctamente') {
                          setAlert({ message: response, severity: 'success' })
                        } else {
                          setAlert({ message: response, severity: 'error' })
                        }
                      })
                    }
                  }
                },
                {
                  text: 'Inactivar Orden',
                  icon: 'tabler-circle-x text-[22px]',
                  accionId: ACTION_IDS.INACTIVAR_ORDEN,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      const data = {
                        ordenid: row.original.ordenid,
                        usuario: Values.empresaId,
                        empresaid: Values.empresaId
                      }

                      InactivarOrden(data).then(response => {
                        if (response == 'Tickets inactivados correctamente') {
                          setAlert({ message: response, severity: 'success' })
                        } else {
                          setAlert({ message: response, severity: 'error' })
                        }
                      })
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
        )
      }),

      columnHelper.accessor('ordenid', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.numero,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.ordenid}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('Fecha', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.fecha,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.Fecha}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.cantidad,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.cantidad}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('consumidos', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.consumidos,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.consumidos}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Valor', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.valor,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.Valor}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('porconsumir', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.porConsumir,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.porconsumir}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('RNC', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.rnc,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.cliente_rnc}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cliente_nombre', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.nombre,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.cliente_nombre}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('ncf', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.ncf,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.ncf}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.status}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('ordencapturada', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.ordenCapturada,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.ordencapturada}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('referencia', {
        header: TraduccionPages(param).Tickets.OrdenesTabla.referencia,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.referencia}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as any[],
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
      <VerTicketsDialog
        open={open}
        onClose={handleClose}
        Valor={dataDialog.Valor}
        cliente_nombre={dataDialog.cliente_nombre}
        ordenid={dataDialog.ordenid}
        Fecha={dataDialog.Fecha}
      />
      <Card>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <CustomTextField
            select
            value={empresa}
            onChange={e => SetEmprea(Number(e.target.value))}
            className='is-[1200px]'
          >
            {optionsEmpresas.map(option => (
              <MenuItem key={option.empresaid} value={option.empresaid}>
                {option.nombre}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            select
            value={cliente}
            onChange={e => Setcliente(Number(e.target.value))}
            className='is-[1000px]'
          >
            {optionsClientes.map(option => (
              <MenuItem key={option.clienteid} value={option.clienteid}>
                {option.nombre}
              </MenuItem>
            ))}
          </CustomTextField>

          <AppReactDatepicker
            boxProps={{ className: 'is-full' }}
            selected={startdate}
            placeholderText={TraduccionPages(param).Tickets.OrdenesTabla.fechaInicio}
            dateFormat={'yyyy-MM-dd'}
            className='is-[300px]'
            onChange={(date: Date) => SetStartdate(date)}
            customInput={<CustomTextField fullWidth />}
          />
          <AppReactDatepicker
            boxProps={{ className: 'is-full' }}
            selected={enddate}
            placeholderText={TraduccionPages(param).Tickets.OrdenesTabla.fechaFin}
            dateFormat={'yyyy-MM-dd'}
            className='is-[300px]'
            onChange={(date: Date) => SetEnddate(date)}
            customInput={<CustomTextField fullWidth />}
          />
          <CustomTextField
            select
            value={estatus}
            onChange={e => SetEstates(String(e.target.value))}
            className='is-[1200px]'
          >
            {states.map(option => (
              <MenuItem key={option.id} value={option.id}>
                {option.description}
              </MenuItem>
            ))}
          </CustomTextField>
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
              placeholder={TraduccionPages(param).Tickets.OrdenesTabla.buscar}
              className='is-full sm:is-auto'
            />
            <div className='step-6'>
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_TICKETS}>
                <Buttonexport data={data} />
              </AccionPermisoWrapper>
            </div>
            <Button
              color='primary'
              variant='tonal'
              startIcon={<i className='tabler-search' />}
              className='is-full sm:is-auto'
              onClick={() => {
                DatosFiltros()
              }}
            >
              Buscar
            </Button>{' '}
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
                    No data available
                    {/* <CircularProgress disableShrink /> */}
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

export default TicketsOrdenTable
