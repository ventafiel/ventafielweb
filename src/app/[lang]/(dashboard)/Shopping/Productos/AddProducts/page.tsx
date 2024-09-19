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
  MenuItem,
  Switch
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'

// import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'

// Third-party Imports

// React Imports

// MUI Imports

import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'

// Third-party Imports
import { useDropzone } from 'react-dropzone'
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'

// import type { status } from '@/types/apps/Shopping/ProductosTypes'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { InsertProducts } from '@/libs/ShoppingApi/ProductosRequest'

// import { GetStatusOrder } from '@/libs/ShoppingApi/ProductosRequest'
import { useParams, useRouter } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import type { Locale } from '@/configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import { useTour } from '@reactour/tour'
import { convertToRaw, EditorState } from 'draft-js'

type FileProp = {
  name: string
  type: string
  size: number
  data?: ProductosTypes2
}

// const InsertProducts = async (params: any) => {
//   console.log(params)
//   params.empresaid = 8

//   const response = await InsertProducts(params)

//   console.log(response)
// }

function AddProductos() {
  const { setIsOpen, setCurrentStep, currentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(26)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const params = useParams()
  const { lang: locale } = useParams()
  const [files, setFiles] = useState<File[]>([])
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const router = useRouter()

  const DataRequest: any = UseFidelizacionHook(GetAllCategories, valor.empresaId)

  // const StatusRequest: any = UseFidelizacionHook(GetStatusOrder)

  const [valorCategory, setvalorCategory] = useState<CategoriaTypes[]>([] as any)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  // const [valorStatus, setValorStatus] = useState<status[]>([] as any)

  useEffect(() => {
    if (DataRequest.data) {
      console.log('DataRequest.data:', DataRequest.data)
      setvalorCategory(DataRequest.data)
    }
  }, [DataRequest.data])

  // useEffect(() => {
  //   if (StatusRequest.data) {
  //     console.log('StatusRequest.data: 333', StatusRequest.data)
  //     setValorStatus(StatusRequest.data)
  //   }
  // }, [StatusRequest.data])

  const [data] = useState({
    id: 0,
    ID: 0,
    nombre: '',
    descripcion: '',

    categoryId: 0,
    iconCategoria: '',
    stock: '',
    sku: '',
    precio: 0,
    quantity: 0,
    estadoId: 0,
    code: '',
    empresaid: 0,
    isEnable: false,
    imageUrl: '',
    puntos: 0,
    puntosTotal: 0,

    itbis: 0,
    nombreCategoria: '',
    nombreEstados: '',
    Nombre: '',
    unidad_medida: '',
    categorias: [{ id: 1, nombre: 'Utils' }],
    status: [{ ID: 0, nombre: 'Published' }],
    imagenUrl: ''
  })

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
    imagenUrl: data.imagenUrl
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

  const GuardarProducto = async (params: ProductosTypes2) => {
    if (!value?.categoryId || value.categoryId === 0) {
      setAlert({ severity: 'error', message: 'Por favor seleccione una categoria' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    const descripcionBlock = convertToRaw(descriptionValue.getCurrentContent())

    descripcionBlock.blocks.map(item => {
      params.descripcion += `${item.text} \n`
    })

    params.empresaid = valor.empresaId
    params.nombre = value.nombre

    //params.descripcion = value.descripcion

    params.categoryId = value.categoryId
    params.stock = value.stock
    params.sku = value.sku
    params.precio = value.precio
    params.quantity = value.quantity
    params.estadoId = value.estadoId
    params.code = value.code
    params.itbis = value.itbis
    params.imagenUrl = await UploadFile()

    await InsertProducts(params)

    router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale))

    // console.log(response)
  }

  const Descartar = async () => {
    router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale))
  }

  const UploadFile = async () => {
    if (files.length > 0 && files.length == 1) {
      const file = files[0]

      const formulario = new FormData()

      formulario.append('file', file)

      const resp = await fetch('/api/Empresa', {
        body: formulario,
        method: 'POST'
      })

      const res = await resp.json()

      const { url } = res

      return url
    }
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
        <h1>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.AñadirNuevoProducto}</h1>
      </div>
      <p>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Pedidosrealizados}</p>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={9} className='step-27'>
          <Card>
            <CardHeader title='Product Information' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
              <Grid container spacing={6}>
                <Grid item xs={12}>
                  <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Nombre}
                  </InputLabel>
                  <CustomTextField
                    fullWidth
                    multiline
                    className='border rounded'
                    placeholder='Product Title'
                    value={value?.nombre}
                    onChange={e => setValue({ ...value, nombre: e.target.value })}
                  />
                </Grid>
                {/* <Grid item xs={12} sm={8} md={8} lg={6}>
                  <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                    <div className='flex flex-col gap-4'>
                      <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                        {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.SKU}
                      </InputLabel>
                      <CustomTextField
                        className='is-[480px]'
                        placeholder='SKU'
                        value={value?.sku}
                        onChange={e => setValue({ ...value, sku: e.target.value })}
                      />
                    </div>
                  </div>
                </Grid>
                <Grid item xs={12} sm={8} md={8} lg={6}>
                  <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                    <div className='flex flex-col gap-4'>
                      <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                        {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Code}
                      </InputLabel>
                      <CustomTextField
                        className='is-[480px]'
                        placeholder='0123-4567'
                        value={value?.code}
                        onChange={e => setValue({ ...value, code: e.target.value })}
                      />
                    </div>
                  </div>
                </Grid> */}
                <Grid item xs={12} sm={8} md={8} lg={12}>
                  <div className='flex items-center justify-between'>
                    <div className='flex flex-col gap-2'>
                      <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                        {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Descripcion}
                      </InputLabel>
                      <AppReactDraftWysiwyg
                        editorState={descriptionValue}
                        onEditorStateChange={data => setDescriptionValue(data)}
                      />
                    </div>
                  </div>
                </Grid>
                {/* <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField></CustomTextField>
            </Grid>
            <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField></CustomTextField>
            </Grid> */}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4} md={2} lg={3} className='step-28'>
          <Card>
            <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Precios}></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      className='is-[260px]'
                      placeholder='Price'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.PrecioBase}
                      value={value?.precio}
                      onChange={e => setValue({ ...value, precio: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      className='is-[260px]'
                      placeholder='Cantidad'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.QTY}
                      value={value?.quantity}
                      onChange={e => setValue({ ...value, quantity: Number(e.target.value) })}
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
                      className='is-[260px]'
                      placeholder='0123-4567'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Code}
                      value={value?.code}
                      onChange={e => setValue({ ...value, code: e.target.value })}
                    />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      className='is-[260px]'
                      placeholder='0123-4567'
                      label='ITBIS'
                      value={value?.itbis}
                      onChange={e => setValue({ ...value, itbis: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </Grid>
              {/* <div
                className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'
                style={{ marginBottom: '16px' }}
              >
                <div className='flex flex-col gap-4'>
                  <FormControlLabel control={<Checkbox color='primary' />} label='Charge tax on this product' />
                </div>
              </div> */}
              {/* <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'></div>
              </div> */}
              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex items-center justify-between'>
                  <FormControlLabel
                    label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Enstock}
                    control={
                      <Switch
                        checked={value?.isEnable}
                        onChange={e => setValue({ ...value, isEnable: e.target.checked })}
                        id='invoice-edit-client-notes'
                      />
                    }
                  />
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={9} className='step-29'>
          <Card className='' style={{ height: '100%', marginBottom: '16px' }}>
            <CardHeader
              title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.ImagenProducto}
            ></CardHeader>
            <CardContent>
              <div {...getRootProps({ className: 'dropzone' })} style={{ display: 'flex', justifyContent: 'center' }}>
                <input {...getInputProps()} />
                <div className='flex items-center flex-col'>
                  {value.imagenUrl ? (
                    <img src={String(value.imagenUrl)} alt='Uploaded' />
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
              <Button
                style={{ marginBottom: '16px' }}
                variant='tonal'
                className='capitalize'
                onClick={() => GuardarProducto(data)}
              >
                {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.GuardarProducto}
              </Button>
            </div>
          </Grid>
        </Grid>
        {/* <Grid item xs={12} sm={4} md={2} lg={3} className='step-30'>
          <Card>
            <CardHeader title='Organize'></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Proveedor}
                    </InputLabel>
                    <CustomTextField
                      className='is-[270px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                    ></CustomTextField>
                  </div>
                </div>
              </Grid>
              {/* <Grid item xs={12}>
                <div className='flex items-center justify-between'>
                  <InputLabel htmlFor='invoice-edit-client-notes' className='cursor-pointer'>
                    On Stock
                  </InputLabel>
                  <Switch id='invoice-edit-client-notes' />
                </div>
              </Grid>
              <Grid item xs={12}>
                <br />
                <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Categoria}
                </InputLabel>
              </Grid>
              <Grid item xs={12}>
                <div className='flex justify-between flex-col gap-10 flex-wrap'>
                  <div className='flex items-center justify-between'>
                    <CustomTextField
                      select
                      fullWidth
                      value={value?.categoryId ?? 0}
                      onChange={e => setValue({ ...value, categoryId: Number(e.target.value) })}
                    >
                      {valorCategory.map(x => (
                        <MenuItem key={x.id} value={x.id}>
                          {x.nombre}
                        </MenuItem>
                      ))}
                    </CustomTextField>

                    <Button startIcon={<i className='tabler-plus' />} variant='tonal' className='is-[10px]'></Button>
                  </div>
                </div>
              </Grid>
              <br />

              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Recopilación}
                    </InputLabel>
                    <CustomTextField
                      className='is-[270px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                    ></CustomTextField>
                  </div>
                </div>
              </Grid>
              <br />

              <Grid item xs={12}>
                <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Status}
                </InputLabel>
                <div className='flex justify-between flex-col gap-4 flex-wrap'>
                  <div className='flex items-center justify-between'>
                    <CustomTextField
                      select
                      fullWidth
                      value={value?.estadoId ?? 0}
                      onChange={e => setValue({ ...value, estadoId: Number(e.target.value) })}
                      inputProps={{ placeholder: 'Status 3' }}
                      onClick={e => e.stopPropagation()}
                    >
                      {valorStatus.map(x => (
                        <MenuItem key={x.ID} value={x.ID}>
                          {x.Nombre}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </div>
                </div>
              </Grid>
              <br />

              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField className='is-[270px]' placeholder='Enter Tags'></CustomTextField>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid> */}
        {/* <Grid item xs={12} sm={6} md={4} lg={9}>
          <Card>
            <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Variantes}></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={6} md={4} lg={9}>
                <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                  <CustomTextField
                    className='is-[200px]'
                    placeholder={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.SKU}
                    SelectProps={{ displayEmpty: true }}
                    select
                  ></CustomTextField>
                  <CustomTextField className='is-[400px]' placeholder='SKU' />
                </div>{' '}
              </Grid>
              <br />
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                className='is-full sm:is-auto'
                href='Productos/AddProducts'
              >
                {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.AddAnotherOption}
              </Button>
            </CardContent>
          </Card>
        </Grid> */}
      </Grid>
    </div>
  )
}

export default AddProductos
