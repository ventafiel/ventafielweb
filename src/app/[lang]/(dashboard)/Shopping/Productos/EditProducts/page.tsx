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
  Switch,
  Divider,
  FormControlLabel
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'

import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

// Third-party Imports

// React Imports

// MUI Imports

import IconButton from '@mui/material/IconButton'

// Third-party Imports
import type {
  ProductosTypes2, ProductSizes, ProductColors, productConfg,
  productConfgFood,
  ProductImageInfo
} from '@/types/apps/Shopping/ProductosTypes'

// import type { status } from '@/types/apps/Shopping/ProductosTypes'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import {
  GetProductsSizes,
  GetProductsColors,
  UpdateProductos,
  DeleteVariants,
  InsertVariants,
  EditVariants
  
  // InsertImageProductPalaPizza,
  // DeleteImageProductPalaPizza
} from '@/libs/ShoppingApi/ProductosRequest'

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
import EditIcon from '@mui/icons-material/Edit';

import { IsPalaPizza } from '@/utils/palapizza'

const paginationModel = { page: 0, pageSize: 5 }

function EditProductos() {
  // const searchParams = useSearchParams()

  // const data = searchParams.get('data')

  //console.log('uriparams: ', data)
  const { setIsOpen, setCurrentStep, currentStep } = useTour()
  const [data] = useAtom(ProductsDataAtom)

  const theme = useTheme()
  const [customVariantCategories, setCustomVariantCategories] = useState<any[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [customCategoryName, setCustomCategoryName] = useState('')
  const [customSelectionType, setCustomSelectionType] = useState('single')
  const [customIsRequired, setCustomIsRequired] = useState(false)
  const [customIsActive, setCustomIsActive] = useState(true)

  const [customOptionName, setCustomOptionName] = useState('')
  const [customOptionPrice, setCustomOptionPrice] = useState('')
  const [customOptionActive, setCustomOptionActive] = useState(true)
  const [customOptionsList, setCustomOptionsList] = useState<any[]>([])
  const [editingCategoryIdx, setEditingCategoryIdx] = useState<number | null>(null)
  const [editingOptionIdx, setEditingOptionIdx] = useState<number | null>(null)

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
    if (data && !isLoaded) {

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
        productImages: data.productImages || [],
        puntosTotal: data.puntos || 0,
        nombreCategoria: data.nombreCategoria || '',
        nombreEstados: data.nombreEstados || '',
        Nombre: data.Nombre || '',
        imagenUrl: data.imagenUrl || '',
        purchasePrice: data.purchasePrice,
        variantCategory: data.variantCategory || 0,
        productConfg: data.productConfg || [],
        productConfgFood: data.productConfgFood || [],
        VariantesCategorias: Array.isArray(data.VariantesCategorias) ? data.VariantesCategorias : []
      })

      if (Array.isArray(data.VariantesCategorias)) {
        setCustomVariantCategories(data.VariantesCategorias)
      } else {
        setCustomVariantCategories([])
      }

      if (data.productImages != undefined) {
        setImagePreviews(data.productImages.map(img => img.imageUrl))
      }

      const productConfigFood: (number | undefined)[] = data.productConfgFood?.map(pcf => pcf.config_id) || [];

      const validNumbers = productConfigFood.filter((num): num is number => num !== undefined)

      const maxNumber = validNumbers.length > 0 ? Math.max(...validNumbers) : 0

      setVariantCounter(maxNumber + 1)
      setIsLoaded(true)
    }
  }, [data, isLoaded])


  const params = useParams()
  const { lang: locale } = useParams()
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
  const [sizeid, setsizeid] = useState(0)
  const [color, setcolor] = useState('')
  const [colorid, setcolorid] = useState(0)
  const [quantity, setquantity] = useState('')
  const [ProdOpt, setProdOpt] = useState('')
  const [AddedPrice, setAddedPrice] = useState('')

  const [variantCounter, setVariantCounter] = useState(0)
  const [, setVariantList] = useState<productConfg[]>([])
  const [, setFoodVariantList] = useState<productConfgFood[]>([])
  const [editingVariant, setEditingVariant] = useState<{ id: number; category: 1 | 2 } | null>(null)

  //const [/*variantIdsToDelete,*/ setvariantIdsToDelete] = useState<number[]>([])

  const handlesetVariantCategoryChange = (event: SelectChangeEvent) => {
    setValue({ ...value, variantCategory: Number(event.target.value) })
  }

  const handleAddCustomOption = () => {
    if (!customOptionName.trim()) {
      setAlert({ severity: 'error', message: 'Por favor ingrese el nombre de la opción' })
      setTimeout(() => setAlert(null), 5000)

      return
    }

    const newOption = {
      name: customOptionName,
      additionalPrice: isNaN(Number(customOptionPrice)) ? 0 : Number(customOptionPrice),
      isActive: customOptionActive,
      sortOrder: editingOptionIdx !== null ? editingOptionIdx : customOptionsList.length
    }
    
    if (editingOptionIdx !== null) {
      const oldOption = customOptionsList[editingOptionIdx]
      const newOptionWithId = {
        ...newOption,
        id: oldOption?.id || 0,
        optionGroupId: oldOption?.optionGroupId || 0
      }
      const updated = customOptionsList.map((opt, idx) => idx === editingOptionIdx ? newOptionWithId : opt)

      setCustomOptionsList(updated)
      setEditingOptionIdx(null)
    } else {
      setCustomOptionsList([...customOptionsList, newOption])
    }

    setCustomOptionName('')
    setCustomOptionPrice('')
    setCustomOptionActive(true)
  }

  const handleEditCustomOption = (index: number) => {
    const opt = customOptionsList[index]

    setCustomOptionName(opt.name)
    setCustomOptionPrice(String(opt.additionalPrice))
    setCustomOptionActive(opt.isActive)
    setEditingOptionIdx(index)
  }

  const handleDeleteCustomOption = (index: number) => {
    setCustomOptionsList(customOptionsList.filter((_, idx) => idx !== index))

    if (editingOptionIdx === index) {
      setEditingOptionIdx(null)
      setCustomOptionName('')
      setCustomOptionPrice('')
      setCustomOptionActive(true)
    } else if (editingOptionIdx !== null && editingOptionIdx > index) {
      setEditingOptionIdx(editingOptionIdx - 1)
    }
  }

  const handleAddCustomCategory = () => {
    if (!customCategoryName.trim()) {
      setAlert({ severity: 'error', message: 'Por favor ingrese el nombre de la categoría' })
      setTimeout(() => setAlert(null), 5000)

      return
    }

    if (customOptionsList.length === 0) {
      setAlert({ severity: 'error', message: 'Debe agregar al menos una opción' })
      setTimeout(() => setAlert(null), 5000)

      return
    }

    const newCategory = {
      name: customCategoryName,
      selectionType: customSelectionType,
      isRequired: customIsRequired,
      isActive: customIsActive,
      opciones: customOptionsList
    }

    if (editingCategoryIdx !== null) {
      const oldCategory = customVariantCategories[editingCategoryIdx]
      const newCategoryWithId = {
        ...newCategory,
        id: oldCategory?.id || 0,
        empresaId: oldCategory?.empresaId || oldCategory?.empresaid || valor.empresaId
      }
      const updated = customVariantCategories.map((cat, idx) => idx === editingCategoryIdx ? newCategoryWithId : cat)

      setCustomVariantCategories(updated)
      setEditingCategoryIdx(null)
    } else {
      setCustomVariantCategories([...customVariantCategories, newCategory])
    }

    setCustomCategoryName('')
    setCustomSelectionType('single')
    setCustomIsRequired(false)
    setCustomIsActive(true)
    setCustomOptionsList([])
    setEditingOptionIdx(null)
  }

  const handleEditCustomCategory = (index: number) => {
    const cat = customVariantCategories[index]

    setCustomCategoryName(cat.name)
    setCustomSelectionType(cat.selectionType?.toLowerCase() || 'single')
    setCustomIsRequired(cat.isRequired)
    setCustomIsActive(cat.isActive)
    setCustomOptionsList(cat.opciones || [])
    setEditingCategoryIdx(index)
    setEditingOptionIdx(null)
  }

  const handleDeleteCustomCategory = (index: number) => {
    setCustomVariantCategories(customVariantCategories.filter((_, idx) => idx !== index))

    if (editingCategoryIdx === index) {
      setEditingCategoryIdx(null)
      setCustomCategoryName('')
      setCustomSelectionType('single')
      setCustomIsRequired(false)
      setCustomIsActive(true)
      setCustomOptionsList([])
      setEditingOptionIdx(null)
    } else if (editingCategoryIdx !== null && editingCategoryIdx > index) {
      setEditingCategoryIdx(editingCategoryIdx - 1)
    }
  }

  const handleSizeChange = (event: SelectChangeEvent) => {
    const selectedSize = productSizes.find(s => s.size === event.target.value);

    setsize(event.target.value)
    setsizeid(selectedSize?.size_id || 0)
  }

  const handleColorChange = (event: SelectChangeEvent) => {
    const selectedColor = productColors.find(c => c.color === event.target.value);

    setcolor(event.target.value)
    setcolorid(selectedColor?.color_id || 0)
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

  const [imageFiles, setImageFiles] = useState<File[]>([])

  const [imagePreviews, setImagePreviews] = useState<string[]>([])


  const removeImageAt = async (idx: number) => {
    const previewToRemove = imagePreviews[idx]
    const imageToRemove = value.productImages?.find(img => img.imageUrl === previewToRemove)

    // Flujo especial de PalaPizza deshabilitado para la prueba.
    // if (IsPalaPizza(valor.empresaId) && value.id && imageToRemove?.id) {
    //   await DeleteImageProductPalaPizza({
    //     empresaId: valor.empresaId,
    //     productId: value.id,
    //     id: imageToRemove.id
    //   });
    // }

    setImageFiles(prev => prev.filter((_, i) => i !== idx))
    setImagePreviews(prev => prev.filter((_, i) => i !== idx))

    setValue(prev => {
      const updatedImages = [...(prev.productImages || [])]

      if (imageToRemove?.id) {
        const indexById = updatedImages.findIndex(img => img.id === imageToRemove.id)

        if (indexById !== -1) updatedImages.splice(indexById, 1)
      } else if (previewToRemove) {
        const indexByUrl = updatedImages.findIndex(img => img.imageUrl === previewToRemove)

        if (indexByUrl !== -1) updatedImages.splice(indexByUrl, 1)
      }

      return { ...prev, productImages: updatedImages }
    })
  }

  const handleBrowseImage = (event: React.ChangeEvent<HTMLInputElement>) => {

    const files = Array.from(event.target.files || [])

    if (!files.length) return
    const total = imageFiles.length + files.length

    if (total > 10) {
      setAlert({ severity: 'warning', message: 'Máximo 10 imágenes' })
      setTimeout(() => setAlert(null), 4000)
    }

    const allowed = files.slice(0, Math.max(0, 10 - imageFiles.length))

    const readers = allowed.map(f => new Promise<string>(res => {
      const reader = new FileReader()

      reader.onload = () => res(reader.result as string)
      reader.readAsDataURL(f)
    }))

    Promise.all(readers).then(previews => {
      setImagePreviews(prev => [...prev, ...previews])
      setImageFiles(prev => [...prev, ...allowed])
    })

  };

  useEffect(() => {
    console.log("Again" + JSON.stringify(imageFiles.map(x => x.name)))
  }, [imageFiles])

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
    productImages: data.productImages || [],

    itbis: data.itbis,
    nombreCategoria: data.nombreCategoria,
    nombreEstados: data.nombreEstados,
    Nombre: data.Nombre,
    imagenUrl: data.imagenUrl,
    purchasePrice: data.purchasePrice,
    variantCategory: data.variantCategory,
    productConfg: data.productConfg || [],
    productConfgFood: data.productConfgFood || [],
    productOdooName: data.productOdooName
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


  /*const { getRootProps, getInputProps } = useDropzone({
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
  })*/


  const AddVariantToList = (newVariant: productConfg) => {

    newVariant.product_id = value.id

    const paramsClothes = {
      variantCategory: value.variantCategory,
      produConfigClothes: {
        ...newVariant,
        config_id: 0
      },
      productConfigFood: null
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
      produConfigClothes: null,
      productConfigFood: {
        ...newVariant,
        config_id: 0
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

  const clearVariantInputs = () => {
    setsize('')
    setsizeid(0)
    setcolor('')
    setcolorid(0)
    setquantity('')
    setProdOpt('')
    setAddedPrice('')
    setEditingVariant(null)
  }

  // Edicion de variantes:
  // El boton editar carga la fila en los inputs y guarda id/categoria en editingVariant.
  // Al guardar se usa EditVariants para actualizar por config_id, evitando delete + insert.
  // Esto mantiene estable el id de la variante y evita duplicados.
  const handleEditClothesClick = (variant: productConfg) => {
    const selectedSize = productSizes.find(s => s.size === variant.size)
    const selectedColor = productColors.find(c => c.color === variant.color)

    setsize(variant.size || '')
    setsizeid(variant.sizeid || selectedSize?.size_id || 0)
    setcolor(variant.color || '')
    setcolorid(variant.colorid || selectedColor?.color_id || 0)
    setquantity(String(variant.quantity || 0))
    setEditingVariant({ id: variant.config_id || 0, category: 1 })
  }

  const handleEditFoodClick = (variant: productConfgFood) => {
    setProdOpt(variant.productOption || '')
    setAddedPrice(String(variant.priceAdded || 0))
    setquantity(String(variant.quantity || 0))
    setEditingVariant({ id: variant.config_id || 0, category: 2 })
  }

  const handleSaveClothesVariant = async () => {
    if (!editingVariant || editingVariant.category !== 1) return

    if (size === '' || color === '') {
      setAlert({ severity: 'error', message: 'Por favor de Poner todos los datos de las variantes' })
      setTimeout(() => setAlert(null), 8000)

      return
    }

    const updatedVariant: productConfg = {
      // Mantener este id es clave: el backend lo usa para editar la variante existente.
      config_id: editingVariant.id,
      product_id: value.id,
      size,
      sizeid,
      color,
      colorid,
      quantity: isNaN(Number(quantity)) ? 0 : Number(quantity),
      eneable: true
    }

    const paramsClothes = {
      // 1 = ropa. Solo enviamos produConfigClothes en esta rama.
      variantCategory: 1,
      produConfigClothes: updatedVariant,
      productConfigFood: null
    }

    try {
      // No se inserta ni se elimina: el endpoint nuevo edita la variante actual.
      await EditVariants(paramsClothes)

      // Refleja en la tabla el resultado de la edicion sin cambiar config_id.
      const productConfg = value.productConfg.map(row => row.config_id === editingVariant.id ? updatedVariant : row)

      setVariantList(prevValue => prevValue.map(row => row.config_id === editingVariant.id ? updatedVariant : row))
      setValue({
        ...value,
        productConfg
      })
      clearVariantInputs()
    } catch (error) {
      setAlert({ severity: 'error', message: 'No se pudo editar la variante' })
      setTimeout(() => setAlert(null), 8000)
    }
  }

  const handleSaveFoodVariant = async () => {
    if (!editingVariant || editingVariant.category !== 2) return

    if (ProdOpt == '' || AddedPrice == '' || Number(quantity) == 0) {
      setAlert({ severity: 'error', message: 'Por favor de Poner todos los datos de las variantes' })
      setTimeout(() => setAlert(null), 8000)

      return
    }

    const updatedVariant: productConfgFood = {
      // Mantener este id es clave: el backend lo usa para editar la variante existente.
      config_id: editingVariant.id,
      product_id: value.id,
      productOption: ProdOpt,
      priceAdded: isNaN(Number(AddedPrice)) ? 0 : Number(AddedPrice),
      quantity: isNaN(Number(quantity)) ? 0 : Number(quantity),
      eneable: true
    }

    const paramsFood = {
      // 2 = comida. Solo enviamos productConfigFood en esta rama.
      variantCategory: 2,
      produConfigClothes: null,
      productConfigFood: updatedVariant
    }

    try {
      // No se inserta ni se elimina: el endpoint nuevo edita la variante actual.
      await EditVariants(paramsFood)

      // Refleja en la tabla el resultado de la edicion sin cambiar config_id.
      const productConfgFood = value.productConfgFood.map(row => row.config_id === editingVariant.id ? updatedVariant : row)

      setFoodVariantList(prevValue => prevValue.map(row => row.config_id === editingVariant.id ? updatedVariant : row))
      setValue({
        ...value,
        productConfgFood
      })
      clearVariantInputs()
    } catch (error) {
      setAlert({ severity: 'error', message: 'No se pudo editar la variante' })
      setTimeout(() => setAlert(null), 8000)
    }
  }


  //TODO: hacer funcionales los metodos de editar y eliminar variantes

  // const handleEditClick = (id: number) => {
  //   // Aquí podrías abrir un modal o un formulario para editar la fila
  //   console.log('Edit row with id:', id);
  // };

  // Función para manejar la eliminación
  // Eliminacion de variantes de ropa.
  // Se fija VariantsCategory en 1 para no depender del selector actual de categoria.
  const handleDeleteClick = (id: number) => {


    const params = {
      VariantsId: id,
      VariantsCategory: 1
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

  // Eliminacion de variantes de comida.
  // Se fija VariantsCategory en 2 para no borrar usando la categoria equivocada.
  const handleDeleteFoodClick = (id: any) => {
    const params = {
      VariantsId: id,
      VariantsCategory: 2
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
          <IconButton
            onClick={() => handleEditClothesClick(params.row)}
            color="primary"
            aria-label="edit"
          >
            <EditIcon />
          </IconButton>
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
          <IconButton
            onClick={() => handleEditFoodClick(params.row)}
            color="primary"
            aria-label="edit"
          >
            <EditIcon />
          </IconButton>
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

  const Descartar = async () => {
    router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale))
  }

  const UpdateProducto = async (params: ProductosTypes2) => {
    params.empresaid = valor.empresaId;

    // Flujo especial de PalaPizza deshabilitado para la prueba.
    // if (IsPalaPizza(valor.empresaId)) {
    //   const productId = data?.id;
    //
    //   const uploadedInfos: ProductImageInfo[] = [];
    //
    //   if (imageFiles.length > 0) {
    //     for (const file of imageFiles) {
    //       const resp = await UploadSingleFile(file);
    //       const imageUrl = resp.url;
    //
    //       const palaPizzaParams = {
    //         empresaId: valor.empresaId,
    //         productId: productId,
    //         imageUrl: String(imageUrl)
    //       };
    //
    //       await InsertImageProductPalaPizza(palaPizzaParams);
    //
    //       const id = (resp?.id ? String(resp.id) : crypto.randomUUID());
    //
    //       uploadedInfos.push({
    //         id,
    //         date: new Date().toISOString(),
    //         productId: '',
    //         imageUrl: String(imageUrl || ''),
    //         empresaid: valor.empresaId
    //       });
    //     }
    //   }
    //
    //   const descripcionBlock = convertToRaw(descriptionValue.getCurrentContent());
    //   let descripcionFinal = '';
    //
    //   descripcionBlock.blocks.map(item => {
    //     descripcionFinal += `${item.text}`;
    //   });
    //
    //   params.productImages = [...(value.productImages || []), ...uploadedInfos];
    //   params.descripcion = descripcionFinal;
    //   params.empresaid = valor.empresaId;
    //   params.nombre = value.nombre;
    //   params.categoryId = value.categoryId;
    //   params.precio = value.precio;
    //   params.itbis = value.itbis;
    //   params.imagenUrl = value.productImages?.[0]?.imageUrl || "";
    //   params.imageUrl = value.imageUrl || "";
    //
    //   await UpdateProductos(params);
    //
    //   router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale));
    //
    //   return;
    // }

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

    // if (data.productImages?.length == 0) {
    //   setAlert({ severity: 'error', message: 'Por favor seleccione una imagen' })

    //   setTimeout(() => {
    //     setAlert(null)
    //   }, 10000)

    //   return
    // }

    const uploadedInfos: ProductImageInfo[] = [];

    for (const file of imageFiles) {
      const resp = await UploadSingleFile(file);

      const imageUrl = resp?.url || resp;
      const id = (resp?.id ? String(resp.id) : crypto.randomUUID());

      uploadedInfos.push({
        id,
        date: new Date().toISOString(),
        productId: '',
        imageUrl: String(imageUrl || ''),
        empresaid: valor.empresaId
      })
    }

    params.productImages = [...(value.productImages || []), ...uploadedInfos];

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
    params.imagenUrl = value.productImages?.[0]?.imageUrl || ""
    params.purchasePrice = value.purchasePrice
    params.productConfg = value.productConfg || []
    params.productConfgFood = value.productConfgFood || []
    params.variantCategory = Number(value.variantCategory)
    params.isEnable = value.isEnable
    params.usuarioid = valor.usuarioid
    params.VariantesCategorias = Number(value.variantCategory) === 4
      ? customVariantCategories.map(cat => ({
          id: cat.id || 0,
          empresaId: cat.empresaId || cat.empresaid || valor.empresaId,
          name: cat.name,
          selectionType: cat.selectionType,
          isRequired: cat.isRequired,
          isActive: cat.isActive,
          opciones: (cat.opciones || []).map((opt: any, index: number) => ({
            id: opt.id || 0,
            optionGroupId: opt.optionGroupId || cat.id || 0,
            name: opt.name,
            additionalPrice: Number(opt.additionalPrice) || 0,
            isActive: opt.isActive !== undefined ? opt.isActive : true,
            sortOrder: opt.sortOrder !== undefined ? opt.sortOrder : index
          }))
        }))
      : []



    await UpdateProductos(params)

    router.push(getLocalizedUrl(`Shopping/Productos`, locale as Locale))
  }

  const UploadSingleFile = async (file: File) => {
    const formulario = new FormData()

    formulario.append('file', file)

    const resp = await fetch('/api/Empresa', {
      body: formulario,
      method: 'POST'
    })

    const res = await resp.json()


    return res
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
        <h1>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.ModificarProducto}</h1>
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
                      onChange={e => {
                        const newPrice = isNaN(Number(e.target.value)) ? 0 : Number(e.target.value);
                        const newItbis = Number((newPrice * 0.18).toFixed(2));

                        setValue({ ...value, precio: newPrice, itbis: newItbis });
                      }}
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
              <input id="hidden-input" type="file" accept="image/*" hidden multiple onChange={handleBrowseImage} />
              {imagePreviews.length === 0 ? (
                <>
                  <Box
                    sx={{
                      margin: '1rem',
                      width: '40px',
                      height: '40px',
                      backgroundColor: '#f5f5f5',
                      display: 'inline-flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: '0.5rem',
                      cursor: 'pointer'
                    }}
                    onClick={() => document.getElementById('hidden-input')?.click()}
                  >
                    <i className='tabler-upload' style={{ fontSize: '22px', color: 'secondary' }} />
                  </Box>
                  <Typography variant='body1'>
                    Arrastre y suelte su imagen aquí
                  </Typography>
                  <Typography variant='body2' color='secondary' sx={{ margin: '0.5rem 0' }}>
                    o
                  </Typography>
                  <Button variant='tonal' component='label' color='primary'>
                    Explorar Imagen
                    <input
                      type='file'
                      accept='image/*'
                      hidden
                      multiple
                      onChange={handleBrowseImage}
                    />
                  </Button>
                </>
              ) : (
                <Box sx={{ width: '100%' }}>
                  <Grid container spacing={2}>
                    {imagePreviews.map((src, idx) => (
                      <Grid item xs={6} sm={4} md={3} key={idx}>
                        <Box sx={{ position: 'relative' }}>
                          <img src={src} alt={`img-${idx}`} style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />
                          <IconButton size='small' onClick={() => removeImageAt(idx)} sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'white' }}>
                            <i className='tabler-x' />
                          </IconButton>
                        </Box>
                      </Grid>
                    ))}
                    {imagePreviews.length < 10 && (
                      <Grid item xs={12}>
                        <Button variant='tonal' component='label' color='primary'>
                          Agregar más imágenes (máx 10)
                          <input type='file' accept='image/*' hidden multiple onChange={handleBrowseImage} />
                        </Button>
                      </Grid>
                    )}
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>

        </Grid>
        <Grid item xs={12} sm={4} md={5} lg={5}>
          <Card style={{ height: '600px', position: 'relative', display: 'flex', flexDirection: 'column' }}>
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
                  <MenuItem value={4}>
                    Personalizada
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
              <CardContent style={{ overflowY: 'auto', flex: 1 }}>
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
                        onClick={() => {
                          if (editingVariant?.category === 1) {
                            handleSaveClothesVariant()

                            return
                          }

                          AddVariantToList({
                            config_id: variantCounter,
                            size: size,
                            sizeid: sizeid,
                            color: color,
                            colorid: colorid,
                            quantity: Number(quantity),
                            eneable: true
                          })
                        }}
                      >
                        <i className={editingVariant?.category === 1 ? 'tabler-check' : 'tabler-plus'} />
                      </Button>
                      {editingVariant?.category === 1 && (
                        <Button variant='tonal' size='small' color='secondary' onClick={clearVariantInputs}>
                          <i className='tabler-x' />
                        </Button>
                      )}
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
              <CardContent style={{ overflowY: 'auto', flex: 1 }}>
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
                          if (editingVariant?.category === 2) {
                            handleSaveFoodVariant()

                            return
                          }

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
                        <i className={editingVariant?.category === 2 ? 'tabler-check' : 'tabler-plus'} />
                      </Button>
                      {editingVariant?.category === 2 && (
                        <Button variant='tonal' size='small' color='secondary' onClick={clearVariantInputs}>
                          <i className='tabler-x' />
                        </Button>
                      )}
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
            {Number(value.variantCategory) === 4 && (
              <CardContent style={{ overflowY: 'auto', flex: 1 }}>
                <Box sx={{ border: editingCategoryIdx !== null ? '2px solid' : '1px solid rgba(50, 71, 92, 0.12)', borderColor: editingCategoryIdx !== null ? 'primary.main' : 'rgba(50, 71, 92, 0.12)', borderRadius: '6px', p: 4, mb: 4 }}>
                  <Typography variant='h6' sx={{ mb: 3 }}>
                    {editingCategoryIdx !== null ? 'Editar Categoría Personalizada' : 'Nueva Categoría Personalizada'}
                  </Typography>
                  <Grid container spacing={4}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label='Nombre de la Categoría'
                        value={customCategoryName}
                        onChange={e => setCustomCategoryName(e.target.value)}
                        size='small'
                        placeholder='Ej. Ingredientes Extra'
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth size='small'>
                        <InputLabel id='custom-selection-label'>Tipo de Selección</InputLabel>
                        <Select
                          labelId='custom-selection-label'
                          id='custom-selection-select'
                          value={customSelectionType}
                          label='Tipo de Selección'
                          onChange={e => setCustomSelectionType(e.target.value)}
                        >
                          <MenuItem value='single'>Simple (Selección Única)</MenuItem>
                          <MenuItem value='multiple'>Múltiple (Selección Múltiple)</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={customIsRequired}
                            onChange={e => setCustomIsRequired(e.target.checked)}
                          />
                        }
                        label='Es obligatorio'
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={customIsActive}
                            onChange={e => setCustomIsActive(e.target.checked)}
                          />
                        }
                        label='Activo'
                      />
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 4 }} />

                  <Typography variant='body1' sx={{ fontWeight: 600, mb: 2 }}>
                    {editingOptionIdx !== null ? 'Editar Opción de la Categoría' : 'Agregar Opciones a la Categoría'}
                  </Typography>
                  <Grid container spacing={4} alignItems='center'>
                    <Grid item xs={12} sm={5}>
                      <TextField
                        fullWidth
                        label='Nombre de la Opción'
                        value={customOptionName}
                        onChange={e => setCustomOptionName(e.target.value)}
                        size='small'
                        placeholder='Ej. Queso Extra'
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        type='number'
                        label='Precio Adicional'
                        value={customOptionPrice}
                        onChange={e => setCustomOptionPrice(e.target.value)}
                        size='small'
                        placeholder='0.00'
                      />
                    </Grid>
                    <Grid item xs={12} sm={2} sx={{ display: 'flex', justifyContent: 'center' }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={customOptionActive}
                            onChange={e => setCustomOptionActive(e.target.checked)}
                            size='small'
                          />
                        }
                        label='Activa'
                      />
                    </Grid>
                    <Grid item xs={12} sm={1} sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                      {editingOptionIdx !== null && (
                        <Button
                          variant='outlined'
                          color='secondary'
                          size='small'
                          onClick={() => {
                            setCustomOptionName('')
                            setCustomOptionPrice('')
                            setCustomOptionActive(true)
                            setEditingOptionIdx(null)
                          }}
                        >
                          x
                        </Button>
                      )}
                      <Button
                        variant='contained'
                        size='small'
                        onClick={handleAddCustomOption}
                      >
                        {editingOptionIdx !== null ? <i className='tabler-check' /> : <i className='tabler-plus' />}
                      </Button>
                    </Grid>
                  </Grid>

                  {customOptionsList.length > 0 && (
                    <Box sx={{ mt: 4, maxHeight: 150, overflowY: 'auto', border: '1px dashed rgba(50, 71, 92, 0.12)', borderRadius: '4px', p: 2 }}>
                      <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
                        Opciones añadidas para esta categoría:
                      </Typography>
                      {customOptionsList.map((opt, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: index < customOptionsList.length - 1 ? '1px solid rgba(50, 71, 92, 0.08)' : 'none' }}>
                          <Typography variant='body2' sx={{ fontWeight: editingOptionIdx === index ? 600 : 400, color: editingOptionIdx === index ? 'primary.main' : 'inherit' }}>
                            {opt.name} {Number(opt.additionalPrice) > 0 ? `(+$${Number(opt.additionalPrice).toFixed(2)})` : ''} {!opt.isActive ? ' - [Inactivo]' : ''}
                            {editingOptionIdx === index ? ' (Editando...)' : ''}
                          </Typography>
                          <Box>
                            <IconButton
                              size='small'
                              color='primary'
                              onClick={() => handleEditCustomOption(index)}
                              sx={{ mr: 1 }}
                            >
                              <EditIcon fontSize='small' />
                            </IconButton>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => handleDeleteCustomOption(index)}
                            >
                              <DeleteIcon fontSize='small' />
                            </IconButton>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  )}

                  <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    {editingCategoryIdx !== null && (
                      <Button
                        variant='outlined'
                        color='secondary'
                        onClick={() => {
                          setCustomCategoryName('')
                          setCustomSelectionType('single')
                          setCustomIsRequired(false)
                          setCustomIsActive(true)
                          setCustomOptionsList([])
                          setEditingCategoryIdx(null)
                          setEditingOptionIdx(null)
                        }}
                      >
                        Cancelar Edición
                      </Button>
                    )}
                    <Button
                      variant='contained'
                      onClick={handleAddCustomCategory}
                    >
                      {editingCategoryIdx !== null ? 'Actualizar Categoría de Variante' : 'Agregar Categoría de Variante'}
                    </Button>
                  </Box>
                </Box>

                {customVariantCategories.length > 0 && (
                  <Box sx={{ mt: 6 }}>
                    <Typography variant='h6' sx={{ mb: 3 }}>
                      Categorías de Variantes Creadas
                    </Typography>
                    {customVariantCategories.map((cat, catIdx) => (
                      <Paper key={catIdx} sx={{ p: 4, mb: 3, border: editingCategoryIdx === catIdx ? '2px solid' : '1px solid rgba(50, 71, 92, 0.12)', borderColor: editingCategoryIdx === catIdx ? 'primary.main' : 'rgba(50, 71, 92, 0.12)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Box>
                            <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
                              {cat.name} {editingCategoryIdx === catIdx ? ' (Editando...)' : ''}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                              <Chip size='small' label={cat.selectionType === 'single' || cat.selectionType === 'SINGLE' ? 'Simple' : 'Múltiple'} color='primary' variant='outlined' />
                              {cat.isRequired && <Chip size='small' label='Requerido' color='warning' variant='outlined' />}
                              <Chip size='small' label={cat.isActive ? 'Activo' : 'Inactivo'} color={cat.isActive ? 'success' : 'default'} variant='outlined' />
                            </Box>
                          </Box>
                          <Box>
                            <IconButton
                              color='primary'
                              onClick={() => handleEditCustomCategory(catIdx)}
                              sx={{ mr: 1 }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              color='error'
                              onClick={() => handleDeleteCustomCategory(catIdx)}
                            >
                              <DeleteIcon />
                            </IconButton>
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
                    ))}
                  </Box>
                )}
              </CardContent>
            )}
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
