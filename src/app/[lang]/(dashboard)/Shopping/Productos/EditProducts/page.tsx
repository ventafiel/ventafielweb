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
  FormControlLabel,
  Checkbox,
  ListItemText
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'

import Typography from '@mui/material/Typography'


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
  GetEtiquetas,
  UpdateProductos,
  DeleteVariants,
  InsertVariants,
  EditVariants

  // InsertImageProductPalaPizza,
  // DeleteImageProductPalaPizza
} from '@/libs/ShoppingApi/ProductosRequest'

// import { GetStatusOrder } from '@/libs/ShoppingApi/ProductosRequest'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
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

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import { IsPalaPizza } from '@/utils/palapizza'
import { validateProductImage } from '@/utils/imageValidation'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

const paginationModel = { page: 0, pageSize: 5 }

const PRODUCTOS_CATEGORY_STORAGE_KEY = 'ShoppingProductosLastCategoryId'

// Comparte con la tabla la ultima categoria usada para regresar al mismo filtro.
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

function EditProductos() {
  // const searchParams = useSearchParams()

  // const data = searchParams.get('data')

  //console.log('uriparams: ', data)
  const { setIsOpen, setCurrentStep, currentStep } = useTour()
  const [data] = useAtom(ProductsDataAtom)

  const [customVariantCategories, setCustomVariantCategories] = useState<any[]>([])
  const [variantDialogOpen, setVariantDialogOpen] = useState(false)
  const [variantFilter, setVariantFilter] = useState('all')
  const [isLoaded, setIsLoaded] = useState(false)
  const [customCategoryName, setCustomCategoryName] = useState('')
  const [customSelectionType, setCustomSelectionType] = useState('single')
  const [customIsRequired, setCustomIsRequired] = useState(false)
  const [customIsActive, setCustomIsActive] = useState(true)

  const [customOptionName, setCustomOptionName] = useState('')
  const [customOptionPrice, setCustomOptionPrice] = useState('')
  const [customOptionActive, setCustomOptionActive] = useState(true)
  const [customOptionQuantity, setCustomOptionQuantity] = useState('')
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
        etiquetaId: data.etiquetaId ?? null,
        unidad_medida: data.unidad_medida || '',
        uom: (data as any)?.uom || data.unidad_medida || '',
        incrementoCantidad:
          (data as any)?.incrementoCantidad !== undefined && (data as any)?.incrementoCantidad !== null
            ? (data as any).incrementoCantidad
            : (data as any)?.incremento ?? '',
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
  const searchParams = useSearchParams()
  const categoryIdParam = searchParams.get('categoryId')

  const DataRequest: any = UseFidelizacionHook(GetAllCategories, valor.empresaId)

  // const StatusRequest: any = UseFidelizacionHook(GetStatusOrder)

  const [valorCategory, setvalorCategory] = useState<CategoriaTypes[]>([] as any)
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [productSizes, setProductSizes] = useState<ProductSizes[]>([])
  const [productColors, setProductColors] = useState<ProductColors[]>([])
  const [etiquetas, setEtiquetas] = useState<Array<{ id: number; nombre: string }>>([])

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
      quantity: isNaN(Number(customOptionQuantity)) ? 0 : Number(customOptionQuantity),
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
    setCustomOptionQuantity('')
    setCustomOptionActive(true)
  }

  const handleEditCustomOption = (index: number) => {
    const opt = customOptionsList[index]

    setCustomOptionName(opt.name)
    setCustomOptionPrice(String(opt.additionalPrice))
    setCustomOptionQuantity(String(opt.quantity || 0))
    setCustomOptionActive(opt.isActive === true || opt.isActive === 'true' || opt.isActive === 1 || opt.isActive === '1' || opt.isActive === undefined)
    setEditingOptionIdx(index)
  }

  const handleDeleteCustomOption = (index: number) => {
    setCustomOptionsList(customOptionsList.filter((_, idx) => idx !== index))

    if (editingOptionIdx === index) {
      setEditingOptionIdx(null)
      setCustomOptionName('')
      setCustomOptionPrice('')
      setCustomOptionQuantity('')
      setCustomOptionActive(true)
    } else if (editingOptionIdx !== null && editingOptionIdx > index) {
      setEditingOptionIdx(editingOptionIdx - 1)
    }
  }

  const handleSaveDialogCategory = () => {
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

    setVariantDialogOpen(false)
    setCustomCategoryName('')
    setCustomSelectionType('single')
    setCustomIsRequired(false)
    setCustomIsActive(true)
    setCustomOptionsList([])
    setEditingOptionIdx(null)
    setCustomOptionName('')
    setCustomOptionPrice('')
    setCustomOptionQuantity('')
    setCustomOptionActive(true)
  }

  const handleOpenCreateDialog = () => {
    setCustomCategoryName('')
    setCustomSelectionType('single')
    setCustomIsRequired(false)
    setCustomIsActive(true)
    setCustomOptionsList([])
    setEditingCategoryIdx(null)
    setEditingOptionIdx(null)
    setCustomOptionName('')
    setCustomOptionPrice('')
    setCustomOptionQuantity('')
    setCustomOptionActive(true)
    setVariantDialogOpen(true)
  }

  const handleOpenEditDialog = (index: number) => {
    const cat = customVariantCategories[index]

    setCustomCategoryName(cat.name)
    setCustomSelectionType(cat.selectionType?.toLowerCase() || 'single')
    setCustomIsRequired(cat.isRequired)
    setCustomIsActive(cat.isActive)
    setCustomOptionsList(cat.opciones || [])
    setEditingCategoryIdx(index)
    setEditingOptionIdx(null)
    setCustomOptionName('')
    setCustomOptionPrice('')
    setCustomOptionQuantity('')
    setCustomOptionActive(true)
    setVariantDialogOpen(true)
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
    const etiquetasResponse = await GetEtiquetas()

    setProductSizes(sizes)
    setProductColors(colors)
    setEtiquetas(Array.isArray(etiquetasResponse) ? etiquetasResponse : [])
  }

  useEffect(() => {
    if (DataRequest.data) {

      setvalorCategory(DataRequest.data)
    }
  }, [DataRequest.data])

  const getProductosUrl = (categoryId?: number | string | null) => {
    // Devuelve a la lista con categoryId para que la tabla recargue en esa misma categoria.
    const localizedUrl = getLocalizedUrl(`Shopping/Productos`, locale as Locale)
    const normalizedCategoryId = Number(categoryId || 0)

    return normalizedCategoryId > 0 ? `${localizedUrl}?categoryId=${normalizedCategoryId}` : localizedUrl
  }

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

  const handleBrowseImage = async (event: React.ChangeEvent<HTMLInputElement>) => {

    const files = Array.from(event.target.files || [])

    if (!files.length) return
    const total = imageFiles.length + files.length

    if (total > 10) {
      setAlert({ severity: 'warning', message: 'Máximo 10 imágenes' })
      setTimeout(() => setAlert(null), 4000)
    }

    const candidates = files.slice(0, Math.max(0, 10 - imageFiles.length))
    const validationResults = await Promise.allSettled(candidates.map(validateProductImage))
    const allowed = candidates.filter((_, index) => validationResults[index].status === 'fulfilled')
    const rejection = validationResults.find(result => result.status === 'rejected')

    event.target.value = ''

    if (rejection?.status === 'rejected') {
      setAlert({ severity: 'error', message: rejection.reason instanceof Error ? rejection.reason.message : String(rejection.reason) })
      setTimeout(() => setAlert(null), 5000)
    }

    if (!allowed.length) return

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
    uom: (data as any)?.uom || data.unidad_medida || '',
    incrementoCantidad:
      (data as any)?.incrementoCantidad !== undefined && (data as any)?.incrementoCantidad !== null
        ? (data as any).incrementoCantidad
        : (data as any)?.incremento ?? '',
    productImages: data.productImages || [],

    itbis: data.itbis,
    etiquetaId: data.etiquetaId ?? null,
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

  const primaryCategoryId = Number(data?.categoryId || value.categoryId || categoryIdParam || 0)

  const handleCategoryChange = (event: any) => {
    const val = event.target.value as (number | string)[]
    let newSelected: number[] = []

    if (val.includes('all')) {
      if (selectedCategories.length === valorCategory.length) {
        newSelected = primaryCategoryId > 0 ? [primaryCategoryId] : []
      } else {
        newSelected = valorCategory.map(c => Number(c.id))
      }
    } else {
      newSelected = val.map(Number).filter(id => !isNaN(id) && id > 0)
    }

    if (primaryCategoryId > 0 && !newSelected.includes(primaryCategoryId)) {
      newSelected.unshift(primaryCategoryId)
    }

    setSelectedCategories(newSelected)

    const finalPrimaryId = primaryCategoryId > 0 ? primaryCategoryId : (newSelected[0] || 0)

    if (finalPrimaryId > 0) {
      localStorage.setItem(PRODUCTOS_CATEGORY_STORAGE_KEY, String(finalPrimaryId))
    }

    setValue(prev => ({ ...prev, categoryId: finalPrimaryId, categorias: newSelected }))
  }

  const [descriptionValue, setDescriptionValue] = useState(EditorState.createEmpty())

  useEffect(() => {
    switch (Number(value.variantCategory)) {
      case 1: {
        setValue(prev => ({ ...prev, quantity: (prev.productConfg || []).reduce((sum, product) => sum + (product.quantity || 0), 0) }))
        break;
      }

      case 2: {
        setValue(prev => ({ ...prev, quantity: (prev.productConfgFood || []).reduce((sum, product) => sum + (product.quantity || 0), 0) }))
        break;
      }

      case 3:
        break;

      case 4: {
        const totalQty = customVariantCategories.reduce((sum, cat) => {
          const catSum = (cat.opciones || []).reduce((s: number, opt: any) => s + (Number(opt.quantity) || 0), 0)

          return sum + catSum
        }, 0)

        setValue(prev => ({ ...prev, quantity: totalQty }))
        break;
      }

      default: {
        setValue(prev => ({ ...prev, quantity: 0 }))
        break;
      }
    }
  }, [value.productConfg, value.productConfgFood, value.variantCategory, customVariantCategories])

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
    router.push(getProductosUrl(value.categoryId || categoryIdParam || localStorage.getItem(PRODUCTOS_CATEGORY_STORAGE_KEY)))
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

    if (value?.uom === 'UND') {
      if (value.incrementoCantidad !== '' && value.incrementoCantidad !== null && value.incrementoCantidad !== undefined && Number(value.incrementoCantidad) % 1 !== 0) {
        setAlert({ severity: 'error', message: 'Para la unidad de medida "UND", los incrementos deben ser números enteros (sin decimales)' })
        setTimeout(() => {
          setAlert(null)
        }, 10000)

        return
      }
      if (value.quantity && Number(value.quantity) % 1 !== 0) {
        setAlert({ severity: 'error', message: 'Para la unidad de medida "UND", la cantidad debe ser un número entero (sin decimales)' })
        setTimeout(() => {
          setAlert(null)
        }, 10000)

        return
      }
    }

    if (selectedCategories.length === 0 && (!value?.categoryId || value.categoryId === 0)) {
      setAlert({ severity: 'error', message: 'Por favor seleccione al menos una categoria' })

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

    if (value?.itbis === undefined) {
      setAlert({ severity: 'error', message: 'Por favor seleccione el ITBIS del producto' })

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

    const finalPrimaryId = primaryCategoryId > 0 ? primaryCategoryId : (selectedCategories[0] || value.categoryId || 0)
    const finalCatList = [...selectedCategories]

    if (finalPrimaryId > 0 && !finalCatList.includes(finalPrimaryId)) {
      finalCatList.unshift(finalPrimaryId)
    }

    params.categoryId = finalPrimaryId
    params.categorias = finalCatList.length > 0 ? finalCatList : (finalPrimaryId > 0 ? [finalPrimaryId] : [])
    params.stock = value.stock
    params.sku = value.sku
    params.precio = value.precio
    params.quantity = value.quantity
    params.estadoId = value.estadoId
    params.code = value.code
    params.itbis = value.itbis
    params.etiquetaId = value.etiquetaId ?? null
    params.uom = value.uom || null
    params.incrementoCantidad =
      value.incrementoCantidad !== undefined && value.incrementoCantidad !== null && value.incrementoCantidad !== ''
        ? Number(value.incrementoCantidad)
        : null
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
          quantity: Number(opt.quantity) || 0,
          isActive: opt.isActive !== undefined ? (opt.isActive === true || opt.isActive === 'true' || opt.isActive === 1 || opt.isActive === '1') : true,
          sortOrder: opt.sortOrder !== undefined ? opt.sortOrder : index
        }))
      }))
      : []



    await UpdateProductos(params)

    // Guarda la categoria final del producto editado antes de regresar a la lista.
    localStorage.setItem(PRODUCTOS_CATEGORY_STORAGE_KEY, String(value.categoryId))
    router.push(getProductosUrl(value.categoryId))
  }

  const UploadSingleFile = async (file: File) => {
    const formulario = new FormData()

    formulario.append('file', file)

    const resp = await fetch(imageUploadRoutes.Empresa, {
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

                        setValue({ ...value, precio: newPrice });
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
                      onChange={e => {
                        let val = e.target.value
                        if (value?.uom === 'UND') {
                          val = val.replace(/[.,].*$/, '')
                        }
                        setValue({ ...value, quantity: isNaN(Number(val)) ? 0 : Number(val) })
                      }}
                      inputProps={{
                        step: value?.uom === 'UND' ? '1' : 'any',
                        min: '0'
                      }}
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
                      id='category'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.Categoria}
                      value={selectedCategories}
                      onChange={handleCategoryChange}
                      SelectProps={{
                        multiple: true,
                        renderValue: (selected: any) => {
                          const sel = (selected as number[]) || []

                          if (sel.length === 0) return 'Seleccione Categoría(s)'
                          if (valorCategory.length > 0 && sel.length === valorCategory.length) return 'Todas las categorías'

                          return sel
                            .map(id => valorCategory.find(c => Number(c.id) === id)?.nombre)
                            .filter(Boolean)
                            .join(', ')
                        }
                      }}
                    >
                      {valorCategory.length > 0 && (
                        <MenuItem value='all'>
                          <Checkbox
                            checked={valorCategory.length > 0 && selectedCategories.length === valorCategory.length}
                            indeterminate={selectedCategories.length > 0 && selectedCategories.length < valorCategory.length}
                          />
                          <ListItemText primary='Seleccionar todas' />
                        </MenuItem>
                      )}
                      {valorCategory.map(x => {
                        const isPrimary = primaryCategoryId > 0 && Number(x.id) === primaryCategoryId

                        return (
                          <MenuItem
                            key={x.id}
                            value={Number(x.id)}
                            disabled={isPrimary}
                            sx={isPrimary ? { opacity: 0.65, cursor: 'not-allowed' } : undefined}
                          >
                            <Checkbox
                              checked={isPrimary || selectedCategories.includes(Number(x.id))}
                              disabled={isPrimary}
                            />
                            <ListItemText
                              primary={
                                <span>
                                  {x.nombre}
                                  {isPrimary && (
                                    <Typography
                                      component='span'
                                      variant='caption'
                                      sx={{ ml: 2, fontStyle: 'italic', color: 'text.secondary' }}
                                    >
                                      (Principal)
                                    </Typography>
                                  )}
                                </span>
                              }
                            />
                          </MenuItem>
                        )
                      })}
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
                      select
                      required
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
                      onChange={e => {
                        const selected = e.target.value

                        setValue({
                          ...value,
                          itbis: Number(selected)
                        })
                      }}
                    >
                      <MenuItem value='18'>18%</MenuItem>
                      <MenuItem value='16'>16%</MenuItem>
                      <MenuItem value='0'>0%</MenuItem>
                      <MenuItem value='1'>0%(Exento)</MenuItem>
                    </CustomTextField>
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      select
                      className='is-[260px]'
                      label='Etiqueta'
                      value={value.etiquetaId ?? ''}
                      onChange={e =>
                        setValue({
                          ...value,
                          etiquetaId: e.target.value === '' ? null : Number(e.target.value)
                        })
                      }
                    >
                      <MenuItem value=''>Sin etiqueta</MenuItem>
                      {etiquetas.map(etiqueta => (
                        <MenuItem key={etiqueta.id} value={etiqueta.id}>
                          {etiqueta.nombre}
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
                      select
                      className='is-[260px]'
                      label='Unidad de medida'
                      value={value?.uom || ''}
                      onChange={e => {
                        const newUom = e.target.value
                        let updatedIncremento = value?.incrementoCantidad
                        let updatedQuantity = value?.quantity

                        if (newUom === 'UND') {
                          if (updatedIncremento !== '' && updatedIncremento !== null && updatedIncremento !== undefined) {
                            const numInc = Number(updatedIncremento)
                            if (!isNaN(numInc)) {
                              updatedIncremento = Math.max(1, Math.floor(numInc))
                            }
                          }
                          if (updatedQuantity) {
                            updatedQuantity = Math.floor(Number(updatedQuantity))
                          }
                        }

                        setValue({
                          ...value,
                          uom: newUom,
                          incrementoCantidad: updatedIncremento,
                          quantity: updatedQuantity
                        })
                      }}
                    >
                      <MenuItem value=''>Seleccione unidad</MenuItem>
                      <MenuItem value='GAL'>GAL (Galón)</MenuItem>
                      <MenuItem value='UND'>UND (Unidad)</MenuItem>
                      <MenuItem value='LB'>LB (Libra)</MenuItem>
                      <MenuItem value='KG'>KG (Kilogramo)</MenuItem>
                      <MenuItem value='ML'>ML (Mililitro)</MenuItem>
                      <MenuItem value='OZ'>OZ (Onza)</MenuItem>
                      <MenuItem value='G'>G (Gramo)</MenuItem>
                    </CustomTextField>
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6} style={{ marginBottom: '16px' }}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField
                      className='is-[260px]'
                      type='number'
                      inputProps={{
                        step: value?.uom === 'UND' ? '1' : 'any',
                        min: '0'
                      }}
                      placeholder={value?.uom === 'UND' ? 'Ej: 1 (solo enteros)' : 'Ej: 1 o 0.5'}
                      label='Incrementos'
                      value={value?.incrementoCantidad !== undefined && value?.incrementoCantidad !== null ? value.incrementoCantidad : ''}
                      onChange={e => {
                        let val = e.target.value
                        if (value?.uom === 'UND') {
                          val = val.replace(/[.,].*$/, '')
                        }
                        setValue({ ...value, incrementoCantidad: val })
                      }}
                      helperText={value?.uom === 'UND' ? 'En unidades solo se permiten enteros' : undefined}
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
              <input id="hidden-input" type="file" accept="image/webp,image/jpeg,image/png" hidden multiple onChange={handleBrowseImage} />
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
                  <Typography variant='body2' color='text.secondary'>1080 × 1080 px · WebP, JPG o PNG</Typography>
                  <Typography variant='body2' color='secondary' sx={{ margin: '0.5rem 0' }}>
                    o
                  </Typography>
                  <Button variant='tonal' component='label' color='primary'>
                    Explorar Imagen
                    <input
                      type='file'
                      accept='image/webp,image/jpeg,image/png'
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
                          <input type='file' accept='image/webp,image/jpeg,image/png' hidden multiple onChange={handleBrowseImage} />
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
          <Card style={{ minHeight: '600px', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <CardHeader
              title={Number(value.variantCategory) === 4 ? 'Variantes de producto' : TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.variants}
              subheader={Number(value.variantCategory) === 4 ? 'Administra las opciones que los clientes pueden seleccionar al comprar este producto.' : ''}
              subheaderTypographyProps={{ sx: { mt: 1, color: 'text.secondary', fontSize: '0.85rem' } }}
              action={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <FormControl size='small' sx={{ minWidth: 100 }}>
                    <InputLabel id='variant-category-label'>Categoría</InputLabel>
                    <Select
                      labelId='variant-category-label'
                      value={value.variantCategory?.toString()}
                      label='Categoría'
                      onChange={handlesetVariantCategoryChange}
                    >
                      <MenuItem value={3}>Ninguna</MenuItem>
                      {/* <MenuItem value={1}>Ropa</MenuItem>
                      <MenuItem value={2}>Comida</MenuItem> */}
                      <MenuItem value={4}>Personalizada</MenuItem>
                    </Select>
                  </FormControl>
                  {Number(value.variantCategory) === 4 && customVariantCategories.length > 0 && (
                    <Button
                      variant='contained'
                      size='small'
                      startIcon={<i className='tabler-plus' />}
                      onClick={handleOpenCreateDialog}
                    >
                      Crear variante
                    </Button>
                  )}
                </Box>
              }
            />

            {value.variantCategory === 0 && (
              <Alert severity='error' style={{ margin: 20 }}>
                Para Continuar debe selecionar una categoria para Variantes
              </Alert>
            )}

            {Number(value.variantCategory) === 3 && (
              <Alert severity='info' style={{ margin: 20 }}>
                Se ha liberado cantidad para digitarla manualmente
              </Alert>
            )}

            {Number(value.variantCategory) === 1 && (
              <CardContent style={{ overflowY: 'auto', flex: 1 }}>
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
            )}

            {Number(value.variantCategory) === 2 && (
              <CardContent style={{ overflowY: 'auto', flex: 1 }}>
                <Grid container spacing={1}>
                  <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
                      <TextField
                        label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.productOption}
                        id='outlined-size-small'
                        value={ProdOpt}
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
                        value={AddedPrice}
                        onChange={handleAddedPriceChange}
                        size='small'
                        style={{ width: '100px' }}
                      />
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
            )}

            {Number(value.variantCategory) === 4 && (
              <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 4 }}>
                {customVariantCategories.length === 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, py: 8, px: 4, textAlign: 'center' }}>
                    <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'action.selected', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 4 }}>
                      <i className='tabler-sliders text-secondary text-[32px]' />
                    </Box>
                    <Typography variant='h6' sx={{ mb: 1, fontWeight: 600 }}>
                      Aún no has creado variantes
                    </Typography>
                    <Typography variant='body2' color='textSecondary' sx={{ mb: 6, maxWidth: 300 }}>
                      Agrega tamaños, colores, adicionales u otras opciones para este producto.
                    </Typography>
                    <Button
                      variant='contained'
                      startIcon={<i className='tabler-plus' />}
                      onClick={handleOpenCreateDialog}
                    >
                      Crear primera variante
                    </Button>
                  </Box>
                ) : (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                      <Typography variant='body1' sx={{ fontWeight: 600 }}>
                        Variantes creadas <Chip size='small' label={customVariantCategories.length} color='primary' sx={{ ml: 1.5, height: 20, fontSize: '0.75rem' }} />
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant='body2' color='text.secondary'>Filtrar por</Typography>
                        <Select
                          size='small'
                          value={variantFilter}
                          onChange={e => setVariantFilter(e.target.value)}
                          sx={{ minWidth: 100, height: 32, fontSize: '0.875rem' }}
                        >
                          <MenuItem value='all'>Todas</MenuItem>
                          <MenuItem value='active'>Activas</MenuItem>
                          <MenuItem value='inactive'>Inactivas</MenuItem>
                        </Select>
                      </Box>
                    </Box>

                    <Box sx={{ overflowY: 'auto', flex: 1, maxHeight: '500px' }}>
                      {customVariantCategories
                        .filter(cat => {
                          if (variantFilter === 'active') {
                            return cat.isActive
                          }

                          if (variantFilter === 'inactive') {
                            return !cat.isActive
                          }

                          return true
                        })
                        .map((cat, catIdx) => (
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
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <IconButton size='small' color='primary' onClick={() => handleOpenEditDialog(catIdx)}>
                                  <i className='tabler-edit text-[20px]' />
                                </IconButton>
                                <IconButton size='small' color='error' onClick={() => handleDeleteCustomCategory(catIdx)}>
                                  <i className='tabler-trash text-[20px]' />
                                </IconButton>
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
      {
        variantDialogOpen && (
          <Dialog open={variantDialogOpen} onClose={() => setVariantDialogOpen(false)} maxWidth='sm' fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant='h5' sx={{ fontWeight: 600 }}>
                  {editingCategoryIdx !== null ? 'Editar variante' : 'Nueva variante'}
                </Typography>
                {editingCategoryIdx !== null && (
                  <Chip label='Editando' size='small' color='primary' variant='tonal' sx={{ height: 20, fontSize: '0.75rem' }} />
                )}
              </Box>
              <IconButton onClick={() => setVariantDialogOpen(false)} size='small'>
                <i className='tabler-x' />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ p: 4 }}>
              {/* <Typography variant='body2' color='text.secondary' sx={{ mb: 4 }}>
              {editingCategoryIdx !== null
                ? 'Actualiza la configuración y las opciones de esta variante.'
                : 'Configura las opciones que estarán disponibles para este producto.'}
            </Typography> */}

              <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                Información general
              </Typography>
              {/* <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 3 }}>
              Define el nombre y el comportamiento de la variante.
            </Typography> */}

              <Grid container spacing={4} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6}>
                  <CustomTextField
                    fullWidth
                    label='Nombre de la variante'
                    value={customCategoryName}
                    onChange={e => setCustomCategoryName(e.target.value)}
                    placeholder='Ej. Tamaño, color o adicionales'
                    helperText='Este nombre será visible para el cliente.'
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Tipo de selección'
                    value={customSelectionType}
                    onChange={e => setCustomSelectionType(e.target.value)}
                  >
                    <MenuItem value='single'>Selección única</MenuItem>
                    <MenuItem value='multiple'>Selección múltiple</MenuItem>
                  </CustomTextField>
                </Grid>
              </Grid>

              <Box sx={{ bgcolor: 'action.hover', p: 4, borderRadius: '8px', mb: 6, border: '1px solid', borderColor: 'divider' }}>
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={customIsRequired}
                          onChange={e => setCustomIsRequired(e.target.checked)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant='body2' sx={{ fontWeight: 600 }}>Variante requerida</Typography>
                          {/* <Typography variant='caption' color='text.secondary'>El cliente deberá seleccionar al menos una opción.</Typography> */}
                        </Box>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={customIsActive}
                          onChange={e => setCustomIsActive(e.target.checked)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant='body2' sx={{ fontWeight: 600 }}>Variante activa</Typography>
                          {/* <Typography variant='caption' color='text.secondary'>La variante estará disponible al publicar el producto.</Typography> */}
                        </Box>
                      }
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 4 }} />

              <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                Opciones de la variante
              </Typography>
              <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 3 }}>
                Agrega las alternativas disponibles y sus precios adicionales.
              </Typography>

              <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '8px', p: 4, mb: 4, bgcolor: 'background.paper' }}>
                <Grid container spacing={3} alignItems='center'>
                  <Grid item xs={12} sm={4}>
                    <CustomTextField
                      fullWidth
                      label='Nombre de la opción'
                      value={customOptionName}
                      onChange={e => setCustomOptionName(e.target.value)}
                      placeholder='Ej. Grande'
                      size='small'
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <CustomTextField
                      fullWidth
                      type='number'
                      label='Precio adicional'
                      value={customOptionPrice}
                      onChange={e => setCustomOptionPrice(e.target.value)}
                      placeholder='RD$ 0.00'
                      size='small'
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <CustomTextField
                      fullWidth
                      type='number'
                      label='Cantidad'
                      value={customOptionQuantity}
                      onChange={e => setCustomOptionQuantity(e.target.value)}
                      placeholder='0'
                      size='small'
                    />
                  </Grid>
                  <Grid item xs={12} sm={2} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={customOptionActive}
                          onChange={e => setCustomOptionActive(e.target.checked)}
                          size='small'
                        />
                      }
                      label={<Typography variant='caption' sx={{ fontWeight: 600 }}>Opción activa</Typography>}
                      sx={{ m: 0 }}
                    />
                  </Grid>
                  <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    {editingOptionIdx !== null && (
                      <Button
                        variant='outlined'
                        color='secondary'
                        size='small'
                        onClick={() => {
                          setCustomOptionName('')
                          setCustomOptionPrice('')
                          setCustomOptionQuantity('')
                          setCustomOptionActive(true)
                          setEditingOptionIdx(null)
                        }}
                        sx={{ mr: 2 }}
                      >
                        Cancelar
                      </Button>
                    )}
                    <Button
                      variant='outlined'
                      size='small'
                      startIcon={editingOptionIdx !== null ? <i className='tabler-check' /> : <i className='tabler-plus' />}
                      onClick={handleAddCustomOption}
                    >
                      {editingOptionIdx !== null ? 'Guardar opción' : 'Añadir opción'}
                    </Button>
                  </Grid>
                </Grid>
              </Box>

              {/* LISTA DE OPCIONES AÑADIDAS */}
              {customOptionsList.length > 0 && (
                <Box sx={{ mt: 4 }}>
                  <Typography variant='subtitle2' sx={{ fontWeight: 600, mb: 2 }}>
                    Opciones añadidas
                  </Typography>
                  <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '8px', overflow: 'hidden' }}>
                    {customOptionsList.map((opt, index) => (
                      <Box
                        key={index}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          py: 2.5,
                          px: 4,
                          borderBottom: index < customOptionsList.length - 1 ? '1px solid' : 'none',
                          borderColor: 'divider',
                          bgcolor: editingOptionIdx === index ? 'action.selected' : 'background.paper'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          <i className='tabler-menu-2 text-textSecondary cursor-grab text-[18px]' />
                          <Typography variant='body2' sx={{ fontWeight: 500 }}>
                            {opt.name}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          {opt.quantity !== undefined && opt.quantity !== null && (
                            <Typography variant='body2' sx={{ color: 'text.secondary', mr: 2 }}>
                              Cant: {opt.quantity}
                            </Typography>
                          )}
                          <Typography variant='body2' sx={{ fontWeight: 700 }}>
                            +RD${(Number(opt.additionalPrice) || 0).toFixed(0)}
                          </Typography>
                          <Chip
                            label={opt.isActive ? 'Activa' : 'Inactiva'}
                            size='small'
                            color={opt.isActive ? 'success' : 'secondary'}
                            variant='tonal'
                            sx={{ height: 20, fontSize: '0.75rem' }}
                          />
                          <IconButton size='small' color='primary' onClick={() => handleEditCustomOption(index)}>
                            <i className='tabler-edit text-[18px]' />
                          </IconButton>
                          <IconButton size='small' color='error' onClick={() => handleDeleteCustomOption(index)}>
                            <i className='tabler-trash text-[18px]' />
                          </IconButton>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, width: '100%' }}>
                <Button variant='outlined' color='secondary' onClick={() => setVariantDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  variant='contained'
                  onClick={handleSaveDialogCategory}
                  disabled={customOptionsList.length === 0}
                >
                  {editingCategoryIdx !== null ? 'Guardar cambios' : 'Crear variante'}
                </Button>
              </Box>
              {customOptionsList.length === 0 && (
                <Typography variant='caption' color='error'>
                  Agrega al menos una opción para continuar.
                </Typography>
              )}
            </DialogActions>
          </Dialog>
        )
      }
    </div >
  )
}

export default EditProductos
