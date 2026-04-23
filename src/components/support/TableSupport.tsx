'use client'

// React Imports
import { useState, useEffect, useMemo, useCallback } from 'react'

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

// import {
//   getAllCustomers,
//   getAllCountries,
//   getAllStates,
//   getAllCities
// } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'
import ButtonCrear from './ButtonCrear'
import EditDeleteDropdown from './EditDeleteDropdown'
import { GetRequest } from '@/libs/ContactosApi/ContactosRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { Alert } from '@mui/material'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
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
import type { RequestType } from '@/types/apps/Request'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { FormatDates } from '../DateFormatter/DateFormatter'








declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = RequestType & {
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

const TableSupport = ({
  handleUpdateCards,
  handleDeleteCards
}: {
  handleUpdateCards: () => void
  handleDeleteCards: () => void
}) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const params = useParams()

  const [mes, setMes] = useState<string>(TraduccionPages(params).Support.filtros.todos)
  const [estado, setEstado] = useState(0)

  const [rowSelection, setRowSelection] = useState({})

  const [updated, setUpdateTable] = useState(false)
  const [deleted, setDeleteTable] = useState(false)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  /// Carga y filtra las solicitudes según cliente, estado y rango de fechas.
  const getData = useCallback(async () => {
    await GetRequest(valor.clientcode).then(response => {
      if (Array.isArray(response)) {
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

        const responseFiltradoEstado = response.filter(item => item.statuss === estado)

        const responseFiltradoFecha: any = responseFiltradoEstado.filter(item => {
          const itemDate = new Date(item.fecha)

          return startDate ? itemDate >= startDate : true
        })

        setData(responseFiltradoFecha)
      }
    })
  }, [valor.clientcode, mes, estado, params])

  //const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode).data

  /// Refresca la tabla después de crear una solicitud.
  const updateTable = async () => {
    setAlert({ message: 'Solicitud creada', severity: 'success' })
    await getData()
    setUpdateTable(updated => !updated)
    handleUpdateCards()
    window.location.reload()
  }

  /// Refresca la tabla después de eliminar o cancelar una solicitud.
  const deleteTable = useCallback(() => {
    setDeleteTable(deleted => !deleted)
    handleDeleteCards()
    window.location.reload()
  }, [handleDeleteCards])

  const [data, setData] = useState([])



  /// Vuelve a cargar la información cuando cambian los filtros o la tabla se actualiza.
  useEffect(() => {
    getData()
  }, [updated, deleted, getData])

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
            <div>
              <AccionPermisoWrapper accionId={ACTION_IDS.CANCELAR_SOLICITUD_SUPPORT || ACTION_IDS.DETALLE_SUPPORT}>
                <EditDeleteDropdown data={row.original} deleteTable={(ACTION_IDS.CANCELAR_SOLICITUD_SUPPORT ? deleteTable : () => { })} />
              </AccionPermisoWrapper>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('serviceRequestId', {
        header: TraduccionPages(params).Support.nSolicitud,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.serviceRequestId}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha', {
        header: TraduccionPages(params).Support.fecha,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {FormatDates(row.original.fecha, "datetime")}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('createdBy', {
        header: TraduccionPages(params).Support.creadoPor,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.createdBy}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('serviceType', {
        header: TraduccionPages(params).Support.tipo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.serviceTypeId == 375
                  ? TraduccionPages(params).Support.soporteWeb
                  : row.original.serviceTypeId == 376
                    ? TraduccionPages(params).Support.APP
                    : row.original.serviceTypeId == 377
                      ? TraduccionPages(params).Support.terminales
                      : row.original.serviceTypeId == 378
                        ? TraduccionPages(params).Support.nuevoDesarrollo
                        : row.original.serviceTypeId}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('product', {
        header: TraduccionPages(params).Support.producto,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.productCode == 32
                  ? TraduccionPages(params).navigation.Fidelizacion
                  : row.original.productCode == 33
                    ? TraduccionPages(params).navigation.GiftCard
                    : row.original.productCode == 34
                      ? TraduccionPages(params).navigation.Sorteo
                      : row.original.productCode == 35
                        ? TraduccionPages(params).navigation.Ofertas
                        : row.original.productCode == 36
                          ? TraduccionPages(params).navigation.Compras
                          : row.original.productCode == 37
                            ? TraduccionPages(params).navigation.Reservaciones
                            : row.original.productCode == 38
                              ? TraduccionPages(params).navigation.Tickets
                              : row.original.productCode == 39
                                ? TraduccionPages(params).navigation.Referimientos
                                : row.original.productCode == 40
                                  ? TraduccionPages(params).navigation.Linesacredito
                                  : ''}
              </Typography>
            </div>
          </div>
        )
      }),

      /* columnHelper.accessor('reference', {
        header: 'Referencia',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.reference}
              </Typography>
            </div>
          </div>
        )
      }), */

      /* columnHelper.accessor('cantidad', {
        header: 'Cantidad',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cantidad}
              </Typography>
            </div>
          </div>
        )
      }), */
      /* columnHelper.accessor('Tecnico', {
        header: 'Tecnico Asignado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.Tecnico}
              </Typography>
            </div>
          </div>
        )
      }), */

      columnHelper.accessor('statuss', {
        header: TraduccionPages(params).Support.estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.statuss == 0
                  ? TraduccionPages(params).Support.filtros.nuevos
                  : row.original.statuss == 3
                    ? TraduccionPages(params).Support.filtros.enProgreso
                    : row.original.statuss == 4
                      ? TraduccionPages(params).Support.filtros.cerrada
                      : row.original.statuss == 5
                        ? TraduccionPages(params).Support.filtros.validada
                        : row.original.statuss == 9
                          ? TraduccionPages(params).Support.filtros.cancelada
                          : row.original.statuss == 14
                            ? TraduccionPages(params).Support.filtros.completada
                            : ''}
              </Typography>
            </div>
          </div>
        )
      }),

      /*
      columnHelper.accessor('sla', {

        header: 'SLA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sla}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('valoracionId', {
        header: 'Calificacion',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.valoracionId} - 5
              </Typography>
            </div>
          </div>
        )
      }), */
      columnHelper.accessor('comentary', {
        header: TraduccionPages(params).Support.descripcion,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.comentary}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    [deleteTable, params]
  )

  const table = useReactTable({
    data: data as RequestType[],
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
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_SUPPORT}>
                <Buttonexport data={data} />
              </AccionPermisoWrapper>
            </div>
            <div className='step-5'>
              <AccionPermisoWrapper accionId={ACTION_IDS.NUEVA_SOLICITUD_SUPPORT}>
                <ButtonCrear buttonTitle={TraduccionPages(params).Support.nuevaSolicitud} updateTable={updateTable} />
              </AccionPermisoWrapper>
            </div>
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
    </>

  )
}

export default TableSupport
