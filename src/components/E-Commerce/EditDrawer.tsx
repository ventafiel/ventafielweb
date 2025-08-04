// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import { styled } from '@mui/material/styles'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { FormControlLabel, Grid, Switch } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'

import { UpdateProductos } from '@/libs/ShoppingApi/ProductosRequest'

// import {  GetStatusOrder } from '@/libs/ShoppingApi/ProductosRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import { useTour } from '@reactour/tour'

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1
})

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: ProductosTypes2
}

const EditDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const { setCurrentStep } = useTour()
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest: any = UseFidelizacionHook(GetAllCategories, valor.empresaId)

  // const StatusRequest: any = UseFidelizacionHook(GetStatusOrder)



  const initialData: ProductosTypes2 = {
    id: data?.id || 0,
    ID: data?.ID || 0,
    empresaid: valor.empresaId,
    nombre: data?.nombre || '',
    descripcion: data?.descripcion || '',
    categoryId: data?.categoryId || 0,
    imageUrl: data?.imageUrl || '',
    iconCategoria: data?.iconCategoria || '',
    stock: data?.stock || '',
    sku: data?.sku || '',
    precio: data?.precio || 0,
    quantity: data?.quantity || 0,
    estadoId: data?.estadoId || 0,
    code: data?.code || '',
    itbis: 0,
    unidad_medida: data?.unidad_medida || '',

    isEnable: data?.isEnable || false,
    puntos: data?.puntos || 0,
    puntosTotal: data?.puntos || 0,
    nombreCategoria: data?.nombreCategoria || '',
    nombreEstados: data?.nombreEstados || '',
    Nombre: data?.Nombre || '',
    imagenUrl: data?.imagenUrl || '',
    purchasePrice: data?.purchasePrice || 0,
    variantCategory: data?.variantCategory || 0,
    productConfg: data?.productConfg || [],
    productConfgFood: data?.productConfgFood || []
  }

  useEffect(() => {
    if (data) {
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
        itbis: 0,
        unidad_medida: data.unidad_medida || '',
        isEnable: data.isEnable || false,
        puntos: data.puntos || 0,
        puntosTotal: data.puntos || 0,
        nombreCategoria: data.nombreCategoria || '',
        nombreEstados: data.nombreEstados || '',
        Nombre: data.Nombre || '',
        imagenUrl: data.imagenUrl || '',
        purchasePrice: data?.purchasePrice || 0,
        variantCategory: data?.variantCategory || 0,
        productConfg: data?.productConfg || [],
        productConfgFood: data?.productConfgFood || []
      })
    }
  }, [data])

  // States
  const [value, setValue] = useState<ProductosTypes2>(initialData)

  // const [valorStatus, setValorStatus] = useState<ProductosTypes2[]>([] as any)
  const [valorCat, setValorCat] = useState<ProductosTypes2[]>([] as any)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setCurrentStep(35)
  }

  const handleClose = () => {
    setOpen(true)
    handleReset()
    setCurrentStep(35)
  }

  const handleReset = () => {
    setOpen(false)

    setValue({
      id: data?.id || 0,
      ID: data?.ID || 0,
      empresaid: valor.empresaId,
      usuarioid: valor.usuarioid,
      nombre: data?.nombre || '',
      descripcion: data?.descripcion || '',
      categoryId: data?.categoryId || 0,
      imageUrl: data?.imageUrl || '',
      iconCategoria: data?.iconCategoria || '',
      stock: data?.stock || '',
      sku: data?.sku || '',
      precio: data?.precio || 0,
      quantity: data?.quantity || 0,
      estadoId: data?.estadoId || 0,
      code: data?.code || '',
      itbis: 0,
      unidad_medida: '',

      isEnable: data?.isEnable || false,
      puntos: data?.puntos || 0,
      puntosTotal: data?.puntos || 0,
      nombreCategoria: data?.nombreCategoria || '',
      nombreEstados: data?.nombreEstados || '',
      Nombre: data?.Nombre || '',
      imagenUrl: data?.imagenUrl || '',
      purchasePrice: data?.purchasePrice || 0,
      variantCategory: data?.variantCategory || 0,
      productConfg: data?.productConfg || [],
      productConfgFood: data?.productConfgFood || []
    })
  }

  const UpdateProducto = async (params: ProductosTypes2) => {
    params.empresaid = valor.empresaId
    await UpdateProductos(params)

    location.reload()
  }

  // useEffect(() => {
  //   console.log('DataRequest.data:', DataRequest.data)
  //   SetCategoria(DataRequest.data as Categorias)
  // }, [DataRequest.data, SetCategoria])

  useEffect(() => {
    if (DataRequest.data) {

      setValorCat(DataRequest.data)
    }
  }, [DataRequest.data])

  // useEffect(() => {
  //   if (StatusRequest.data) {
  //     console.log('StatusRequest.data: 333', StatusRequest.data)
  //     setValorStatus(StatusRequest.data)
  //   }
  // }, [StatusRequest.data])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {
      const reader = new FileReader()

      reader.onloadend = () => {
        setValue({ ...value, imagenUrl: reader.result as string })
      }

      reader.readAsDataURL(file)
    }
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{titulo}</Typography>
        <IconButton onClick={handleClose}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div className='step-35'>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          <CustomTextField
            label={TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Producto}
            fullWidth
            placeholder='Producto'
            value={value?.nombre}
            onChange={e => setValue({ ...value, nombre: e.target.value })}
          />
          <CustomTextField
            label={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.SubtitulodelProducto}
            fullWidth
            placeholder={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.SubtitulodelProducto}
            value={value?.descripcion}
            onChange={e => setValue({ ...value, descripcion: e.target.value })}
          />
          <Grid container spacing={8} alignItems='center'>
            <Grid item xs={8}>
              <CustomTextField
                label='Imagen Url'
                fullWidth
                placeholder='Image Url'
                value={value?.imagenUrl}
                onChange={e => setValue({ ...value, imagenUrl: e.target.value })}
              />
            </Grid>
            <Grid item xs={4} className='pt-12'>
              <Button color='primary' variant='tonal' component='label' role={undefined} tabIndex={-1} className='h-9'>
                {TraduccionPages(params).Compras.ComprasSubMenu.Funciones.Elegir}
                <VisuallyHiddenInput type='file' onChange={handleFileChange} />
              </Button>
            </Grid>
          </Grid>
          <CustomTextField
            select
            fullWidth
            value={value?.categoryId || 0}
            onChange={e => setValue({ ...value, categoryId: Number(e.target.value) })}
            label={TraduccionPages(params).Compras.Categoria}
          >
            {valorCat.map(x => (
              <MenuItem key={x.id} value={x.id}>
                {x.nombre}
              </MenuItem>
            ))}
          </CustomTextField>

          <FormControlLabel control={<Switch defaultChecked disabled />} label='Existencia' />
          <CustomTextField
            label={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.Precio}
            fullWidth
            placeholder={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.Precio}
            value={value?.precio || 0}
            onChange={e => setValue({ ...value, precio: Number(e.target.value) })}
          />
          <CustomTextField
            label={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.Qty}
            fullWidth
            placeholder={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.Qty}
            value={value?.quantity || 0}
            onChange={e => setValue({ ...value, quantity: Number(e.target.value) })}
          />

          {/* <CustomTextField
            label={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.SKU}
            fullWidth
            placeholder={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.SKU}
            value={value?.sku}
            onChange={e => setValue({ ...value, sku: e.target.value })}
          /> */}

          {/* <CustomTextField
            select
            fullWidth
            value={value?.estadoId ?? 0}
            onChange={e => setValue({ ...value, estadoId: Number(e.target.value) })}
            label={TraduccionPages(params).Compras.ComprasSubMenu.Drawer.Status}
            inputProps={{ placeholder: 'Status 3' }}
            onClick={e => e.stopPropagation()}
          >
            {valorStatus.map(x => (
              <MenuItem key={x.ID} value={x.ID}>
                {x.Nombre}
              </MenuItem>
            ))}
          </CustomTextField> */}

          <div className='flex items-center gap-4'>
            <Button variant='contained' type='submit' onClick={() => UpdateProducto(value)}>
              {TraduccionPages(params).Sorteo.PrimosInstaDialog.botonGuardar}
            </Button>
            <Button variant='tonal' color='error' type='reset' onClick={() => handleClose()}>
              {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default EditDrawer
