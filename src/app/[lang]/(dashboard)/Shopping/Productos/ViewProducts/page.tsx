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
  Typography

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

  useEffect(() => {
    if (data) {
      console.log('data in useeffect: ', data)

      //setDescriptionValue(data.descripcion)
      sendTextToEditor(data.descripcion)

      setValue({
        id: data?.id || 0,
        ID: data.ID || 0,
        empresaid: valor.empresaId,
        nombre: data.nombre || '',
        productOdooName: data.productOdooName || '',
        descripcion: data.descripcion || '',
        categoryId: data.categoryId || 0,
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

  const [valorCategory, setvalorCategory] = useState<CategoriaTypes[]>([] as any)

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
                      value={value?.categoryId ?? 0}
                      disabled
                      onChange={e => setValue({ ...value, categoryId: Number(e.target.value) })}
                    >
                      <MenuItem value='0'>Seleccione una Categoria</MenuItem>
                      {valorCategory.map(x => (
                        <MenuItem key={x.id} value={x.id}>
                          {x.nombre}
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
                      required
                      className='is-[260px]'
                      placeholder='0123-4567'
                      label='ITBIS'
                      value={value?.itbis}
                      disabled
                      onChange={e =>
                        setValue({ ...value, itbis: isNaN(Number(e.target.value)) ? 0 : Number(e.target.value) })
                      }
                    />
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
            <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.variants}></CardHeader>
            <CardContent style={{ overflowY: 'auto', flex: 1 }}>
              {Number(value.variantCategory) === 4 ? (
                <Box>
                  {value.VariantesCategorias && value.VariantesCategorias.length > 0 ? (
                    value.VariantesCategorias.map((cat, catIdx) => (
                      <Paper key={catIdx} sx={{ p: 4, mb: 3, border: '1px solid rgba(50, 71, 92, 0.12)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Box>
                            <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
                              {cat.name}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                              <Chip size='small' label={cat.selectionType === 'single' || cat.selectionType === 'SINGLE' ? 'Simple' : 'Múltiple'} color='primary' variant='outlined' />
                              {cat.isRequired && <Chip size='small' label='Requerido' color='warning' variant='outlined' />}
                              <Chip size='small' label={cat.isActive ? 'Activo' : 'Inactivo'} color={cat.isActive ? 'success' : 'default'} variant='outlined' />
                            </Box>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, pl: 2, borderLeft: '2px solid rgba(50, 71, 92, 0.12)' }}>
                          {cat.opciones?.map((opt: any, optIdx: number) => (
                            <Chip
                              key={optIdx}
                              size='small'
                              label={`${opt.name} ${Number(opt.additionalPrice) > 0 ? `(+$${Number(opt.additionalPrice).toFixed(2)})` : ''}`}
                              color={opt.isActive ? 'default' : 'secondary'}
                              sx={{ opacity: opt.isActive ? 1 : 0.6 }}
                            />
                          ))}
                        </Box>
                      </Paper>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No hay variantes personalizadas configuradas para este producto.
                    </Typography>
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
                          value={size /*value?.productConfg.size*/}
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
                          value={color /*value?.productConfg.color*/}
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
                        {/* <InputLabel id='demo-select-small-label'>Cantidad</InputLabel> */}
                        <TextField
                          label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.QTY}
                          id='outlined-size-small'
                          value={quantity /*value?.productConfg.quantity*/}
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
                      rows={value?.productConfgFood}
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
