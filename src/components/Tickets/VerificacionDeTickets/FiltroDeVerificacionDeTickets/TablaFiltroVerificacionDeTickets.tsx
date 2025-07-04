'use client'

// React Imports
import { useState, useMemo, useEffect } from 'react'

// MUI Imports
import { Card, CardContent, Button } from '@mui/material'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import TablePagination from '@mui/material/TablePagination'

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

// import { Button } from '@mui/material'

// Type Imports
import type { VerificacionDeTicketsType } from '@/types/apps/Tickets/VerificacionDeTicketsType'

// Component Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import DialogValidarTicket from '@/components/Tickets/VerificacionDeTickets/DialogValidarTicket'
import { ValidarTickets } from '@/libs/Tickets/TicketsMain.js'
import Alert from '@mui/material/Alert'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ReservacionesTypeWithAction = VerificacionDeTicketsType & {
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

// Vars

// Column Definitions
const columnHelper = createColumnHelper<ReservacionesTypeWithAction>()

const TablaFiltroVerificacionDeTickets = ({ tableData }: { tableData: any }) => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [ticketsParams, setticketsParams] = useState<any>({
    empresaid: valor.empresaId,
    tickets: [],
    usuarioid: 0,
    ncf: ''
  })

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  // States
  const [rowSelection, setRowSelection] = useState({})

  const [globalFilter, setGlobalFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  // Hooks
  const TicketsAValidar = () => {
    // Obtén las filas seleccionadas usando el estado `rowSelection`
    const selectedRows = table.getSelectedRowModel().rows

    const ticketNumbers = selectedRows.map(row => row.original.numero).filter(numero => numero !== undefined)

    // Actualiza el estado con los números de boletos válidos
    for (let i = 0; i < ticketNumbers.length; i++) {
      console.log(ticketNumbers[i])
      setticketsParams((prevState: any) => ({
        ...prevState,
        tickets: [...prevState.tickets, ticketNumbers[i]]
      }))
    }

    // Muestra los parámetros actualizados en la consola
    setModalOpen(true)
  }

  const ValidacionTickets = (ncf: string) => {
    setticketsParams((prevState: any) => ({
      ...prevState,
      ncf: ncf
    }))
  }

  // Use useEffect to react to changes in ticketsParams.ncf
  useEffect(() => {
    if (ticketsParams.ncf.length > 0) {
      ValidarTickets(ticketsParams)
        .then(respo => {
          setAlert({ message: respo, severity: 'success' })
          setTimeout(() => {
            setAlert(null)
            window.location.reload()
          }, 3000)

          setModalOpen(false)
        })
        .catch(error => {
          console.error(error)
        })
    }
  }, [ticketsParams.ncf])

  useEffect(() => {
    console.log(ticketsParams)
  }, [ticketsParams])

  const columns = useMemo<ColumnDef<ReservacionesTypeWithAction, any>[]>(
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
        cell: ({ row }) => {
          return (
            <Checkbox
              {...{
                checked: row.getIsSelected(),
                disabled: !row.getCanSelect(),
                indeterminate: row.getIsSomeSelected(),
                onChange: row.getToggleSelectedHandler()
              }}
            />
          )
        }
      },
      columnHelper.accessor('numero', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.numero,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.numero}
          </Typography>
        )
      }),
      columnHelper.accessor('secuencia', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.secuencia,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.secuencia}
          </Typography>
        )
      }),
      columnHelper.accessor('valor', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.valor,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.valor}
          </Typography>
        )
      }),
      columnHelper.accessor('status', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.status,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.status}
          </Typography>
        )
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.nombre,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.nombre}
          </Typography>
        )
      }),
      columnHelper.accessor('fecha_emision', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.fechaEmision,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.fecha_emision}
          </Typography>
        )
      }),
      columnHelper.accessor('fecha_consumo', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.fechaConsumo,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.fecha_consumo}
          </Typography>
        )
      }),
      columnHelper.accessor('producto_consumo', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.productoConsumo,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.producto_consumo}
          </Typography>
        )
      }),
      columnHelper.accessor('cantidad_consumo', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.cantidadConsumo,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.cantidad_consumo}
          </Typography>
        )
      }),
      columnHelper.accessor('usuario_consumo', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.usuarioConsumo,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.usuario_consumo}
          </Typography>
        )
      }),
      columnHelper.accessor('estacion', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.estacion,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.estacion}
          </Typography>
        )
      }),
      columnHelper.accessor('usuario_verificado', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.usuarioVerificado,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.usuario_verificado}
          </Typography>
        )
      }),
      columnHelper.accessor('fecha_verificado', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.fechaVerificado,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.fecha_verificado}
          </Typography>
        )
      }),
      columnHelper.accessor('ncf_verificado', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Tabla.ncfVerificado,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.ncf_verificado}
          </Typography>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: tableData as any,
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

      <DialogValidarTicket open={modalOpen} setOpen={setModalOpen} NcfData={ValidacionTickets} />

      <Card>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Buttonexport data={tableData} />
          </div>
          <CardContent className='flex justify-between flex-row-reverse'>
            <AccionPermisoWrapper accionId={ACTION_IDS.VALIDAR_TICKETS}>
              <Button
                variant='contained'
                size='medium'
                className='step-9'
                onClick={() => {
                  TicketsAValidar()
                }}
              >
                {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.validarTicket}
              </Button>
            </AccionPermisoWrapper>
          </CardContent>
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
    </>
  )
}

export default TablaFiltroVerificacionDeTickets
