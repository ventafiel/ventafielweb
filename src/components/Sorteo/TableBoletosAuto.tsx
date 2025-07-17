'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'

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
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import Alert from '@mui/material/Alert'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { Boletos } from '@/types/apps/Sorteo/Sorteo'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetBoletosAutomaticos } from '@/libs/Sorteo/BoletosAutomaticosRequest'
import { GetTerminales, GetUsuariosTerminales } from '@/libs/MiEmpresaApi/UserTerminales'
import type { TipoTerminal } from '@/types/apps/MiEmpresa/TerminalesTypes'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }

  interface FilterMeta {
    itemRank: RankingInfo
  }
}

// interface UsuariosTermianl {
//   usuariosList: Array<{ data: number[] }>
// }

type BoletosTypesWithAction = Boletos & {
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
  Params: any
}

const columnHelper = createColumnHelper<BoletosTypesWithAction>()

const TableBoletosAuto = ({ Params }: Props) => {
  // BoletosData = dataRequest
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const terminalesrequest: TipoTerminal[] = UseFidelizacionHook(GetTerminales, valor.rnc).data

  // const terminalesUsersrequest: any[] = UseFidelizacionHook(GetUsuariosTerminales, valor.rnc).data

  const userTerminalesData = UseFidelizacionHook(GetUsuariosTerminales, valor.rnc)

  const initialValue = {
    totalUsers: 0,
    usersAct: 0,
    usersIna: 0,
    usuariosList: [
      {
        usuario: '',
        usuarioId: 0
      }
    ]
  }

  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    if (userTerminalesData.data && typeof userTerminalesData.data === 'object') {
      setValue(prevState => ({ ...prevState, ...userTerminalesData.data }))
    }
  }, [userTerminalesData.data])

  // const terminalesrequest = UseFidelizacionHook(GetTerminales, valor.rnc)

  const [data, setData] = useState<any[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [dateCreate, setDateCreate] = useState<Date>(new Date())
  const [dateEnd, setDateEnd] = useState<Date>(new Date())
  const [operario, setOperario] = useState<string>('')
  const [estado, setEstado] = useState<string>('')
  const [terminales, setTerminales] = useState<any>()
  const [botonClicked, setBotonClicked] = useState(false)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  // const [operarioOptions] = useState<any[]>(...[initialValue])
  //const [terminalesOptions] = useState<TipoTerminal[]>(...[terminalesrequest])

  const [estadoOptions] = useState<any[]>([
    { id: 'ACT', value: 'Ganador' },
    { id: 'ANU', value: 'Anulado' },
    { id: 'EMI', value: 'Todos los Estados' }
  ])

  const handleButtonAceptar = () => {
    setBotonClicked(!botonClicked)
  }

  useEffect(() => {
    // type Props = {
    //   array: TipoTerminal[]
    //   id: Number
    // }

    // const filtrarIdTerminal = ({ array, id }: Props) => {
    //   return array.filter(function (t) {
    //     return t.terminalid === id
    //   })
    // }

    //console.log(filtrarIdTerminal({ terminalesrequest, terminales }))

    const parametros = {
      empresaid: valor.empresaId,
      fechaIni: dateCreate,
      fechaFin: dateEnd,
      identif: globalFilter,
      status: estado,
      usuario: operario,
      terminal: String(terminales ?? '')
    }

    // const parametros = {
    //   empresaid: 380,
    //   fechaIni: '2023-07-01',
    //   fechaFin: '2023-07-15',
    //   identif: globalFilter,
    //   status: estado,
    //   usuario: null,
    //   terminal: String(terminales)
    // }

    GetBoletosAutomaticos(parametros).then(response => {
      console.log('Este es el response', response)

      if (Array.isArray(response)) {
        if (response.length > 0) {
          console.log('Llegue aqui')
          setData(response)
        } else {
          setData([])
        }
      } else {
        console.log('Llegue aqui osea al else')
        setAlert({ message: response, severity: 'warning' })
      }
    })
    setTimeout(() => {
      setAlert(null)
    }, 5000)

    // const dataRequest = UseFidelizacionHook(GetBoletosAutomaticos(), parametros)
    console.log('Datos')
    console.log(data)
  }, [dateCreate, dateEnd, operario, terminales, valor.empresaid, estado, globalFilter, botonClicked])

  const columns = useMemo<ColumnDef<BoletosTypesWithAction, any>[]>(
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
        cell: ({ row }) => (
          <Checkbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler()
            }}
          />
        )
      },

      columnHelper.accessor('boleto', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.boleto,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.boleto}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha_creacion', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.fechaCreacion,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_creacion}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('status', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.est,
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

      columnHelper.accessor('nombre', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.nombre,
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

      columnHelper.accessor('identificacion', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.cedula,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.identificacion}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('telefono', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.telefono,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.telefono}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('celular', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.celular,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {String(row.original.celular)}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('direccion', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.direccion,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {String(row.original.direccion)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('terminal', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.terminal,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {String(row.original.terminal)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('usuario', {
        header: TraduccionPages(Params)!.Sorteo.BoletosAutoTabla.operario,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {String(row.original.usuario)}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as Boletos[],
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

  useEffect(() => {
    const filteredData = data

    setData(filteredData)
  }, [data, setData])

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
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'></CardContent>
          </Grid>
        </Grid>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={10} className='step-5'>
            <Grid item xs={15} sm={6} md={2} lg={2.2}>
              <Typography>{TraduccionPages(useParams())!.Sorteo.BoletosAutoFiltro.inputFechaInicio}</Typography>
              <AppReactDatepicker
                boxProps={{ className: 'is-full' }}
                selected={dateCreate}
                className='is-[200px]'
                placeholderText='Fecha Inicio'
                dateFormat={'yyyy-MM-dd'}
                onChange={(date: Date) => setDateCreate(date)}
                customInput={<CustomTextField fullWidth />}
              />
            </Grid>
            <Grid item xs={15} sm={6} md={2} lg={2.2}>
              <Typography>{TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.inputFechaFin}</Typography>
              <AppReactDatepicker
                boxProps={{ className: 'is-full' }}
                selected={dateEnd}
                className='is-[200px]'
                placeholderText={TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.inputFechaFin}
                dateFormat={'yyyy-MM-dd'}
                onChange={(date: Date) => setDateEnd(date)}
                customInput={<CustomTextField fullWidth />}
              />
            </Grid>
            <Grid item xs={15} sm={6} md={2} lg={2.7}>
              <Typography>{TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.inputOperarios}</Typography>

              <CustomTextField
                select
                id='select-country'
                value={operario}
                onChange={e => setOperario(e.target.value)}
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>{TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.inputOperarios}</MenuItem>

                {value.usuariosList.map(option => (
                  <MenuItem key={option.usuarioId} value={option.usuario}>
                    {option.usuario}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>{' '}
            <Grid item xs={15} sm={6} md={2} lg={2.2}>
              <Typography>{TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.inputEstado}</Typography>

              <CustomTextField
                select
                id='select-country'
                value={estado}
                onChange={e => setEstado(e.target.value)}
                className='is-[200px]'
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>{TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.inputEstado}</MenuItem>

                {estadoOptions.map(option => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.value}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} sm={6} md={2} lg={2}>
              <Typography>{TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.inputTerminales}</Typography>

              <CustomTextField
                select
                id='select-country'
                value={terminales}
                onChange={e => setTerminales(e.target.value)}
                className='is-[200px]'
                SelectProps={{ displayEmpty: true }}
              >
                {/* <MenuItem value=''>Terminales</MenuItem> */}

                {terminalesrequest.map(option => (
                  <MenuItem key={option.terminalid} value={option.nombre}>
                    {option.nombre}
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
                placeholder={TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.buscar}
                className='is-[250px] step-6'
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
            <div className='step-7'>
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_BOLETOS_AUTOMATICOS}>
                <Buttonexport data={data} />
              </AccionPermisoWrapper>
            </div>
            <Button variant='contained' className='is-full sm:is-auto' onClick={handleButtonAceptar}>
              {TraduccionPages(useParams())?.Sorteo.BoletosAutoFiltro.botonAceptar}
            </Button>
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

export default TableBoletosAuto
