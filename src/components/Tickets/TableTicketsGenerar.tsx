'use client'

import { useState, useEffect, useMemo } from 'react'
import Card from '@mui/material/Card'
import { Button, Typography } from '@mui/material'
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
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'
import type { TerminalsType } from '@/types/apps/Terminales'
import type { Denominaciones } from '@/types/apps/Tickets/Denominaciones'
import tableStyles from '@core/styles/table.module.css'
import { GetDenominaciones } from '@/libs/Tickets/TicketsMain'
import UseClientsRequestHook from '@/hooks/UseFidelizacionRequestApi'
import Alert from '@mui/material/Alert'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import classnames from 'classnames'
import CustomTextField from '@/@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'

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

type TicketACrear = {
  monto: number
  cantidad: number
  total: number
}

type TicketState = {
  ticketsACrear: TicketACrear[]
  empresaid: number
  clienteid: number
  fechaVence: string
  activo: number
  ordenCapturada: string
  factura: string
  referencia: string
  usuarioid: number
}

const initialState: TicketState = {
  ticketsACrear: [{ monto: 0, cantidad: 0, total: 0 }],
  empresaid: 0,
  clienteid: 0,
  fechaVence: '',
  activo: 0,
  ordenCapturada: '',
  factura: '',
  referencia: '',
  usuarioid: 0
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

const columnHelper = createColumnHelper<DenominacionesWithAction>()

const TableTicketsGenerar = ({ handleValueChangeCantidad }: any) => {
  const [parametrosPost, setparametrosPost] = useState<TicketState>(initialState)
  const params = useParams()
  const Values = JSON.parse(localStorage.getItem('Values')!)
  const response: any[] = UseClientsRequestHook(GetDenominaciones, Values.empresaId).data
  const [data, setValue] = useState<any>([])
  const [alert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [inputValues, setInputValues] = useState<{ [key: number]: number }>({})

  useEffect(() => {
    if (response && typeof response === 'object') {
      setValue([...response])
    }
  }, [response])

  const handleValueChange = (index: number, newValue: number, valor: number) => {

    if (newValue < 0) newValue = 0
    setInputValues(prevValues => ({
      ...prevValues,
      [index]: newValue
    }))

    handleValueChangeCantidad(index, newValue, valor)
  }

  const calculateTotals = () => {
    setparametrosPost((prevState: TicketState) => {
      const updatedTickets = [...prevState.ticketsACrear]

      for (const index in inputValues) {
        const cantidad = inputValues[index]

        if (cantidad > 0 && data[index]) {
          const valor = Number(data[index].valor)
          const updatedTicket = { ...updatedTickets[index] }

          updatedTicket.total = valor * cantidad
          updatedTicket.cantidad = cantidad
          updatedTicket.monto = valor

          updatedTickets[index] = updatedTicket
        }
      }

      return {
        ...prevState,
        ticketsACrear: updatedTickets
      }
    })
  }

  const clearFields = () => {
    setInputValues({})
    setparametrosPost((prevState: TicketState) => ({
      ...prevState,
      ticketsACrear: prevState.ticketsACrear.map(ticket => ({
        ...ticket,
        cantidad: 0,
        total: 0
      }))
    }))
  }

  const validateCalculatedAmounts = () => {
    const hasInputValues = Object.values(inputValues).some(value => value > 0)
    const hasCalculatedTotals = parametrosPost.ticketsACrear.some(ticket => ticket.total > 0)

    return hasInputValues && hasCalculatedTotals
  }

  useEffect(() => {
    if (handleValueChangeCantidad.validateAmounts) {
      handleValueChangeCantidad.validateAmounts(validateCalculatedAmounts)
    }
  }, [inputValues, parametrosPost.ticketsACrear])

  const columns = useMemo<ColumnDef<DenominacionesWithAction, any>[]>(
    () => [
      columnHelper.accessor('Action', {
        header: TraduccionPages(params).Tickets.TablaGeneracionTickets.Columan1,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <CustomTextField
              type='text'
              value={formatNumberInput(inputValues[row.index])}
              onChange={e => handleValueChange(row.index, parseNumberInput(e.target.value), Number(row.original.valor))}
              className='is-[70px]'
            />
          </div>
        )
      }),
      columnHelper.accessor('valor', {
        header: TraduccionPages(params).Tickets.TablaGeneracionTickets.Columan2,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.valor}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('valor', {
        header: TraduccionPages(params).Tickets.TablaGeneracionTickets.Columan3,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {parametrosPost.ticketsACrear[row.index]?.total || 0}
            </Typography>
          </div>
        )
      })
    ],
    [inputValues, parametrosPost.ticketsACrear]
  )

  const table = useReactTable({
    data: data as TerminalsType[],
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, globalFilter },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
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
        <Typography variant='h4' align='center' sx={{ marginBottom: '20px' }}>
          {TraduccionPages(params).Tickets.TablaGeneracionTickets.Titulo}
        </Typography>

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
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'></td>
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
        <br />
        <div style={{ marginTop: '20px', marginBottom: '20px' }}>
          <Button
            sx={{
              width: '30%',
              marginLeft: '20px',
              marginRight: '10px'
            }}
            variant='contained'
            color='success'
            onClick={calculateTotals}
          >
            Calcular
          </Button>
          <Button
            sx={{
              width: '30%'
            }}
            variant='contained'
            color='primary'
            onClick={clearFields}
          >
            {TraduccionPages(params).Tickets.TablaGeneracionTickets.Boton}
          </Button>
        </div>
      </Card>
    </>
  )
}

export default TableTicketsGenerar
