'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Progress from '@mui/material/LinearProgress'
import type { ThemeColor } from '@core/types'
import { useTheme } from '@mui/material/styles'

import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import OptionMenu from '@core/components/option-menu'

import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

// import DialogCreatePremio from '@/components/Sorteo/DialogModificarPremio'
import DialogCreateOportunidad from '@/components/Offers/DialogCrearOportunidad'

import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'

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

import type { PremiosInstaType } from '@/types/apps/Sorteo/PremiosInsta'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type OfertaItemsTypeWithAction = OfertaItemsType & {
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

// Column Definitions
const columnHelper = createColumnHelper<OfertaItemsTypeWithAction>()

const UserListTable = () => {
  const theme = useTheme()

  const tableData: OfertaItemsType[] = [
    {
      id: 1,
      nombre: 'Oferta 1',
      categoria: 'Categoria 1',
      vistas: 100,
      favoritos: 50,
      compras: 20,
      calificacion: 4,
      comentarios: 10,
      fechaInicio: '01/01/2021',
      fechaFin: '01/01/2022',
      estado: 'Activo'
    },
    {
      id: 2,
      nombre: 'Oferta 2',
      categoria: 'Categoria 2',
      vistas: 200,
      favoritos: 100,
      compras: 40,
      calificacion: 3,
      comentarios: 20,
      fechaInicio: '01/01/2021',
      fechaFin: '01/01/2022',
      estado: 'Activo'
    },
    {
      id: 3,
      nombre: 'Oferta 3',
      categoria: 'Categoria 3',
      vistas: 300,
      favoritos: 150,
      compras: 60,
      calificacion: 2,
      comentarios: 30,
      fechaInicio: '01/01/2021',
      fechaFin: '01/01/2022',
      estado: 'Activo'
    },
    {
      id: 4,
      nombre: 'Oferta 4',
      categoria: 'Categoria 4',
      vistas: 400,
      favoritos: 200,
      compras: 80,
      calificacion: 1,
      comentarios: 40,
      fechaInicio: '01/01/2021',
      fechaFin: '01/01/2022',
      estado: 'Activo'
    },
    {
      id: 5,
      nombre: 'Oferta 5',
      categoria: 'Categoria 5',
      vistas: 500,
      favoritos: 250,
      compras: 100,
      calificacion: 5,
      comentarios: 50,
      fechaInicio: '01/01/2021',
      fechaFin: '01/01/2022',
      estado: 'Activo'
    }
  ]

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(tableData)

  // const [deleteTrigger, setDeleteTrigger] = useState(false)
  // const [updateTrigger, setUpdateTrigger] = useState(false)

  const [globalFilter, setGlobalFilter] = useState('')
  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [dataOfertas, setDataOfertas] = useState<PremiosInstaType>()

  const handleClickOpen = (rowdata: any, type: number) => {
    console.log(type)

    // setType(type)
    setDataOfertas(rowdata)
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = () => {
    // setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
    setOpenCreate(false)
  }

  const [empresaId, setEmpresaId] = useState<String>('8')

  const menuItems = [
    { id: '1', nombre: 'Item 1' },
    { id: '2', nombre: 'Item 2' },
    { id: '3', nombre: 'Item 3' },
    { id: '8', nombre: 'Tennos Business' }
  ]

  type DataType = {
    title: string
    chipText: string
    progress: number
    subtitle: string
    chipColor?: ThemeColor
    progressColor?: ThemeColor
  }

  const dataCard: DataType[] = [
    {
      progress: 85,
      chipText: '+92k',
      chipColor: 'success',
      title: 'Comprados',
      subtitle: 'Porcentaje'
    },
    {
      progress: 65,
      chipText: '+38k',
      chipColor: 'success',
      progressColor: 'info',
      title: 'Compartidas',
      subtitle: 'Porcentaje'
    }
  ]

  const columns = useMemo<ColumnDef<OfertaItemsTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('nombre', {
        header: 'Nombre',
        cell: ({ row }) => <Typography>{row.original.nombre}</Typography>
      }),
      columnHelper.accessor('categoria', {
        header: 'Categoria',
        cell: ({ row }) => <Typography>{row.original.categoria}</Typography>
      }),
      columnHelper.accessor('vistas', {
        header: 'Vistas',
        cell: ({ row }) => <Typography>{row.original.vistas}</Typography>
      }),
      columnHelper.accessor('favoritos', {
        header: 'Favoritos',
        cell: ({ row }) => <Typography>{row.original.favoritos}</Typography>
      }),
      columnHelper.accessor('compras', {
        header: 'Compras',
        cell: ({ row }) => <Typography>{row.original.compras}</Typography>
      }),
      columnHelper.accessor('calificacion', {
        header: 'Calificacion',
        cell: ({ row }) => <Typography>{row.original.calificacion}</Typography>
      }),
      columnHelper.accessor('comentarios', {
        header: 'Comentarios',
        cell: ({ row }) => <Typography>{row.original.comentarios}</Typography>
      }),
      columnHelper.accessor('fechaInicio', {
        header: 'Inicio',
        cell: ({ row }) => <Typography>{row.original.fechaInicio}</Typography>
      }),
      columnHelper.accessor('fechaFin', {
        header: 'Fin',
        cell: ({ row }) => <Typography>{row.original.fechaFin}</Typography>
      }),
      columnHelper.accessor('estado', {
        header: 'Estado',
        cell: ({ row }) => <Typography>{row.original.estado}</Typography>
      }),
      columnHelper.accessor('favoritos', {
        header: 'Favoritos',
        cell: ({ row }) => <Typography>{row.original.favoritos}</Typography>
      }),
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: 'Modificar',
                  icon: 'tabler-download text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1)
                    }
                  }
                },
                {
                  text: 'Eliminar',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      const { id } = row.original

                      console.log('Logica de eliminar', id)

                      // setDeleteTrigger(prevDeleteTrigger => !prevDeleteTrigger) // Invierte el valor actual del estado
                    }
                  }
                }
              ]}
            />
          </div>
        ),
        enableSorting: false
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as OfertaItemsType[],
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
      <DialogCreateOportunidad
        open={openCreate}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        data={dataOfertas}
      />
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={String('Ofertas')}
            title='Total'
            title1v='Activos'
            title2v='Inactivos'
            SubVtotal={String('200')}
            SubStotal={String('300')}
            porcertaje=''
            SubVporcertaje={'200' + '%'}
            SubSporcertaje={'300' + '%'}
            valor={'40'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <Card>
            <CardHeader title='Statistics' action={<OptionMenu options={['Refresh', 'Share', 'Update']} />} />
            <CardContent className='flex flex-col gap-y-6'>
              {dataCard.map((item, index) => (
                <div key={index} className='flex flex-col gap-2'>
                  <div className='flex items-center justify-between gap-3'>
                    <Typography variant='h6'>{item.title}</Typography>
                    <Chip variant='tonal' label={item.chipText} size='small' color={item.chipColor} />
                  </div>
                  <div>
                    <div className='flex items-center justify-between gap-3'>
                      <Typography>{item.subtitle}</Typography>
                      <Typography variant='body2' color='text.disabled'>
                        {item.progress}%
                      </Typography>
                    </div>
                    <Progress
                      variant='determinate'
                      value={item.progress}
                      className='bs-2 mbs-1'
                      color={item.progressColor}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={String('Me Gusta')}
            title='Total'
            title1v='Ofertas Activas'
            title2v='Ofertas Inactivas'
            SubVtotal={String('622')}
            SubStotal={String('225')}
            porcertaje=''
            SubVporcertaje={'62.2' + '%'}
            SubSporcertaje={'25.5' + '%'}
            valor={'62.2'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-user-plus'
            series={[{ data: [0, 19, 7, 27, 15, 40] }]}
            title='Consumos del año'
            avatarColor={theme.palette.error.main}
            Porcertanje={80}
            coloricon='error'
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Grid container spacing={6}>
                <Grid item xs={12} sm={4}>
                  <CustomTextField
                    select
                    fullWidth
                    id='select-plan'
                    value={empresaId}
                    onChange={e => setEmpresaId(e.target.value)}
                    SelectProps={{ displayEmpty: true }}
                  >
                    {/* <MenuItem value='8'>Tennos Business</MenuItem> */}

                    {menuItems.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <CustomTextField
                    select
                    fullWidth
                    id='select-plan'
                    value={empresaId}
                    onChange={e => setEmpresaId(e.target.value)}
                    SelectProps={{ displayEmpty: true }}
                  >
                    {/* <MenuItem value='8'>Tennos Business</MenuItem> */}

                    {menuItems.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <CustomTextField
                    select
                    fullWidth
                    id='select-plan'
                    value={empresaId}
                    onChange={e => setEmpresaId(e.target.value)}
                    SelectProps={{ displayEmpty: true }}
                  >
                    {/* <MenuItem value='8'>Tennos Business</MenuItem> */}

                    {menuItems.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
              </Grid>
            </CardContent>
            <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder='Buscar Nombre'
                className='is-full sm:is-auto'
              />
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
                <Button
                  color='secondary'
                  variant='tonal'
                  startIcon={<i className='tabler-upload' />}
                  className='is-full sm:is-auto'
                >
                  Export
                </Button>
                <Button
                  variant='contained'
                  startIcon={<i className='tabler-plus' />}
                  onClick={() => handleClickOpen(null, 0)}
                  className='is-full sm:is-auto'
                >
                  Crear Oferta
                </Button>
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
                        No se encontro ningun registro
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
        </Grid>
      </Grid>
    </>
  )
}

export default UserListTable
