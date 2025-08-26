'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import OptionMenu from '@core/components/option-menu'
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

import Buttonexport from '@/components/utils/Buttonexport'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

import type { TerminalsType } from '@/types/apps/Terminales'

import CustomTextField from '@core/components/mui/TextField'
import type { TipoTerminal } from '@/types/apps/MiEmpresa/TerminalesTypes'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { ChangeStatusTerminal } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import Alert from '@mui/material/Alert'
import { useTour } from '@reactour/tour'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = TipoTerminal & {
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

type Props = {
  TerminalData: any
  params: any
  Refrescardata: () => void
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableTerminals = ({ TerminalData, params, Refrescardata }: Props) => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)
      setCurrentStep(42)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [data, setValue] = useState([])

  useEffect(() => {
    if (data && typeof data === 'object') {
      setValue(...[TerminalData])
    }
  }, [TerminalData])

  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  // if (true) {
  //   setData(fakeTerminalsData)
  // }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  // Hooks

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              submoduloId={SUBMODULE_IDS.TERMINALES}
              options={[
                {
                  text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.ActivarTerminal,
                  icon: 'tabler-power text-[22px]',
                  accionId: ACTION_IDS.ACTIVAR_TERMINAL,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    onClick: () => {
                      ChangeStatusTerminal(Values.rnc, { terminalid: Number(row.original.terminalid), usuarioid: Values.usuarioid, empresaid: Values.empresaId }, 'ACT').then(resp => {
                        setAlert({ message: resp, severity: 'success' })
                        Refrescardata()
                      })
                    }
                  }
                },
                {
                  text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Inactivar,
                  icon: 'tabler-circle-off text-[22px]',
                  accionId: ACTION_IDS.INACTIVAR_TERMINAL,
                  menuItemProps: {
                    onClick: () => {
                      ChangeStatusTerminal(Values.rnc, { terminalid: Number(row.original.terminalid), usuarioid: Values.usuarioid, empresaid: Values.empresaId }, 'INA').then(resp => {
                        setAlert({ message: resp, severity: 'success' })
                        Refrescardata()
                      })
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-44'
                  tourClass='step-45'
                  tourProps={44}
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('terminalid', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Codigo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.terminalid}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Nombre,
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

      columnHelper.accessor('Serie_Walk', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Serial,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.Serie_Walk}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('modelo', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Modelo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.modelo}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('grupo', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Grupo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.grupo}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('direccion1', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Linea1,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.direccion1}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('direccion2', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Linea2,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.direccion2}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('direccion3', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Linea3,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.direccion3}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('realiza_sorteos', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Sorteo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.realiza_sorteos}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.status}
              </Typography>
            </div>
          </div>
        )
      })

      // columnHelper.accessor('cantidadpuntos', {
      //   header: 'Cantidad de Puntos',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.cantidadpuntos}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),
      // columnHelper.accessor('valorpuntos', {
      //   header: 'Valor de Puntos',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.valorpuntos}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // })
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
        <Grid container spacing={6}>
          <Grid item xs={15} sm={6} md={4} lg={2}>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
              <Typography
                variant='h1' // Cambia el tamaño de la letra a un tamaño grande (h4)
                fontWeight='bold' // Aplica negritas al texto
                className='font-medium'
                color='text.primary'
              >
                {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Terminales}
              </Typography>
            </CardContent>
          </Grid>
        </Grid>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={8}></Grid>
        </CardContent>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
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
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Buscar}
              className='is-[250px]'
            />
            <Button variant='tonal' startIcon={<i className='tabler-search' />} className='is-full sm:is-auto'>
              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Buscar}
            </Button>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_TERMINALES}>
              <Buttonexport data={data} />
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

export default TableTerminals
