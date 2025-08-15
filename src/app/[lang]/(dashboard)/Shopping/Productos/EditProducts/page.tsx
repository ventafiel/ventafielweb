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
import type {
  ProductosTypes2, ProductSizes, ProductColors, productConfg,
  productConfgFood
} from '@/types/apps/Shopping/ProductosTypes'

// import type { status } from '@/types/apps/Shopping/ProductosTypes'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { GetProductsSizes, GetProductsColors, UpdateProductos, DeleteVariants, InsertVariants } from '@/libs/ShoppingApi/ProductosRequest'

// import { GetStatusOrder } from '@/libs/ShoppingApi/ProductosRequest'
import { useParams, useRouter } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import type { Locale } from '@/configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import { useTour } from '@reactour/tour'
import { convertToRaw, EditorState, ContentState } from 'draft-js'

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
import DeleteIcon from '@mui/icons-material/Delete';

//import EditIcon from '@mui/icons-material/Edit';

type FileProp = {
  name: string
  type: string
  size: number
  data?: ProductosTypes2
}


const paginationModel = { page: 0, pageSize: 5 }

function EditProductos() {
  // const searchParams = useSearchParams()

  // const data = searchParams.get('data')

  //console.log('uriparams: ', data)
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
        productConfg: data.productConfg,
        productConfgFood: data.productConfgFood
      })

      const productConfigFood: (number | undefined)[] = data.productConfgFood?.map(pcf => pcf.config_id) || [];

      const validNumbers = productConfigFood.filter((num): num is number => num !== undefined)

      const maxNumber = Math.max(...validNumbers)

      setVariantCounter(maxNumber + 1)

    }
  }, [data])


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

  const [productSizes, setProductSizes] = useState<ProductSizes[]>([])
  const [productColors, setProductColors] = useState<ProductColors[]>([])

  const [size, setsize] = React.useState('')
  const [color, setcolor] = React.useState('')
  const [quantity, setquantity] = React.useState('')
  const [ProdOpt, setProdOpt] = React.useState('')
  const [AddedPrice, setAddedPrice] = React.useState('')

  const [variantCounter, setVariantCounter] = useState(0)
  const [, setVariantList] = useState<productConfg[]>([])
  const [, setFoodVariantList] = useState<productConfgFood[]>([])

  //const [/*variantIdsToDelete,*/ setvariantIdsToDelete] = useState<number[]>([])

  const handlesetVariantCategoryChange = (event: SelectChangeEvent) => {
    setValue({ ...value, variantCategory: Number(event.target.value) })
  }

  const handleSizeChange = (event: SelectChangeEvent) => {

    setsize(event.target.value)
  }

  const handleColorChange = (event: SelectChangeEvent) => {
    setcolor(event.target.value)
  }

  const handlequantityChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setquantity(event.target.value)
  }

  const handleprodOptChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProdOpt(event.target.value)
  }

  const handleAddedPriceChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setAddedPrice(event.target.value)
  }

  const GetDropDownsInfo = async () => {
    const sizes = await GetProductsSizes()
    const colors = await GetProductsColors()

    setProductSizes(sizes)
    setProductColors(colors)
  }

  useEffect(() => {
    if (DataRequest.data) {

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
    productConfg: data.productConfg,
    productConfgFood: data.productConfgFood
  }

  const [value, setValue] = useState<ProductosTypes2>(initialgeneralData)
  const [descriptionValue, setDescriptionValue] = useState(EditorState.createEmpty())

  // Hooks
  // const { getRootProps, getInputProps } = useDropzone({
  //   onDrop: (acceptedFiles: File[]) => {
  //     setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
  //     setValue({ ...value, imagenUrl: files[0].name })
  //   }
  // })


  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))

      // SetUpFile('none')
    },
    onDropRejected: (rejectedFiles) => {
      rejectedFiles.forEach((file) => {
        file.errors.forEach((error) => {
          if (error.code === 'file-too-large') {
            setAlert({ 
              severity: 'error', 
              message: 'La imagen es muy pesada.' 
            })
          } else if (error.code === 'file-invalid-type') {
            setAlert({ 
              severity: 'error', 
              message: 'Formato de archivo no válido. Solo se permiten imágenes PNG, JPG, JPEG y GIF.' 
            })
          } else if (error.code === 'too-many-files') {
            setAlert({ 
              severity: 'error', 
              message: 'Solo se permite subir una imagen a la vez.' 
            })
          }
        })
      })
      
      setTimeout(() => {
        setAlert(null)
      }, 5000)
    }
  })


  const AddVariantToList = (newVariant: productConfg) => {

    newVariant.product_id = value.id

    const paramsClothes = {
      variantCategory: value.variantCategory,
      produConfigClothes: {
        ...newVariant

        // config_id: params.config_id,
        //   product_id: params.product_id,
        //   eneable: params.eneable,
        //   color: params.color,
        //   size: params.size,
        //   quantity: params.quantity
      },
      productConfigFood: {}
    }

    InsertVariants(paramsClothes).then(resp => {

      newVariant.config_id = resp
      setVariantList(prevValue => [...prevValue, newVariant])
      setValue({
        ...value,
        productConfg: [...value.productConfg, newVariant]
      })
      setVariantCounter(variantCounter + 1)
    })


  }

  const AddFoodVariantToList = (newVariant: productConfgFood) => {

    newVariant.product_id = value.id

    const paramsClothes = {
      variantCategory: value.variantCategory,
      produConfigClothes: {},
      productConfigFood: {
        ...newVariant
      }
    }

    InsertVariants(paramsClothes).then(resp => {

      newVariant.config_id = resp

      setFoodVariantList(prevValue => [...prevValue, newVariant])
      setValue({
        ...value,
        productConfgFood: [...value.productConfgFood, newVariant]
      })
      setVariantCounter(resp + 1)
    })




    // setvariantcantidad(newVariant.quantity + 1)
  }


  //TODO: hacer funcionales los metodos de editar y eliminar variantes

  // const handleEditClick = (id: number) => {
  //   // Aquí podrías abrir un modal o un formulario para editar la fila
  //   console.log('Edit row with id:', id);
  // };

  // Función para manejar la eliminación
  const handleDeleteClick = (id: number) => {


    const params = {
      VariantsId: id,
      VariantsCategory: value.variantCategory
    }

    DeleteVariants(params).then(() => {

      setVariantList(prevValue => prevValue.filter((row) => row.config_id !== id))
      setValue({
        ...value,
        productConfg: value.productConfg.filter((row) => row.config_id !== id)
      })
    })


    //setvariantIdsToDelete(prevValue => [...prevValue, id])

  };

  const handleDeleteFoodClick = (id: any) => {
    const params = {
      VariantsId: id,
      VariantsCategory: value.variantCategory
    }

    DeleteVariants(params).then(() => {

      setFoodVariantList(prevValue => prevValue.filter((row) => row.config_id !== id))
      setValue({
        ...value,
        productConfgFood: value.productConfgFood.filter((row) => row.config_id !== id)
      })
    })

  };

  const columns: GridColDef[] = [
    { field: 'config_id', headerName: 'ID', width: 50 },
    { field: 'size', headerName: 'Tamaño', minWidth: 150 },
    { field: 'color', headerName: 'Color', minWidth: 100 },
    {
      field: 'quantity',
      headerName: 'Cantidad',
      type: 'number',
      minWidth: 100
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (

        <>
          {/* <IconButton
            onClick={() => handleEditClick(params.row.config_id)}
            color="primary"
            aria-label="edit"
          >
            <EditIcon />
          </IconButton> */}
          <IconButton
            onClick={() => handleDeleteClick(params.row.config_id)}
            color="secondary"
            aria-label="delete"
          >
            <DeleteIcon />
          </IconButton>
        </>
      ),
    }
  ]

  const columnsFood: GridColDef[] = [
    { field: 'config_id', headerName: 'ID', width: 50 },
    { field: 'productOption', headerName: 'Opcion de Producto', minWidth: 150 },
    { field: 'priceAdded', headerName: 'Precio Agregado', minWidth: 100 },
    {
      field: 'quantity',
      headerName: 'Cantidad',
      type: 'number',
      minWidth: 100
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params: any) => (
        <>
          {/* <IconButton
            onClick={() => handleEditClick(params.row.config_id)}
            color="primary"
            aria-label="edit"
          >
            <EditIcon />
          </IconButton> */}
          <IconButton
            onClick={() => handleDeleteFoodClick(params.row.config_id)}
            color="secondary"
            aria-label="delete"
          >
            <DeleteIcon />
          </IconButton>
        </>
      ),
    }
  ]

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

    // setFiles([...filtered])
  }

  const rem = () => {
    setValue({ ...value, imagenUrl: '' })

  }

  const Descartar = async () => {
    router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale))
  }

  const UpdateProducto = async (params: ProductosTypes2) => {
    params.empresaid = valor.empresaId

    if (!value?.nombre) {
      setAlert({ severity: 'error', message: 'Por favor escriba el nombre del producto' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    if (!value?.precio || value.precio === 0) {
      setAlert({ severity: 'error', message: 'Por favor digite el precio del producto' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    if (!value?.quantity) {
      setAlert({ severity: 'error', message: 'Por favor digite la cantidad del producto' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    if (!value?.categoryId || value.categoryId === 0) {
      setAlert({ severity: 'error', message: 'Por favor seleccione una categoria' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    if (!value?.code) {
      setAlert({ severity: 'error', message: 'Por favor digite el codigo de barra del producto' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    if (!value?.itbis || value.itbis === 0) {
      setAlert({ severity: 'error', message: 'Por favor igite el ITBIS del producto' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    if (files.length == 0 && !value.imagenUrl) {
      setAlert({ severity: 'error', message: 'Por favor seleccione una imagen' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    const descripcionBlock = convertToRaw(descriptionValue.getCurrentContent())

    params.descripcion = ''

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
    params.imagenUrl = !value.imagenUrl ? await UploadFile() : value.imagenUrl
    params.purchasePrice = value.purchasePrice
    params.productConfg = value.productConfg
    params.isEnable = value.isEnable
    params.usuarioid = valor.usuarioid



    await UpdateProductos(params)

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
    } else {
    }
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
        <h1>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.ModificarProducto}</h1>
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
                      disabled={Number(value.variantCategory) != 3}
                      className='is-[260px]'
                      placeholder='Cantidad'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.QTY}
                      value={value?.quantity}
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
                <input {...getInputProps()} />
                <div className='flex items-center flex-col'>

                  {value.imagenUrl ? (
                    <div>

                      <img src={String(value.imagenUrl)} alt='Uploaded' height={400} width={500} />
                      <IconButton onClick={() => rem()}>
                        <i className='tabler-x text-xl' />
                      </IconButton>
                    </div>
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
          <Card style={{ height: '600px', position: 'relative' }}>
            <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.variants}></CardHeader>
            <Grid item xs={12} style={{
              display: 'flex', alignItems: 'start', justifyContent: 'end',
              position: 'absolute', top: 15, right: 20
            }}>
              <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                <InputLabel id='demo-select-small-label'>Categoria</InputLabel>
                <Select
                  labelId='demo-select-small-label'
                  id='demo-select-small'
                  value={value.variantCategory?.toString() /*value?.productConfg.size*/}
                  label='Tamaño'
                  onChange={handlesetVariantCategoryChange}
                >
                  <MenuItem value={3}>
                    Ninguna
                  </MenuItem>
                  <MenuItem value={1}>
                    Ropa
                  </MenuItem>
                  <MenuItem value={2}>
                    Comida
                  </MenuItem>
                  {/*productSizes.map(ps => (
                      <MenuItem key={ps.size_id} value={ps.size}>
                        {ps.size}
                      </MenuItem>
                    ))*/}
                </Select>
              </FormControl>
            </Grid>
            {
              value.variantCategory === 0 &&
              <Alert severity='error' style={{ margin: 20 }}>
                Para Continuar debe selecionar una categoria para Variantes
              </Alert>
            }
            {
              Number(value.variantCategory) === 3 &&
              <Alert severity='info' style={{ margin: 20 }}>
                Se ha liberado cantidad para digitarla manualmente
              </Alert>
            }
            {Number(value.variantCategory) === 1 &&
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
                        value={quantity /*value?.productConfg.quantity*/}
                        onChange={handlequantityChange}
                        size='small'
                        style={{ width: '100px' }}

                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                      <Button
                        variant='contained'
                        size='small'
                        onClick={() =>
                          AddVariantToList({
                            config_id: variantCounter,
                            size: size,
                            color: color,
                            quantity: Number(quantity),
                            eneable: true
                          })
                        }
                      >
                        <i className='tabler-plus' />
                      </Button>
                    </FormControl>
                  </Grid>
                </Grid>

                <br></br>
                <Paper sx={{ height: 400, width: '100%' }}>
                  <DataGrid
                    rows={value?.productConfg}
                    columns={columns}
                    getRowId={row => row.config_id}
                    initialState={{ pagination: { paginationModel } }}
                    pageSizeOptions={[5, 10]}
                    disableRowSelectionOnClick
                    sx={{ border: 0 }}
                  />
                </Paper>
              </CardContent>
            }
            {Number(value.variantCategory) === 2 &&
              <CardContent>
                <Grid container spacing={1}>
                  <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>

                      <TextField
                        label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.productOption}
                        id='outlined-size-small'
                        value={ProdOpt /*value?.productConfg.quantity*/}
                        onChange={handleprodOptChange}
                        size='small'
                        style={{ width: '100px' }}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                      <TextField
                        label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.addedPrice}
                        id='outlined-size-small'
                        value={AddedPrice /*value?.productConfg.quantity*/}
                        onChange={handleAddedPriceChange}
                        size='small'
                        style={{ width: '100px' }}
                      />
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
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                      <Button
                        variant='contained'
                        size='small'
                        onClick={() => {

                          if (ProdOpt == '' || AddedPrice == '' || Number(quantity) == 0) {

                            setAlert({ severity: 'error', message: 'Por favor de Poner todos los datos de las variantes' })

                            setTimeout(() => {
                              setAlert(null)
                            }, 8000)
                          } else {
                            AddFoodVariantToList({
                              config_id: variantCounter,
                              productOption: ProdOpt,
                              priceAdded: isNaN(Number(AddedPrice)) ? 0 : Number(AddedPrice),
                              quantity: isNaN(Number(quantity)) ? 0 : Number(quantity),
                              eneable: true
                            })
                          }

                        }}
                      >
                        <i className='tabler-plus' />
                      </Button>
                    </FormControl>
                  </Grid>
                </Grid>

                <br></br>
                <Paper sx={{ height: 400, width: '100%' }}>
                  <DataGrid
                    rows={value?.productConfgFood}
                    columns={columnsFood}
                    getRowId={row => row.config_id}
                    initialState={{ pagination: { paginationModel } }}
                    pageSizeOptions={[5, 10]}
                    disableRowSelectionOnClick
                    sx={{ border: 0 }}
                  />
                </Paper>
              </CardContent>
            }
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
            <Button
              style={{ marginBottom: '16px' }}
              variant='tonal'
              className='capitalize'
              onClick={() => UpdateProducto(data)}
            >
              {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.GuardarProducto}
            </Button>
          </div>
        </Grid>
      </Grid>
    </div>
  )
}

export default EditProductos
