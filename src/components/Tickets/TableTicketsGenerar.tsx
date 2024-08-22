'use client'

import { useState, useEffect, useMemo } from 'react'
import Card from '@mui/material/Card'
import { Typography, Button } from '@mui/material'
import Grid from '@mui/material/Grid'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'
import TablePaginationComponent from '@components/TablePaginationComponent'
import type { TerminalsType } from '@/types/apps/Terminales'
import type { Denominaciones } from '@/types/apps/Tickets/Denominaciones'
import tableStyles from '@core/styles/table.module.css'
import { GetDenominaciones } from '@/libs/Tickets/TicketsMain'
import UseClientsRequestHook from '@/hooks/UseFidelizacionRequestApi'
import DialogCreateDeno from './DialogCreateDeno'
import Alert from '@mui/material/Alert'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import classnames from 'classnames'
import CustomTextField from '@/@core/components/mui/TextField'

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
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

const columnHelper = createColumnHelper<DenominacionesWithAction>()

const TableTicketsGenerar = () => {
  const params = useParams()
  const Values = JSON.parse(localStorage.getItem('Values')!)
  const response: any[] = UseClientsRequestHook(GetDenominaciones, Values.empresaId).data
  const [data, setValue] = useState<any>([])
  const [alert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [openDialogo, setOpenDialogo] = useState<boolean>(false)
  const [inputValues, setInputValues] = useState<{ [key: number]: number }>({})

  useEffect(() => {
    if (response && typeof response === 'object') {
      setValue([...response])
    }
  }, [response])

  const handleValueChange = (index: number, newValue: number) => {
    setInputValues(prevValues => ({
      ...prevValues,
      [index]: newValue
    }))
  }

  useEffect(() => {
    console.log(inputValues, 'dta valuje')
  }, [inputValues])

  const columns = useMemo<ColumnDef<DenominacionesWithAction, any>[]>(
    () => [
      columnHelper.accessor('Action', {
        header: TraduccionPages(params).Tickets.ConfiguracionCard.accion,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <CustomTextField
              value={inputValues[row.index] || ''}
              onChange={e => handleValueChange(row.index, Number(e.target.value))}
              className='is-[70px]'
            />
          </div>
        )
      }),
      columnHelper.accessor('valor', {
        header: TraduccionPages(params).Tickets.ConfiguracionCard.valorDelTicket,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.valor}
            </Typography>
          </div>
        )
      })
    ],
    [inputValues]
  )

  const table = useReactTable({
    data: data as TerminalsType[],
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, globalFilter },
    initialState: { pagination: { pageSize: 10 } },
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
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <CustomTextField
              value={inputValues[0] || ''}
              onChange={e => handleValueChange(0, Number(e.target.value))}
              className='is-[70px]'
            />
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
                    {/* <CircularProgress /> */}
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table.getRowModel().rows.map(row => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>

        <TablePaginationComponent table={table} />
      </Card>
    </>
  )
}

export default TableTicketsGenerar
