'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// // Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'

import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Grid from
// import Chip from '@mui/material/Chip'
import Checkbox from '@mui/material/Checkbox'

// import IconButton from '@mui/material/IconButton'

// import { styled } from '@mui/material/styles'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

import Grid from '@mui/material/Grid'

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
// import type { ThemeColor } from '@core/types'
// import type { UsersType } from '@/types/apps/userTypes'

// import type { Locale } from '@configs/i18n'

// Component Imports
//import TableFilters from './TableFilters'
//import AddUserDrawer from './AddUserDrawer'
// import OptionMenu from '@core/components/option-menu'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// import CustomAvatar from '@core/components/mui/Avatar'

// // Util Imports
// import { getInitials } from '@/utils/getInitials'

// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import FiltersGanadoresSorteo from '@/app/[lang]/(dashboard)/Sorteo/GanadoresSorteo/filtersGamdoresSorteo'
import { CardContent, Chip, FormControlLabel, Switch } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Buttonexport from '@/components/utils/Buttonexport'

// import CustomAvatar from '@/@core/components/mui/Avatar'
// import { getInitials } from '@/utils/getInitials'
// import type { ProductosTypes } from '@/types/apps/Shopping/ProductosTypes'
import { EditIsEnable, GetProducts } from '@/libs/ShoppingApi/ProductosRequest'

// import { GetStatusOrder } from '@/libs/ShoppingApi/ProductosRequest'
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'
import OptionMenu from '@/@core/components/option-menu'
import EditDrawer from './EditDrawer'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import { useTour } from '@reactour/tour'

// import AddNewProductDialog from './AddNewProduct'

// import CardsGanadoresSorteo from './cardsGanadoresSorteo'
// import FiltersGanadoresSorteo from './filtersGamdoresSorteo'
// import Table from '@mui/material/Table'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type UsersTypeWithAction = ProductosTypes2 & {
  action?: string
}

// type UserRoleType = {
//   [key: string]: { icon: string; color: string }
// }

// type UserStatusType = {
//   [key: string]: ThemeColor
// }

// Styled Components
// const Icon = styled('i')({})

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

// Vars
// const userRoleObj: UserRoleType = {
//   admin: { icon: 'tabler-crown', color: 'error' },
//   author: { icon: 'tabler-device-desktop', color: 'warning' },
//   editor: { icon: 'tabler-edit', color: 'info' },
//   maintainer: { icon: 'tabler-chart-pie', color: 'success' },
//   subscriber: { icon: 'tabler-user', color: 'primary' }
// }

// const userStatusObj: UserStatusType = {
//   active: 'success',
//   pending: 'warning',
//   inactive: 'secondary'
// }

//const tableData = [{}]

// type DropStatus = {
//   ID: string
//   Nombre: string
// }

// type DropStock = {
//   stock: string
// }

type Props = {
  params: any
  tableData?: ProductosTypes2[]
}

type CategorySeleted = {
  id: string
  nombre: string
}

// Column Definitions
const columnHelper = createColumnHelper<UsersTypeWithAction>()

const TableProducts = ({ tableData, params }: Props) => {
  const { setCurrentStep } = useTour()

  const valor = JSON.parse(localStorage.getItem('Values')!)

  // // States
  // const [addUserOpen, setAddUserOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')
  const [DrawerData, SetDrawerData] = useState({} as ProductosTypes2)

  // const [ecommerceStatus, setEcommerceStatus] = useState<string>('0')
  const [statusCategoria, setCategoria] = useState<string>('0')

  // const [ecommerceStatusSelected, setEcommerceStatusSelected] = useState<DropStatus[]>([])
  const [CategoriaSelected, setCategoriaSelected] = useState<CategorySeleted[]>([])

  useEffect(() => {
    GetAllCategories(valor.empresaId).then((result: any) => {
      setCategoriaSelected(result)
    })

    // GetStatusOrder().then((result: any) => {
    //   setEcommerceStatusSelected(result)
    // })
  }, [])

  // const [Stock, setStock] = useState<DropStock['stock']>('')
  const [open, setOpen] = useState<boolean>(false)

  const handleClickOpen = (rowdata: ProductosTypes2) => {
    setOpen(true)

    SetDrawerData(rowdata)
    console.log('DATOS A EDITAR', rowdata)
  }

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId,

      // status: String(ecommerceStatus),
      statusCategoria: String(statusCategoria)
    }

    GetProducts(params)
      .then(result => {
        setData(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [statusCategoria, valor.empresaId])

  //TO DO HACER QUE CAMBIE EL ESTADO DE HABILITADO
  // const EditHabilitar = async (params: any) => {
  //   await EditIsEnable(params)
  //   console.log('Publicando...', params)

  // location.reload()
  // }

  const EditHabilitar = async (row: ProductosTypes2) => {
    try {
      const nuevoEstado = !row.isEnable

      await EditIsEnable({
        id: row.id,
        categoryId: row.categoryId,
        code: row.sku,
        empresaid: row.empresaid,
        nombre: row.nombre,
        descripcion: row.descripcion,
        precio: row.precio,
        quantity: row.quantity,
        sku: row.sku,
        imagenUrl: row.imagenUrl,
        estadoId: row.estadoId,
        IsEnable: nuevoEstado
      })

      location.reload()

      // setData(prevData => prevData.map(item => (item.id === row.id ? { ...item, isEnable: nuevoEstado } : item)))
    } catch (error) {
      console.error('Error al actualizar el estado habilitado:', error)
    }
  }

  // Hooks
  // const { lang: locale } = useParams()

  const columns = useMemo<ColumnDef<UsersTypeWithAction, any>[]>(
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
      columnHelper.accessor('ID', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Acciones,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary step-33'
              tourProps={33}
              tourClass='step-34'
              options={[
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit,
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      setCurrentStep(34)
                      handleClickOpen(row.original)
                    }
                  }
                },
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Habilitar,
                  icon: 'tabler-upload text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      await EditHabilitar(row.original)
                    }
                  }
                }
              ]}
            />
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Producto,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ imagenUrl: row.original.imagenUrl, nombre: row.original.nombre })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                <strong>{row.original.nombre}</strong>
                <br />
                {row.original.descripcion}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombreCategoria', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Categoria,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {row.original.iconCategoria}
            {/* {getAvatar({ imagenUrl: row.original.imagenUrl, nombre: row.original.nombre })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.nombreCategoria}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('stock', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Existencia,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <FormControlLabel control={<Switch defaultChecked disabled />} label='' />
              <Typography color='text.primary' className='font-medium'>
                {row.original.stock}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),

      // columnHelper.accessor('sku', {
      //   header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.SKU,
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-4'>
      //       {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
      //       <div className='flex flex-col'>
      //         <Typography color='text.primary' className='font-medium'>
      //           {row.original.sku}
      //         </Typography>
      //         {/* <Typography variant='body2'>{row.original.username}</Typography> */}
      //       </div>
      //     </div>
      //   )
      // }),
      columnHelper.accessor('precio', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Precio,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.precio}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('quantity', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.QTY,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.quantity}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),

      // columnHelper.accessor('estadoId', {
      //   header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Estado,
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-4'>
      //       {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
      //       <div className='flex flex-col'>
      //         <Typography color='text.primary' className='font-medium'>
      //           {row.original.estadoId === 2 ? (
      //             <Chip label={row.original.nombreEstados} color='success' size='small' variant='tonal' />
      //           ) : row.original.estadoId === 3 ? (
      //             <Chip label={row.original.nombreEstados} color='warning' size='small' variant='tonal' />
      //           ) : (
      //             <Chip label={row.original.nombreEstados} color='error' size='small' variant='tonal' />
      //           )}
      //         </Typography>
      //         {/* <Typography variant='body2'>{row.original.username}</Typography> */}
      //       </div>
      //     </div>
      //   )
      // }),
      columnHelper.accessor('isEnable', {
        header: 'Habilitado',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.isEnable === true ? (
                  <Chip label='Si' color='success' size='small' variant='tonal' />
                ) : row.original.isEnable === false ? (
                  <Chip label='No' color='secondary' size='small' variant='tonal' />
                ) : (
                  <Chip label={row.original.isEnable} color='error' size='small' variant='tonal' />
                )}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as ProductosTypes2[],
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

  const getAvatar = (params: Pick<ProductosTypes2, 'imagenUrl' | 'nombre'>) => {
    const { imagenUrl } = params

    if (imagenUrl) {
      return <CustomAvatar src={imagenUrl} skin='light' size={34} variant='square' />
    } else {
      return (
        <CustomAvatar skin='light' size={34} variant='square'>
          {/* {getInitials(nombre as string)} */}
        </CustomAvatar>
      )
    }
  }

  return (
    <>
      <Card className='step-25'>
        <CardHeader title={TraduccionPages(params).Compras.ComprasSubMenu.Labels.Filtro} className='pbe-4' />

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={8}>
            {/* <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                id='select-status'
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
                value={ecommerceStatus}
                onChange={e => setEcommerceStatus(e.target.value)}
              >
                <MenuItem value='0'>Select Status</MenuItem>
                {ecommerceStatusSelected.map(x => (
                  <MenuItem key={x.ID} value={x.ID}>
                    {x.Nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid> */}
            <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                id='select-category'
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
                value={statusCategoria}
                onChange={e => setCategoria(e.target.value)}
              >
                <MenuItem value='0'>Select Categoria</MenuItem>
                {CategoriaSelected.map(x => (
                  <MenuItem key={x.id} value={x.id}>
                    {x.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            {/* <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                id='select-stock'
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
                value={Stock}
                onChange={e => setStock(e.target.value)}
              >
                <MenuItem value=''>Select Stock</MenuItem>
              </CustomTextField>
            </Grid> */}
          </Grid>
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
              placeholder={TraduccionPages(params).Compras.ComprasSubMenu.Funciones.Buscar}
              className='is-full sm:is-auto'
            />
            <Buttonexport data={data != null ? data : []} />
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              className='is-full sm:is-auto step-26'
              href='Productos/AddProducts'
            >
              {TraduccionPages(params).Compras.ComprasSubMenu.Funciones.AñadirProducto}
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
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
      <EditDrawer
        open={open}
        data={DrawerData}
        titulo={TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.modificar}
        setOpen={value => setOpen(value)}
      />
    </>
  )
}

export default TableProducts
