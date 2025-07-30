'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'

// import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'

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

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

import type { TerminalsType } from '@/types/apps/Terminales'

import type { Denominaciones } from '@/types/apps/Tickets/Denominaciones'
import CircularProgress from '@mui/material/CircularProgress'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { Button } from '@mui/material'

import { GetDenominaciones, EliminarDenominacion } from '@/libs/Tickets/TicketsMain'
import UseClientsRequestHook from '@/hooks/UseFidelizacionRequestApi'
import DialogCreateDeno from './DialogCreateDeno'
import Alert from '@mui/material/Alert'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type DenominacionesWithAction = Denominaciones & {
  Action?: string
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

const columnHelper = createColumnHelper<DenominacionesWithAction>()

const TicketsDenominacionesTable = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(13)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const params = useParams()
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const response: any[] = UseClientsRequestHook(GetDenominaciones, Values.empresaId).data

  const [data, setValue] = useState<any>([])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [openDialogo, setOpenDialogo] = useState<boolean>(false)

  const DeleteDenominacion = async (valor: any) => {
    const params = {
      empresaid: Values.empresaId,
      usuarioid: Values.usuarioid,
      valor: valor
    }

    EliminarDenominacion(params).then(async response => {
      if (response === 'Denominacion eliminado correctamente') {
        setAlert({ message: response, severity: 'success' })

        try {
          const result = await GetDenominaciones(Values.empresaId)

          setValue([])
          setValue(result)
        } catch (error) {
          setAlert({ message: 'Ocurrió un error al obtener las denominaciones', severity: 'error' })
        }
      } else {
        setAlert({ message: 'Ocurrió un error en la eliminación', severity: 'error' })
      }
    })
    setCurrentStep(16)
  }

  useEffect(() => {
    if (response && typeof response === 'object') {
      setValue(...[response])
    }
  }, [response])

  // Hooks

  const columns = useMemo<ColumnDef<DenominacionesWithAction, any>[]>(
    () => [
      columnHelper.accessor('Action', {
        header: TraduccionPages(params).Tickets.ConfiguracionCard.accion,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <IconButton onClick={() => DeleteDenominacion(row.original.valor)} className='step-16'>
                <i className='tabler-trash text-[22px] text-textSecondary' />
              </IconButton>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('valor', {
        header: TraduccionPages(params).Tickets.ConfiguracionCard.valorDelTicket,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.valor}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as TerminalsType[],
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

  const OpenDIalogo = () => {
    setOpenDialogo(true)
  }

  const CloseDialog = () => {
    setOpenDialogo(false)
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
        <DialogCreateDeno onClose={CloseDialog} open={openDialogo} />
        <Grid container spacing={6}>
          <Grid item xs={15} sm={6} md={4} lg={2}></Grid>
        </Grid>

        <div className='flex justify-end flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4 step-14'>
            <Button onClick={OpenDIalogo}>{TraduccionPages(params).Tickets.ConfiguracionCard.agregarValor}</Button>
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
    </>
  )
}

export default TicketsDenominacionesTable
