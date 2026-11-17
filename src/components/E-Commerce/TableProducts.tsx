'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'
import * as React from 'react'

// // Next Imports

// MUI Imports
import Card from '@mui/material/Card'

import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'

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

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import {
  DeleteProducts,
  EditIsEnable,
  GetProducts,
  UpdateProductos,
  EditIsSugerido,
  InsertRegaloAutomaticoProducto,
  DeleteRegaloAutomaticoProducto,
  GetVariantesProducto
} from '@/libs/ShoppingApi/ProductosRequest'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import FiltersGanadoresSorteo from '@/app/[lang]/(dashboard)/Sorteo/GanadoresSorteo/filtersGamdoresSorteo'
import { CardContent, Chip, FormControlLabel, Switch } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Buttonexport from '@/components/utils/Buttonexport'



// import { GetStatusOrder } from '@/libs/ShoppingApi/ProductosRequest'
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'
import OptionMenu from '@/@core/components/option-menu'
import EditDrawer from './EditDrawer'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import { useTour } from '@reactour/tour'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAtom } from 'jotai'
import { ProductsDataAtom } from './Products/ProductsAtoms'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'
import ConfigurarRegaloAutomaticoDialog from './ConfigurarRegaloAutomaticoDialog'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'
import { IsPalaPizza } from '@/utils/palapizza'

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
  params: any
  tableData?: ProductosTypes2[]
}

type CategorySeleted = {
  id: string
  nombre: string
}

// Guarda la ultima categoria usada para volver al mismo filtro despues de crear/editar productos.
const PRODUCTOS_CATEGORY_STORAGE_KEY = 'ShoppingProductosLastCategoryId'

// Column Definitions
const columnHelper = createColumnHelper<UsersTypeWithAction>()

const isProductoSugerido = (producto: ProductosTypes2) =>
  producto.isSugerido === true || producto.isSugerido === 1

const tieneRegaloAutomatico = (producto: ProductosTypes2) =>
  producto.montoRegalo !== null && producto.montoRegalo !== undefined

const TableProducts = ({ tableData, params }: Props) => {
  const { setCurrentStep } = useTour()
  const router = useRouter()
  const searchParams = useSearchParams()
  const categoryIdParam = searchParams.get('categoryId')

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const isPalaPizza = IsPalaPizza(valor.empresaId);
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId));
  const showSucursalFilter = !isBranchLimited;

  // // States
  // const [addUserOpen, setAddUserOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<ProductosTypes2[]>(tableData ?? [])
  const [reload, setReload] = useState(0)
  const [isTableLoading, setIsTableLoading] = useState(false)
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true)
  const [isSucursalesLoading, setIsSucursalesLoading] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [DrawerData,] = useState({} as ProductosTypes2)

  // const [ecommerceStatus, setEcommerceStatus] = useState<string>('0')
  const [statusCategoria, setCategoria] = useState<string>(() => categoryIdParam || localStorage.getItem(PRODUCTOS_CATEGORY_STORAGE_KEY) || '0')
  const isFiltersLoading = isCategoriesLoading || isSucursalesLoading

  // const [ecommerceStatusSelected, setEcommerceStatusSelected] = useState<DropStatus[]>([])
  const [CategoriaSelected, setCategoriaSelected] = useState<CategorySeleted[]>([])
  const [, setProductsData] = useAtom(ProductsDataAtom)
  const [giftDialogOpen, setGiftDialogOpen] = useState(false)
  const [giftProduct, setGiftProduct] = useState<ProductosTypes2 | null>(null)

  const [sucursales, setSucursales] = useState<SucursalesTypes[]>([])
  const [statusSucursal, setStatusSucursal] = useState<string>(() => isBranchLimited ? String(valor.userSucursal) : '0')

  useEffect(() => {
    if (!isPalaPizza || !valor?.rnc) return

    let isActive = true

    setIsSucursalesLoading(true)

    GetSucursales({ rnc: valor.rnc, status: 'ACT' })
      .then((sucursalesData) => {
        if (!isActive) return

        let sucursalesDisponibles = Array.isArray(sucursalesData) ? sucursalesData : []

        if (isBranchLimited) {
          sucursalesDisponibles = sucursalesDisponibles.filter(s => Number(s.empresaid) === Number(valor.userSucursal))
          setSucursales(sucursalesDisponibles)
          setStatusSucursal(String(valor.userSucursal))
        } else {
          setSucursales(sucursalesDisponibles)

          if (sucursalesDisponibles.length > 0) {
            setStatusSucursal(String(sucursalesDisponibles[0].empresaid))
          } else {
            setStatusSucursal('0')
          }
        }
      })
      .finally(() => {
        if (!isActive) return

        setIsSucursalesLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [isPalaPizza, valor?.rnc, isBranchLimited, valor?.userSucursal])

  useEffect(() => {
    if (isSucursalesLoading) return

    if (isPalaPizza && !statusSucursal) return

    let isActive = true

    setIsCategoriesLoading(true)

    const empresaParaCategorias = isPalaPizza && statusSucursal !== '0' ? Number(statusSucursal) : valor.empresaId

    GetAllCategories(empresaParaCategorias)
      .then((result: any) => {
        if (!isActive) return

        const categorias = Array.isArray(result) ? result : []

        setCategoriaSelected(categorias)

        // Prioriza la categoria recibida por URL o la ultima guardada antes de usar la primera disponible.
        const storedCategoryId = localStorage.getItem(PRODUCTOS_CATEGORY_STORAGE_KEY)
        const preferredCategoryId = String(categoryIdParam || storedCategoryId || '')
        const categoryExists = preferredCategoryId === '0' || categorias.some(categoria => String(categoria.id) === preferredCategoryId)

        if (categoryExists && preferredCategoryId) {
          setCategoria(preferredCategoryId)
        } else if (categorias.length > 0) {
          setCategoria(String(categorias[0].id))
        } else {
          setCategoria('0')
        }
      })
      .finally(() => {
        if (!isActive) return

        setIsCategoriesLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [statusSucursal, isSucursalesLoading, categoryIdParam, isPalaPizza, valor.empresaId])

  const handleCategoriaChange = (categoryId: string) => {
    // Mantiene el filtro seleccionado disponible para la proxima recarga o retorno desde formularios.
    localStorage.setItem(PRODUCTOS_CATEGORY_STORAGE_KEY, categoryId)
    setCategoria(categoryId)
  }

  // const [Stock, setStock] = useState<DropStock['stock']>('')
  const [open, setOpen] = useState<boolean>(false)

  useEffect(() => {
    if (!statusCategoria || isFiltersLoading) return

    const empresaParaProductos = valor.empresaId
    const sucursalParaProductos = isPalaPizza ? Number(statusSucursal) : 0

    let isActive = true

    setReload(prev => prev + 1)
    setIsTableLoading(true)

    const params = {
      empresaid: empresaParaProductos,

      // status: String(ecommerceStatus),
      statusCategoria: String(statusCategoria),
      sucursalID: sucursalParaProductos
    }

    GetProducts(params)
      .then(result => {
        if (!isActive) return

        setData(Array.isArray(result) ? result : [])
      })
      .catch(() => {
        if (!isActive) return

        setData([])
      })
      .finally(() => {
        if (!isActive) return

        setIsTableLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [statusCategoria, statusSucursal, isFiltersLoading, isPalaPizza, valor.empresaId])

  //TO DO HACER QUE CAMBIE EL ESTADO DE HABILITADO
  // const EditHabilitar = async (params: any) => {
  //   await EditIsEnable(params)
  //   console.log('Publicando...', params)

  // location.reload()
  // }

  const UpdateProducto = async (params: ProductosTypes2) => {
    params.empresaid = valor.empresaId

    params.empresaid = valor.empresaId
    params.nombre = params.nombre || ''
    params.categoryId = Number(params.categoryId) || 0
    params.descripcion = params.descripcion || ''
    params.stock = params.stock || ''
    params.sku = params.sku
    params.precio = params.precio
    params.quantity = Number(params.quantity) || 0
    params.estadoId = params.estadoId
    params.code = params.code
    params.itbis = params.itbis
    params.imagenUrl = params.productImages?.[0]?.imageUrl || params.imagenUrl || ''
    params.purchasePrice = params.purchasePrice
    params.productConfg = params.productConfg
    params.isEnable = params.isEnable
    params.usuarioid = valor.usuarioid

    await UpdateProductos(params)
  }

  const EditHabilitar = async (row: ProductosTypes2) => {
    const nuevoEstado = !Boolean(row.isEnable)

    // Actualiza la UI primero para que el switch anime el cambio de estado.
    setData(prevData =>
      (prevData as ProductosTypes2[]).map(item =>
        item.id === row.id ? { ...item, isEnable: nuevoEstado } : item
      )
    )

    try {
      if (isPalaPizza) {
        const params = {
          ...row,
          isEnable: nuevoEstado
        }

        await UpdateProducto(params)
      } else {
        await EditIsEnable({
          id: row.id,
          categoryId: row.categoryId,
          code: isNaN(Number(row.code)) ? 0 : Number(row.code),
          empresaid: row.empresaid,
          usuarioid: valor.usuarioid,
          nombre: row.nombre,
          descripcion: row.descripcion,
          precio: row.precio,
          quantity: row.quantity,
          sku: row.sku,
          imagenUrl: row.imagenUrl,
          estadoId: row.estadoId,
          IsEnable: nuevoEstado
        })
      }
    } catch (error) {
      // Revierte el estado local si falla la actualización remota.
      setData(prevData =>
        (prevData as ProductosTypes2[]).map(item =>
          item.id === row.id ? { ...item, isEnable: row.isEnable } : item
        )
      )

      console.error('Error al actualizar el estado habilitado:', error)
    }
  }


  const Eliminar = async (row: ProductosTypes2) => {
    try {
      await DeleteProducts({ productoID: row.id, empresaid: row.empresaid, usuarioid: valor.usuarioid })

      // Update the local state by filtering out the deleted product
      setData(prevData => (prevData as ProductosTypes2[]).filter(product => product.id !== row.id))
    } catch (error) {
      console.error('Error al eliminar el producto:', error)

      // Add error notification here if you have a notification system
    }
  }

  const toggleSugerido = async (row: ProductosTypes2) => {
    try {
      const actualmenteSugerido = isProductoSugerido(row)
      const nuevoValor = !actualmenteSugerido

      await EditIsSugerido({
        empresaid: row.empresaid,
        productoId: row.id,
        isSugerido: nuevoValor
      })

      setData(prevData =>
        (prevData as ProductosTypes2[]).map(product =>
          product.id === row.id ? { ...product, isSugerido: nuevoValor } : product
        )
      )
    } catch (error) {
      console.error('Error al actualizar sugerido:', error)
    }
  }

  const guardarRegaloAutomatico = async (producto: ProductosTypes2, monto: number) => {
    try {
      await InsertRegaloAutomaticoProducto({
        productoId: producto.id,
        montoRegalo: monto
      })

      setData(prevData =>
        (prevData as ProductosTypes2[]).map(product =>
          product.id === producto.id ? { ...product, montoRegalo: monto } : product
        )
      )
    } catch (error) {
      console.error('Error al guardar regalo automático:', error)
    }
  }

  const desactivarRegaloAutomatico = async (producto: ProductosTypes2) => {
    try {
      await DeleteRegaloAutomaticoProducto({
        productoid: producto.id
      })

      setData(prevData =>
        (prevData as ProductosTypes2[]).map(product =>
          product.id === producto.id ? { ...product, montoRegalo: null } : product
        )
      )
    } catch (error) {
      console.error('Error al desactivar regalo automático:', error)
    }
  }

  // Hooks
  // const { lang: locale } = useParams()

  const columns = useMemo<ColumnDef<UsersTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('ID', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Acciones,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              options={[
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.VerProducto,
                  icon: 'tabler-file-description text-[22px]',
                  accionId: ACTION_IDS.VER_PRODUCTO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      setCurrentStep(34)

                      const productWithVariants = { ...row.original }

                      try {
                        const targetId = row.original.id || row.original.ID

                        if (targetId) {
                          const variants = await GetVariantesProducto(targetId)

                          productWithVariants.VariantesCategorias = variants
                        }
                      } catch (error) {
                        console.error('Error al obtener variantes:', error)
                      }

                      setProductsData(productWithVariants)

                      router.push(`/Shopping/Productos/ViewProducts?categoryId=${productWithVariants.categoryId || statusCategoria}`)

                      //handleClickOpen(row.original)
                    }
                  }
                },
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit,
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.EDITAR_PRODUCTO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      setCurrentStep(34)
                      
                      const productWithVariants = { ...row.original }

                      try {
                        const targetId = row.original.id || row.original.ID

                        if (targetId) {
                          const variants = await GetVariantesProducto(targetId)

                          productWithVariants.VariantesCategorias = variants
                        }
                      } catch (error) {
                        console.error('Error al obtener variantes:', error)
                      }

                      setProductsData(productWithVariants)

                      router.push(`/Shopping/Productos/EditProducts?categoryId=${productWithVariants.categoryId || statusCategoria}`)

                    }
                  }
                },
                {
                  text: row.original.isEnable
                    ? TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Deshabilitar
                    : TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Habilitar,
                  icon: 'tabler-upload text-[22px]',
                  accionId: ACTION_IDS.DESHABILITAR_PRODUCTO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      await EditHabilitar(row.original)
                    }
                  }
                },
                {
                  text: isProductoSugerido(row.original) ? 'Quitar sugerido' : 'Marcar como sugerido',
                  icon: 'tabler-shopping-cart text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      await toggleSugerido(row.original)
                    }
                  }
                },
                {
                  text: tieneRegaloAutomatico(row.original) ? 'Eliminar regalo automático' : 'Agregar como regalo automático',
                  icon: 'tabler-gift text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      if (tieneRegaloAutomatico(row.original)) {
                        await desactivarRegaloAutomatico(row.original)
                      } else {
                        setGiftProduct(row.original)
                        setGiftDialogOpen(true)
                      }
                    }
                  }
                },
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.eliminar,
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_PRODUCTO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      console.log('eliminar')

                      Eliminar({ ...row.original, usuarioid: valor.usuarioid })
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-33'
                  tourProps={33}
                  tourClass='step-34'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        )
      }),
      columnHelper.accessor('isEnable', {
        header: 'Habilitado',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <AccionPermisoWrapper accionId={ACTION_IDS.DESHABILITAR_PRODUCTO}>
              <Switch
                checked={Boolean(row.original.isEnable)}
                onChange={() => EditHabilitar(row.original)}
                sx={{
                  '& .MuiSwitch-switchBase': {
                    transitionDuration: '300ms'
                  },
                  '& .MuiSwitch-thumb': {
                    transition: 'all 300ms ease'
                  },
                  '& .MuiSwitch-track': {
                    transition: 'opacity 300ms ease, background-color 300ms ease'
                  }
                }}
              />
            </AccionPermisoWrapper>
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Producto,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ imagenUrl: row.original.imagenUrl, nombre: row.original.nombre, productImages: row.original.productImages })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                <strong>{row.original.nombre}</strong>
                <br />
                {row.original.descripcion.length > 50
                  ? row.original.descripcion.slice(0, 50) + '...'
                  : row.original.descripcion}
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
      columnHelper.accessor('purchasePrice', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.PrecioDescuento,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.purchasePrice}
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
      columnHelper.accessor('isSugerido', {
        header: 'Sugerido',
        cell: ({ row }) => {
          const sugerido = isProductoSugerido(row.original)

          return (
            <div className='flex items-center gap-2'>
              <span
                className={sugerido ? 'text-success text-[18px]' : 'text-textDisabled text-[18px]'}
              >
                ●
              </span>
              <Typography
                color={sugerido ? 'success.main' : 'text.secondary'}
                className='font-medium'
              >
                {sugerido ? 'Sugerido' : 'No Sugerido'}
              </Typography>
            </div>
          )
        }
      }),
      columnHelper.accessor('montoRegalo', {
        header: 'Regalo automático',
        cell: ({ row }) => {
          const activo = tieneRegaloAutomatico(row.original)

          return (
            <div className='flex items-center gap-2'>
              {activo ? (
                <Chip label='Activado' color='warning' size='small' variant='tonal' />
              ) : (
                <Chip label='Desactivado' color='secondary' size='small' variant='tonal' />
              )}
            </div>
          )
        }
      }),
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

  const getAvatar = (params: Pick<ProductosTypes2, 'imagenUrl' | 'nombre' | 'productImages'>) => {
    const { imagenUrl, productImages } = params

    // Usar imagenUrl si existe, sino usar la primera imagen de productImages
    const imageUrl = imagenUrl || (productImages && productImages.length > 0 ? productImages[0].imageUrl : null)

    if (imageUrl) {
      return <CustomAvatar src={imageUrl} skin='light' size={34} variant='square' />
    } else {
      return (
        <CustomAvatar skin='light' size={34} variant='square'>
          {/* {getInitials(nombre as string)} */}
        </CustomAvatar>
      )
    }
  }

  return (
    <React.Fragment>
      <Card className='step-25'>
        <CardHeader title={TraduccionPages(params).Compras.ComprasSubMenu.Labels.Filtro} className='pbe-4' />

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-[2px]'>
          <Grid container spacing={0} sx={{ width: 'auto', gap: '10px' }}>

            {
              isPalaPizza && showSucursalFilter && (
                <Grid item xs='auto'>
                  <CustomTextField
                    select
                    id='select-sucursal'
                    className='is-[250px]'
                    SelectProps={{ displayEmpty: true }}
                    value={statusSucursal}
                    disabled={isFiltersLoading}
                    onChange={e => setStatusSucursal(e.target.value)}
                  >
                    <MenuItem value='0'>
                      {isSucursalesLoading ? 'Cargando sucursales...' : 'Todas las sucursales'}
                    </MenuItem>
                    {sucursales?.map(x => (
                      <MenuItem key={x.empresaid} value={String(x.empresaid)}>
                        {x.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
              )
            }
            <Grid item xs='auto'>
              <CustomTextField
                select
                id='select-category'
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
                value={statusCategoria}
                disabled={isFiltersLoading}
                onChange={e => handleCategoriaChange(e.target.value)}
              >
                <MenuItem value='0'>
                  {isFiltersLoading ? 'Cargando categorias...' : 'Todas las categorias'}
                </MenuItem>
                {CategoriaSelected.map(x => (
                  <MenuItem key={x.id} value={x.id}>
                    {x.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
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
              disabled={isFiltersLoading || isTableLoading}
            />
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_PRODUCTOS}>
              <Buttonexport data={data != null ? data : []} />
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.AÑADIR_PRODUCTO}>
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                className='is-full sm:is-auto step-26'
                href={`Productos/AddProducts${statusCategoria && statusCategoria !== '0' ? `?categoryId=${statusCategoria}` : ''}`}
              >
                {TraduccionPages(params).Compras.ComprasSubMenu.Funciones.AñadirProducto}
              </Button>
            </AccionPermisoWrapper>
          </div>
        </div>
        <div key={reload} className='overflow-x-auto'>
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
            {isTableLoading || isFiltersLoading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    <div className='flex items-center justify-center gap-3 py-8'>
                      <CircularProgress size={24} />
                      <Typography color='text.secondary'>
                        {isFiltersLoading ? 'Cargando filtros...' : 'Cargando productos...'}
                      </Typography>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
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
      <ConfigurarRegaloAutomaticoDialog
        open={giftDialogOpen}
        onClose={() => {
          setGiftDialogOpen(false)
          setGiftProduct(null)
        }}
        product={giftProduct}
        onSave={async amount => {
          if (giftProduct) {
            await guardarRegaloAutomatico(giftProduct, amount)
          }

          setGiftDialogOpen(false)
          setGiftProduct(null)
        }}
      />
    </React.Fragment>
  )
}

export default TableProducts
