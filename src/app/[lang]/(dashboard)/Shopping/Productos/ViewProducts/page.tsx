'use client'
import { useEffect, useState } from 'react'

// import InfoProductsCard from '@/components/E-Commerce/InfoProductsCard'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  InputLabel,
  MenuItem,
  Chip,
  Divider,
  Typography,
  Checkbox,
  ListItemText

  //Switch
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'

// Third-party Imports

// React Imports

// MUI Imports


// Third-party Imports
import type { ProductosTypes2, ProductSizes, ProductColors } from '@/types/apps/Shopping/ProductosTypes'

// import type { status } from '@/types/apps/Shopping/ProductosTypes'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { GetProductsSizes, GetProductsColors } from '@/libs/ShoppingApi/ProductosRequest'

// import { GetStatusOrder } from '@/libs/ShoppingApi/ProductosRequest'
import { useParams, useRouter } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import type { Locale } from '@/configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import { useTour } from '@reactour/tour'
import { EditorState, ContentState } from 'draft-js'

import * as React from 'react'
import FormControl from '@mui/material/FormControl'
import type { SelectChangeEvent } from '@mui/material/Select'
import Select from '@mui/material/Select'
import TextField from '@mui/material/TextField'

import type { GridColDef } from '@mui/x-data-grid'
import { DataGrid } from '@mui/x-data-grid'
import Paper from '@mui/material/Paper'

//import { useSearchParams } from 'next/navigation'
import { ProductsDataAtom } from '@/components/E-Commerce/Products/ProductsAtoms'
import { useAtom } from 'jotai'
import { IsPalaPizza } from '@/utils/palapizza'


const columns: GridColDef[] = [
  { field: 'config_id', headerName: 'ID', minWidth: 100 },
  { field: 'productOption', headerName: 'Opcion de Producto', minWidth: 150 },
  { field: 'priceAdded', headerName: 'Precio Agregado', minWidth: 100 },

  // { field: 'size', headerName: 'Tamaño', minWidth: 150 }, lo deje comentado por si se usara luego
  // { field: 'color', headerName: 'Color', minWidth: 150 },
  {
    field: 'quantity',
    headerName: 'Cantidad',
    type: 'number',
    minWidth: 100
  }
]

const paginationModel = { page: 0, pageSize: 5 }

const extractCategoryIds = (dataObj?: any): number[] => {
  if (!dataObj) return []

  const rawList =
    dataObj.categorias ||
    dataObj.categoriaIds ||
    dataObj.categoryIds ||
    dataObj.categories ||
    dataObj.productoCategorias ||
    dataObj.ProductoCategorias

  if (Array.isArray(rawList) && rawList.length > 0) {
    const ids = rawList
      .map((item: any) => {
        if (typeof item === 'number') return item
        if (typeof item === 'string') return Number(item)

        if (typeof item === 'object' && item !== null) {
          return Number(item.categoryId ?? item.CategoryId ?? item.id ?? item.categoriaId)
        }

        return NaN
      })
      .filter((id: number) => !isNaN(id) && id > 0)

    if (ids.length > 0) {
      if (dataObj.categoryId && !ids.includes(Number(dataObj.categoryId))) {
        ids.unshift(Number(dataObj.categoryId))
      }

      return Array.from(new Set(ids))
    }
  }

  // Soporte para categoriasAsociadasIds ("1320,1550,1472") o cadenas separadas por coma
  const rawString =
    (typeof dataObj.categoriasAsociadasIds === 'string' && dataObj.categoriasAsociadasIds) ||
    (typeof rawList === 'string' && rawList) ||
    ''

  if (rawString.trim()) {
    const ids = rawString
      .split(',')
      .map((item: string) => Number(item.trim()))
      .filter((id: number) => !isNaN(id) && id > 0)

    if (ids.length > 0) {
      if (dataObj.categoryId && !ids.includes(Number(dataObj.categoryId))) {
        ids.unshift(Number(dataObj.categoryId))
      }

      return Array.from(new Set(ids))
    }
  }

  if (dataObj.categoryId && Number(dataObj.categoryId) > 0) {
    return [Number(dataObj.categoryId)]
  }

  return []
}

function ViewProducts() {
  const { setIsOpen, setCurrentStep, currentStep } = useTour()
  const [data] = useAtom(ProductsDataAtom)

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(26)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  useEffect(() => {
    GetDropDownsInfo()
  }, [])

  const [valorCategory, setvalorCategory] = useState<CategoriaTypes[]>([] as any)
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])

  useEffect(() => {
    if (data) {
      console.log('data in useeffect: ', data)

      //setDescriptionValue(data.descripcion)
      sendTextToEditor(data.descripcion)

      const initialCatIds = extractCategoryIds(data)
      
      setSelectedCategories(initialCatIds)

      setValue({
        id: data?.id || 0,
        ID: data.ID || 0,
        empresaid: valor.empresaId,
        nombre: data.nombre || '',
        productOdooName: data.productOdooName || '',
        descripcion: data.descripcion || '',
        categoryId: initialCatIds[0] || data.categoryId || 0,
        categorias: initialCatIds,
        imageUrl: data?.imageUrl || '',
        iconCategoria: data.iconCategoria || '',
        stock: data.stock || '',
        sku: data.sku || '',
        precio: data.precio || 0,
        quantity: data.quantity || 0,
        estadoId: data.estadoId || 0,
        code: data.code || '',
        itbis: data.itbis,
        unidad_medida: data.unidad_medida || '',
        isEnable: data.isEnable || false,
        puntos: data.puntos || 0,
        puntosTotal: data.puntos || 0,
        nombreCategoria: data.nombreCategoria || '',
        nombreEstados: data.nombreEstados || '',
        Nombre: data.Nombre || '',
        imagenUrl: data.imagenUrl || '',
        purchasePrice: data.purchasePrice,
        variantCategory: data.variantCategory || 0,
        productConfgFood: data.productConfgFood,
        productConfg: data.productConfg,
        productImages: data.productImages || [],
        VariantesCategorias: data.VariantesCategorias || []
      })
    }
  }, [data])

  const params = useParams()
  const { lang: locale } = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const router = useRouter()

  const DataRequest: any = UseFidelizacionHook(GetAllCategories, valor.empresaId)

  const [alert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  const [productSizes, setProductSizes] = useState<ProductSizes[]>([])
  const [productColors, setProductColors] = useState<ProductColors[]>([])

  const [size, setsize] = useState('')
  const [color, setcolor] = useState('')
  const [quantity, setquantity] = useState('')

  const handleSizeChange = (event: SelectChangeEvent) => {
    console.log('sizeevent: ', event)
    setsize(event.target.value)
  }

  const handleColorChange = (event: SelectChangeEvent) => {
    setcolor(event.target.value)
  }

  const handlequantityChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setquantity(event.target.value)
  }

  const GetDropDownsInfo = async () => {
    const sizes = await GetProductsSizes()
    const colors = await GetProductsColors()

    setProductSizes(sizes)
    setProductColors(colors)
  }

  useEffect(() => {
    if (DataRequest.data) {
      console.log('DataRequest.data:', DataRequest.data)
      setvalorCategory(DataRequest.data)
    }
  }, [DataRequest.data])

  const initialgeneralData: ProductosTypes2 = {
    id: data.id,
    ID: data.ID,
    nombre: data.nombre,
    descripcion: data.descripcion,

    categoryId: data.categoryId,
    iconCategoria: data.iconCategoria,
    stock: data.stock,
    sku: data.sku,
    precio: data.precio,
    quantity: data.quantity,
    estadoId: data.estadoId,
    code: data.code,
    empresaid: data.empresaid,
    isEnable: data.isEnable,
    imageUrl: data.imageUrl,
    puntos: data.puntos,
    puntosTotal: data.puntosTotal,
    unidad_medida: data.unidad_medida,
    productImages: data.productImages,

    itbis: data.itbis,
    nombreCategoria: data.nombreCategoria,
    nombreEstados: data.nombreEstados,
    Nombre: data.Nombre,
    imagenUrl: data.imagenUrl,
    purchasePrice: data.purchasePrice,
    variantCategory: data.variantCategory,
    productConfgFood: data.productConfgFood,
    productConfg: data.productConfg,
    productOdooName: data.productOdooName,
    VariantesCategorias: data.VariantesCategorias || []
  }

  const [value, setValue] = useState<ProductosTypes2>(initialgeneralData)
  const [descriptionValue, setDescriptionValue] = useState(EditorState.createEmpty())

  // Hooks


  const Descartar = async () => {
    router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale))
  }

  const sendTextToEditor = (text: string) => {
    const contentState = ContentState.createFromText(text)
    const newEditorState = EditorState.createWithContent(contentState)

    setDescriptionValue(newEditorState)
  }


  localStorage.setItem('currentStep', String(currentStep))

  return (
    <div>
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
            <AlertTitle>Error</AlertTitle>
            {alert.message}
          </Alert>
        </div>
      )}{' '}
      <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
        <h1>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.VerProducto}</h1>
      </div>
      <p>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Pedidosrealizados}</p>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={8} md={7} lg={7} className='step-27'>
          <Card style={{ height: '540px' }}>
            <CardHeader title='Product Information' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
              <Grid container spacing={6}>
                {
                  IsPalaPizza(valor.empresaId) && (
                    <Grid item xs={12} style={{ paddingBottom: 0 }}>
                      <InputLabel htmlFor='invoice-note' className='inline-flex mbe-0 text-xl font-bold text-textPrimary'>
                        Producto en Odoo: {value?.productOdooName || value?.nombre}
                      </InputLabel>
                    </Grid>
                  )
                }

                <Grid item xs={12}>
                  <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Nombre}
                  </InputLabel>
                  <CustomTextField
                    required
                    fullWidth
                    multiline
                    className='border rounded'
                    placeholder='Product Title'
                    value={value?.nombre}
                    disabled
                    onChange={e => setValue({ ...value, nombre: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12} sm={8} md={8} lg={12}>
                  <div className='flex items-center justify-between'>
                    <div className='flex flex-col gap-2'>
                      <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                        {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Descripcion}
                      </InputLabel>
                      <AppReactDraftWysiwyg
                        editorState={descriptionValue}
                        onEditorStateChange={data => setDescriptionValue(data)}
                        readOnly={true}
                      />
                    </div>
                  </div>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4} md={5} lg={5} className='step-28'>
          <Card>
            <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Precios}></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      required
                      className='is-[260px]'
                      placeholder='Price'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.PrecioBase}
                      value={value?.precio}
                      disabled
                      onChange={e =>
                        setValue({ ...value, precio: isNaN(Number(e.target.value)) ? 0 : Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      required
                      className='is-[260px]'
                      placeholder='Cantidad'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.QTY}
                      value={value?.quantity}
                      disabled
                      onChange={e =>
                        setValue({ ...value, quantity: isNaN(Number(e.target.value)) ? 0 : Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-10 flex-wrap'>
                  <div className='flex items-center justify-between'>
                    <CustomTextField
                      required
                      select
                      className='is-[260px]'
                      fullWidth
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Categoria}
                      value={selectedCategories}
                      disabled
                      SelectProps={{
                        multiple: true,
                        renderValue: (selected: any) => {
                          const sel = (selected as number[]) || []

                          if (sel.length === 0) return 'Ninguna categoría'
                          if (valorCategory.length > 0 && sel.length === valorCategory.length) return 'Todas las categorías'

                          return sel
                            .map(id => valorCategory.find(c => Number(c.id) === id)?.nombre)
                            .filter(Boolean)
                            .join(', ')
                        }
                      }}
                    >
                      {valorCategory.map(x => (
                        <MenuItem key={x.id} value={Number(x.id)}>
                          <Checkbox checked={selectedCategories.includes(Number(x.id))} disabled />
                          <ListItemText primary={x.nombre} />
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      required
                      className='is-[260px]'
                      placeholder='0123-4567'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Code}
                      value={value?.code}
                      disabled
                      onChange={e => setValue({ ...value, code: e.target.value })}
                    />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      required
                      className='is-[260px]'
                      placeholder={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.PurchasePrice}
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.PurchasePrice}
                      value={value?.purchasePrice}
                      disabled
                      onChange={e =>
                        setValue({
                          ...value,
                          purchasePrice: isNaN(Number(e.target.value)) ? 0 : Number(e.target.value)
                        })
                      }
                    />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      select
                      disabled
                      className='is-[260px]'
                      label='ITBIS'
                      value={
                        value?.itbis === null || value?.itbis === undefined
                          ? ''
                          : Number(value.itbis) === 1 || Number(value.itbis) === 0.5
                          ? '1'
                          : Number(value.itbis) === 0
                          ? '0'
                          : String(value.itbis)
                      }
                    >
                      <MenuItem value='18'>18%</MenuItem>
                      <MenuItem value='16'>16%</MenuItem>
                      <MenuItem value='0'>0%</MenuItem>
                      <MenuItem value='1'>0%(Exento)</MenuItem>
                    </CustomTextField>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={8} md={7} lg={7} className='step-29'>
          <Card style={{ height: '100%', marginBottom: '16px', display: 'flex', flexDirection: 'column' }}>
            <CardHeader
              title='Imagen de Producto'
              titleTypographyProps={{ fontSize: 16 }}
            />
            <CardContent
              className='mx-6 mb-6 py-6'
              sx={{
                border: '2px dashed #ccc',
                borderRadius: '8px',
                textAlign: 'center',
                cursor: 'pointer',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onDragOver={(e) => e.preventDefault()}
            >
              <input id="hidden-input" type="file" accept="image/*" hidden multiple />
              {value.productImages?.length === 0 ? (
                <>
                </>
              ) : (
                <Box sx={{ width: '100%' }}>
                  <Grid container spacing={2}>
                    {value.productImages?.map((src, idx) => (
                      <Grid item xs={6} sm={4} md={3} key={idx}>
                        <Box sx={{ position: 'relative' }}>
                          <img src={src.imageUrl} alt={`img-${idx}`} style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4} md={5} lg={5}>
          <Card style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
            <CardHeader
              title={Number(value.variantCategory) === 4 ? 'Variantes de producto' : TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.variants}
              subheader={Number(value.variantCategory) === 4 ? 'Administra las opciones que los clientes pueden seleccionar al comprar este producto.' : ''}
              subheaderTypographyProps={{ sx: { mt: 1, color: 'text.secondary', fontSize: '0.85rem' } }}
            />
            <CardContent style={{ overflowY: 'auto', flex: 1, padding: '16px' }}>
              {Number(value.variantCategory) === 4 ? (
                <Box>
                  {!value.VariantesCategorias || value.VariantesCategorias.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No hay variantes personalizadas configuradas para este producto.
                    </Typography>
                  ) : (
                    <>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Typography variant='body1' sx={{ fontWeight: 600 }}>
                          Variantes creadas <Chip size='small' label={value.VariantesCategorias.length} color='primary' sx={{ ml: 1.5, height: 20, fontSize: '0.75rem' }} />
                        </Typography>
                      </Box>

                      <Box sx={{ overflowY: 'auto', maxHeight: '500px' }}>
                        {value.VariantesCategorias.map((cat, catIdx) => (
                          <Paper key={catIdx} variant='outlined' sx={{ p: 4, mb: 3, borderColor: 'divider', borderRadius: '8px' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
                                <Typography variant='subtitle1' sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1rem' }}>
                                  {cat.name}
                                </Typography>
                                <Chip
                                  size='small'
                                  label={cat.selectionType === 'single' || cat.selectionType === 'SINGLE' ? 'Selección única' : 'Selección múltiple'}
                                  sx={{ bgcolor: '#e8f0fe', color: '#1a73e8', fontWeight: 500, fontSize: '0.75rem', height: 24 }}
                                />
                                <Chip
                                  size='small'
                                  label={cat.isRequired ? 'Requerida' : 'Opcional'}
                                  sx={{ bgcolor: cat.isRequired ? '#fff4e5' : '#f5f5f5', color: cat.isRequired ? '#b78103' : '#666666', fontWeight: 500, fontSize: '0.75rem', height: 24 }}
                                />
                                <Chip
                                  size='small'
                                  label={cat.isActive ? 'Activa' : 'Inactiva'}
                                  sx={{ bgcolor: cat.isActive ? '#e6f4ea' : '#f5f5f5', color: cat.isActive ? '#137333' : '#666666', fontWeight: 500, fontSize: '0.75rem', height: 24 }}
                                />
                              </Box>
                            </Box>
                            
                            <Typography variant='caption' sx={{ display: 'block', mb: 2, color: 'text.secondary', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '0.5px' }}>
                              OPCIONES
                            </Typography>
                            
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                              {cat.opciones?.map((opt: any, optIdx: number) => (
                                <Chip
                                  key={optIdx}
                                  size='small'
                                  label={
                                    <Typography variant='body2' sx={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center' }}>
                                      {opt.name}
                                      {Number(opt.additionalPrice) > 0 && (
                                        <Box component='span' sx={{ color: 'text.secondary', ml: 1, fontWeight: 500 }}>
                                          · +RD${Number(opt.additionalPrice).toFixed(0)}
                                        </Box>
                                      )}
                                      {opt.quantity !== undefined && opt.quantity !== null && (
                                        <Box component='span' sx={{ color: 'text.secondary', ml: 1, fontWeight: 500 }}>
                                          · Cant: {opt.quantity}
                                        </Box>
                                      )}
                                    </Typography>
                                  }
                                  sx={{
                                    bgcolor: 'background.paper',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: '16px',
                                    px: 1,
                                    height: 28,
                                    opacity: opt.isActive ? 1 : 0.5
                                  }}
                                />
                              ))}
                            </Box>
                            
                            <Divider sx={{ my: 2, borderStyle: 'dashed' }} />
                            
                            <Typography variant='body2' color='text.secondary' sx={{ fontSize: '0.8rem' }}>
                              {cat.opciones?.length || 0} opciones
                            </Typography>
                          </Paper>
                        ))}
                      </Box>
                    </>
                  )}
                </Box>
              ) : (
                <>
                  <Grid container spacing={1}>
                    <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                        <InputLabel id='demo-select-small-label'>Tamaño</InputLabel>
                        <Select
                          labelId='demo-select-small-label'
                          id='demo-select-small'
                          value={size}
                          label='Tamaño'
                          onChange={handleSizeChange}
                          disabled
                        >
                          <MenuItem value=''>
                            <em>None</em>
                          </MenuItem>
                          {productSizes.map(ps => (
                            <MenuItem key={ps.size_id} value={ps.size}>
                              {ps.size}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                        <InputLabel id='demo-select-small-label'>Color</InputLabel>
                        <Select
                          labelId='demo-select-small-label'
                          id='demo-select-small'
                          value={color}
                          label='Color'
                          onChange={handleColorChange}
                          disabled
                        >
                          <MenuItem value=''>
                            <em>None</em>
                          </MenuItem>
                          {productColors.map(pc => (
                            <MenuItem key={pc.color_id} value={pc.color}>
                              {pc.color}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                        <TextField
                          label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.QTY}
                          id='outlined-size-small'
                          value={quantity}
                          onChange={handlequantityChange}
                          size='small'
                          style={{ width: '100px' }}
                          disabled
                        />
                      </FormControl>
                    </Grid>
                  </Grid>
                  <br></br>
                  <Paper sx={{ height: 400, width: '100%' }}>
                    <DataGrid
                      rows={value?.productConfgFood || []}
                      columns={columns}
                      getRowId={row => row.config_id}
                      initialState={{ pagination: { paginationModel } }}
                      pageSizeOptions={[5, 10]}
                      sx={{ border: 0 }}
                    />
                  </Paper>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Button
              style={{ marginBottom: '16px' }}
              color='secondary'
              variant='tonal'
              className='capitalize'
              onClick={() => Descartar()}
            >
              {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Descartar}
            </Button>
          </div>
        </Grid>
      </Grid>
    </div>
  )
}

export default ViewProducts
