'use client'
import { useEffect, useState } from 'react'

// import InfoProductsCard from '@/components/E-Commerce/InfoProductsCard'
import {
  Alert,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  InputLabel,
  MenuItem

  //Switch
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'

import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'

// Third-party Imports

// React Imports

// MUI Imports

import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'

// Third-party Imports
import { useDropzone } from 'react-dropzone'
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

type FileProp = {
  name: string
  type: string
  size: number
  data?: ProductosTypes2
}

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
        productConfg: data.productConfg
      })
    }
  }, [data])

  const params = useParams()
  const { lang: locale } = useParams()
  const [files, setFiles] = useState<File[]>([])
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const router = useRouter()

  const DataRequest: any = UseFidelizacionHook(GetAllCategories, valor.empresaId)

  const [valorCategory, setvalorCategory] = useState<CategoriaTypes[]>([] as any)

  const [alert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  const [productSizes, setProductSizes] = useState<ProductSizes[]>([])
  const [productColors, setProductColors] = useState<ProductColors[]>([])

  const [size, setsize] = React.useState('')
  const [color, setcolor] = React.useState('')
  const [quantity, setquantity] = React.useState('')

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

    itbis: data.itbis,
    nombreCategoria: data.nombreCategoria,
    nombreEstados: data.nombreEstados,
    Nombre: data.Nombre,
    imagenUrl: data.imagenUrl,
    purchasePrice: data.purchasePrice,
    variantCategory: data.variantCategory,
    productConfgFood: data.productConfgFood,
    productConfg: data.productConfg
  }

  const [value, setValue] = useState<ProductosTypes2>(initialgeneralData)
  const [descriptionValue, setDescriptionValue] = useState(EditorState.createEmpty())

  // Hooks
  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
      setValue({ ...value, imagenUrl: files[0].name })
    }
  })

  const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return <img width={320} height={270} alt={file.name} src={URL.createObjectURL(file as any)} />
    } else {
      return <i className='tabler-file-description' />
    }
  }

  const handleRemoveFile = (file: FileProp) => {
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)

    setFiles([...filtered])
  }

  const Descartar = async () => {
    router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale))
  }

  const sendTextToEditor = (text: string) => {
    const contentState = ContentState.createFromText(text)
    const newEditorState = EditorState.createWithContent(contentState)

    setDescriptionValue(newEditorState)
  }

  const fileList = files.map((file: FileProp) => (
    <ListItem key={file.name}>
      <div className='file-details'>
        <div className='file-preview'>{renderFilePreview(file)}</div>
        <div>
          <Typography className='file-name'>{file.name}</Typography>
          <Typography className='file-size' variant='body2'>
            {Math.round(file.size / 100) / 10 > 1000
              ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
              : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`}
          </Typography>
        </div>
      </div>
      <IconButton onClick={() => handleRemoveFile(file)}>
        <i className='tabler-x text-xl' />
      </IconButton>
    </ListItem>
  ))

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
          <Card className='' style={{ height: '100%', marginBottom: '16px' }}>
            <CardHeader
              title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.ImagenProducto}
            ></CardHeader>
            <CardContent>
              <div {...getRootProps({ className: 'dropzone' })} style={{ display: 'flex', justifyContent: 'center' }}>
                <input {...getInputProps()} disabled />
                <div className='flex items-center flex-col'>
                  {value.imagenUrl ? (
                    <img src={String(value.imagenUrl)} alt='Uploaded' height={400} width={500} />
                  ) : files.length ? (
                    fileList
                  ) : (
                    <div className='flex items-center flex-col'>
                      <br />
                      <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                        <i className='tabler-camera-plus' />
                      </Avatar>
                    </div>
                  )}
                  <Typography variant='h4' className='mbe-2.5'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.DropFiles}
                  </Typography>
                  <Typography>
                    {' '}
                    <a href='/' onClick={e => e.preventDefault()} className='text-textPrimary no-underline'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.DropSub}
                    </a>{' '}
                  </Typography>
                </div>
              </div>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4} md={5} lg={5}>
          <Card style={{ height: '600px' }}>
            <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.variants}></CardHeader>
            <CardContent>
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
