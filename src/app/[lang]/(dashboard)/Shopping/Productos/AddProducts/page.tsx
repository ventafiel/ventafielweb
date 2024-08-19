'use client'
import { useEffect, useState } from 'react'

// import InfoProductsCard from '@/components/E-Commerce/InfoProductsCard'
import { Button, Card, CardContent, CardHeader, Grid, InputLabel, MenuItem, Switch } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'

// Third-party Imports

// React Imports

// MUI Imports
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'

// Third-party Imports
import { useDropzone } from 'react-dropzone'
import type { ProductosTypes } from '@/types/apps/Shopping/ProductosTypes'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import ProductosRequest from '@/hooks/UseFidelizacionRequestApi'
import { InsertProducts } from '@/libs/ShoppingApi/ProductosRequest'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

type FileProp = {
  name: string
  type: string
  size: number
  data?: ProductosTypes
}

// const InsertProducts = async (params: any) => {
//   console.log(params)
//   params.empresaid = 8

//   const response = await InsertProducts(params)

//   console.log(response)
// }

function AddProductos() {
  const params = useParams()
  const [files, setFiles] = useState<File[]>([])
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const dataproducts = ProductosRequest(InsertProducts, valor.empresaId)

  const [data, setData] = useState({
    producto: '',
    productoSub: '',
    avatar: '',
    categoria: '',
    iconCategoria: '',
    stock: '',
    sku: '',
    precio: 0,
    qty: 0,
    status: '',
    code: '',
    empresaid: 0,
    isEnable: false
  })

  useEffect(() => {
    if (dataproducts.data && typeof dataproducts.data === 'object') {
      setData(prevState => ({ ...prevState, ...dataproducts.data }))
    }
  }, [dataproducts.data])

  const initialgeneralData: ProductosTypes = {
    producto: data.producto,
    productoSub: data.productoSub,
    avatar: data.avatar,
    categoria: data.categoria,
    iconCategoria: data.iconCategoria,
    stock: data.stock,
    sku: data.sku,
    precio: data.precio,
    qty: data.qty,
    status: data.status,
    code: data.code,
    empresaid: data.empresaid,
    isEnable: data.isEnable
  }

  const [value, setValue] = useState<ProductosTypes>(initialgeneralData)

  // Hooks
  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
      setValue({ ...value, avatar: files[0].name })
    }
  })

  const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
    } else {
      return <i className='tabler-file-description' />
    }
  }

  const handleRemoveFile = (file: FileProp) => {
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)

    setFiles([...filtered])
  }

  const GuardarProducto = async (params: ProductosTypes) => {
    console.log(params)

    params.empresaid = valor.empresaId
    params.producto = value.producto
    params.productoSub = value.productoSub
    params.avatar = value.avatar
    params.categoria = value.categoria
    params.iconCategoria = value.iconCategoria
    params.stock = value.stock
    params.sku = value.sku
    params.precio = value.precio
    params.qty = value.qty
    params.status = value.status
    params.code = value.code

    await InsertProducts(params)

    // console.log(response)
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

  return (
    <div>
      {' '}
      <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
        <h1>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.AñadirNuevoProducto}</h1>

        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          <Button color='secondary' variant='tonal' className='capitalize'>
            {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Descartar}
          </Button>
          <Button variant='tonal' className='capitalize' onClick={() => GuardarProducto(data)}>
            {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.GuardarProducto}
          </Button>
        </div>
      </div>
      <p>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Pedidosrealizados}</p>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={9}>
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
                    value={value?.producto}
                    onChange={e => setValue({ ...value, producto: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={8} md={8} lg={6}>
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
                </Grid>
                <Grid item xs={12} sm={8} md={8} lg={12}>
                  <div className='flex items-center justify-between'>
                    <div className='flex flex-col gap-4'>
                      <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                        {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Descripcion}
                      </InputLabel>
                      <AppReactDraftWysiwyg />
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
        <Grid item xs={12} sm={4} md={2} lg={3}>
          <Card>
            <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Precios}></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.PrecioBase}
                    </InputLabel>
                    <CustomTextField
                      className='is-[260px]'
                      placeholder='Price'
                      value={value?.precio}
                      onChange={e => setValue({ ...value, precio: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.PrecioDescuento}
                    </InputLabel>
                    <CustomTextField className='is-[260px]' placeholder='Discaunted Price' />
                  </div>
                </div>
              </Grid>
              <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                <div className='flex flex-col gap-4'>
                  <FormControlLabel control={<Checkbox color='primary' />} label='Charge tax on this product' />
                </div>
              </div>
              <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'></div>
              </div>
              <Grid item xs={12}>
                <div className='flex items-center justify-between'>
                  <InputLabel htmlFor='invoice-edit-client-notes' className='cursor-pointer'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Enstock}
                  </InputLabel>
                  <Switch
                    checked={value?.isEnable}
                    onChange={e => setValue({ ...value, isEnable: e.target.checked })}
                    id='invoice-edit-client-notes'
                  />
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={9}>
          <Card className='' style={{ height: '100%' }}>
            <CardHeader
              title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.ImagenProducto}
            ></CardHeader>
            <CardContent>
              <br />
              <br />
              <br />
              <br />

              <div {...getRootProps({ className: 'dropzone' })}>
                <input {...getInputProps()} />
                <div className='flex items-center flex-col'>
                  <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                    <i className='tabler-upload' />
                  </Avatar>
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
              {files.length ? (
                <>
                  <List>{fileList}</List>
                </>
              ) : null}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4} md={2} lg={3}>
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
              </Grid> */}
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
                      className='is-[200px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                      value={value?.categoria}
                      onChange={e => setValue({ ...value, categoria: e.target.value })}
                    >
                      <MenuItem value='22'>House</MenuItem>
                      <MenuItem value='23'>Electronic</MenuItem>
                      <MenuItem value='21'>Office</MenuItem>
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

              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Status}
                    </InputLabel>
                    <CustomTextField
                      className='is-[270px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                      value={value?.status}
                      onChange={e => setValue({ ...value, status: e.target.value })}
                    >
                      <MenuItem value='2'>Published</MenuItem>
                      <MenuItem value='3'>Scheduled</MenuItem>
                      <MenuItem value='4'>Inactive</MenuItem>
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
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={9}>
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
        </Grid>
      </Grid>
    </div>
  )
}

export default AddProductos
