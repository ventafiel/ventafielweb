'use client'
import { useEffect, useState } from 'react'

import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  InputLabel,
  Box,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  Chip,
  Checkbox,
  ListItemText
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'

import Typography from '@mui/material/Typography'

import IconButton from '@mui/material/IconButton'

// Third-party Imports
import type {
  ProductosTypes2, ProductSizes, ProductColors, productConfg,
  productConfgFood, ProductImageInfo, SucursalStock
} from '@/types/apps/Shopping/ProductosTypes'

import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { InsertProducts, GetProductsSizes, GetProductsColors, GetEtiquetas } from '@/libs/ShoppingApi/ProductosRequest'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetAllCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import type { Locale } from '@/configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import { useTour } from '@reactour/tour'
import { convertToRaw, EditorState } from 'draft-js'

import * as React from 'react'
import FormControl from '@mui/material/FormControl'
import type { SelectChangeEvent } from '@mui/material/Select'
import Select from '@mui/material/Select'
import TextField from '@mui/material/TextField'

import type { GridColDef } from '@mui/x-data-grid'
import { DataGrid } from '@mui/x-data-grid'
import Paper from '@mui/material/Paper'
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { useTheme } from '@mui/material/styles';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { validateProductImage } from '@/utils/imageValidation'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

const paginationModel = { page: 0, pageSize: 5 }

// Comparte con la tabla la ultima categoria usada para regresar al mismo filtro...
const PRODUCTOS_CATEGORY_STORAGE_KEY = 'ShoppingProductosLastCategoryId'

function AddProductos() {
  const { setIsOpen, setCurrentStep, currentStep } = useTour()

  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(26)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  useEffect(() => {
    GetDropDownsInfo()
    loadSucursales()
  }, [])

  const params = useParams()

  const locale = params && typeof params === 'object' && 'lang' in params
    ? Array.isArray(params['lang'])
      ? params['lang'][0]
      : params['lang']
    : undefined;

  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const router = useRouter()
  const searchParams = useSearchParams()
  const categoryIdParam = searchParams.get('categoryId')

  const DataRequest: any = UseFidelizacionHook(GetAllCategories, valor.empresaId)

  const [valorCategory, setvalorCategory] = useState<CategoriaTypes[]>([] as any)
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [productSizes, setProductSizes] = useState<ProductSizes[]>([])
  const [productColors, setProductColors] = useState<ProductColors[]>([])
  const [etiquetas, setEtiquetas] = useState<Array<{ id: number; nombre: string }>>([])
  const [, setVariantList] = useState<productConfg[]>([])
  const [, setFoodVariantList] = useState<productConfgFood[]>([])

  const [size, setsize] = useState('')
  const [sizeid, setsizeid] = useState(0)
  const [VariantCategory, setVariantCategory] = useState(3)
  const [color, setcolor] = useState('')
  const [colorid, setcolorid] = useState(0)
  const [quantity, setquantity] = useState('')
  const [ProdOpt, setProdOpt] = useState('')
  const [AddedPrice, setAddedPrice] = useState('')

  const [variantCounter, setVariantCounter] = useState(0)
  const [/*ProductQuantity*/, setProductQuantity] = useState<Number>(0)

  const [customVariantCategories, setCustomVariantCategories] = useState<any[]>([])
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

  const [openStockDialog, setOpenStockDialog] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<productConfg | productConfgFood | null>(null);
  const [stockSucursal, setStockSucursal] = useState([0, 0, 0]);
  const [sucursales, setSucursales] = useState<any[]>([]);

  const theme = useTheme();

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
      const updated = customOptionsList.map((opt, idx) => idx === editingOptionIdx ? newOption : opt)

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
      const updated = customVariantCategories.map((cat, idx) => idx === editingCategoryIdx ? newCategory : cat)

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
    setCustomSelectionType(cat.selectionType)
    setCustomIsRequired(cat.isRequired)
    setCustomIsActive(cat.isActive)
    setCustomOptionsList(cat.opciones)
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

  const handlesetVariantCategoryChange = (event: SelectChangeEvent) => {
    setVariantCategory(Number(event.target.value))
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

  const AddVariantToList = (newVariant: productConfg) => {
    setVariantList(prevValue => [...prevValue, newVariant])
    setValue({
      ...value,
      productConfg: [...value.productConfg, newVariant]
    })
    setVariantCounter(variantCounter + 1)

    // setvariantcantidad(newVariant.quantity + 1)
  }

  const AddFoodVariantToList = (newVariant: productConfgFood) => {
    setFoodVariantList(prevValue => [...prevValue, newVariant])
    setValue({
      ...value,
      productConfgFood: [...value.productConfgFood, newVariant]
    })
    setVariantCounter(variantCounter + 1)

    // setvariantcantidad(newVariant.quantity + 1)
  }

  const GetDropDownsInfo = async () => {
    try {
      const sizes = await GetProductsSizes()
      const colors = await GetProductsColors()
      const etiquetasResponse = await GetEtiquetas()

      setProductSizes(sizes || [])
      setProductColors(colors || [])
      setEtiquetas(Array.isArray(etiquetasResponse) ? etiquetasResponse : [])
    } catch (error) {
      console.error('Error cargando dropdown info:', error);
    }
  }

  useEffect(() => {
    if (DataRequest.data) {
      setvalorCategory(DataRequest.data)

      // Al entrar desde la lista, se respeta la categoria enviada por URL o la ultima guardada.
      const storedCategoryId = localStorage.getItem(PRODUCTOS_CATEGORY_STORAGE_KEY)
      const preferredCategoryId = Number(categoryIdParam || storedCategoryId || DataRequest.data[0]?.id || 0)
      const categoryExists = DataRequest.data.some((category: CategoriaTypes) => Number(category.id) === preferredCategoryId)
      const initialCatId = categoryExists ? preferredCategoryId : Number(DataRequest.data[0]?.id || 0)

      setSelectedCategories(prev => (prev.length > 0 ? prev : (initialCatId > 0 ? [initialCatId] : [])))

      setValue(prev => ({
        ...prev,
        categoryId: initialCatId,
        categorias: prev.categorias && prev.categorias.length > 0 ? prev.categorias : (initialCatId > 0 ? [initialCatId] : [])
      }))
    }
  }, [DataRequest.data, categoryIdParam])

  const getProductosUrl = (categoryId?: number | string | null) => {
    // Devuelve a la lista con categoryId para que la tabla recargue en esa misma categoria.
    const localizedUrl = getLocalizedUrl(`Shopping/Productos`, locale as Locale)
    const normalizedCategoryId = Number(categoryId || 0)

    return normalizedCategoryId > 0 ? `${localizedUrl}?categoryId=${normalizedCategoryId}` : localizedUrl
  }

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
    etiquetaId: null,
    nombreCategoria: '',
    nombreEstados: '',
    Nombre: '',
    unidad_medida: '',
    uom: '',
    incrementoCantidad: '',
    categorias: [1],
    status: [{ ID: 0, nombre: 'Published' }],
    imagenUrl: '',
    purchasePrice: 0,
    variantCategory: 0,
    productConfg: [],
    productConfgFood: []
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
    uom: data.uom,
    incrementoCantidad: data.incrementoCantidad,

    itbis: data.itbis,
    etiquetaId: data.etiquetaId,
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

  const primaryCategoryId = Number(
    value?.categoryId ||
    categoryIdParam ||
    (typeof window !== 'undefined' ? localStorage.getItem(PRODUCTOS_CATEGORY_STORAGE_KEY) : null) ||
    valorCategory[0]?.id ||
    0
  )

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
    switch (Number(VariantCategory)) {
      case 1: {
        setValue(prev => {
          const totalQty = (prev.productConfg || []).reduce((sum, product) => sum + (product.quantity || 0), 0);

          setProductQuantity(totalQty);

          return { ...prev, quantity: totalQty };
        });
        break;
      }

      case 2: {
        setValue(prev => {
          const totalQty = (prev.productConfgFood || []).reduce((sum, product) => sum + (product.quantity || 0), 0);

          setProductQuantity(totalQty);

          return { ...prev, quantity: totalQty };
        });
        break;
      }

      case 3:

      case 4: {
        const totalQty = customVariantCategories.reduce((sum, cat) => {
          const catSum = (cat.opciones || []).reduce((s: number, opt: any) => s + (Number(opt.quantity) || 0), 0)

          return sum + catSum
        }, 0)

        setValue(prev => ({ ...prev, quantity: totalQty }))
        setProductQuantity(totalQty)
        break;
      }

      default: {
        setValue(prev => ({ ...prev, quantity: 0 }))
        setProductQuantity(0)
        break;
      }
    }

  }, [value.productConfg, value?.productConfgFood, VariantCategory, customVariantCategories])

  const loadSucursales = async () => {
    try {
      const params = {
        rnc: valor.rnc,
        status: 'ACT'
      };

      const response = await GetSucursales(params);
      const principal = { empresaid: valor.empresaId, nombre: 'Principal' };

      if (Array.isArray(response)) {
        const hasPrincipal = response.some((s: any) => s.empresaid === valor.empresaId);
        const allSucursales = hasPrincipal ? response : [principal, ...response];

        setSucursales(allSucursales);
      } else {
        setSucursales([principal]);
      }
    } catch (error) {
      setSucursales([{ empresaid: valor.empresaId, nombre: 'Principal' }]);
    }
  };

  // useEffect(() => {

  // }, [value?.productConfg])

  const handleDeleteClick = (id: any) => {
    setVariantList(prevValue => prevValue.filter((row) => row.config_id !== id))
    setValue({
      ...value,
      productConfg: value.productConfg.filter((row) => row.config_id !== id)
    })

  };

  const handleDeleteFoodClick = (id: any) => {
    setFoodVariantList(prevValue => prevValue.filter((row) => row.config_id !== id))
    setValue({
      ...value,
      productConfgFood: value.productConfgFood.filter((row) => row.config_id !== id)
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
      headerName: 'Acciones',
      width: 220,
      renderCell: (params: any) => (
        <>
          <Button
            variant="text"
            size="small"
            onClick={() => {
              setSelectedVariant(params.row)

              const initialStock = sucursales.length > 0
                ? sucursales.map(s => {
                  const existing = params.row.sucursalesStock?.find((ss: any) => ss.empresaid === s.empresaid);

                  return existing ? existing.cantidad : 0;
                })
                : [params.row.quantity || 0];

              setStockSucursal(initialStock);
              setOpenStockDialog(true);
            }}
            startIcon={<Inventory2OutlinedIcon sx={{ color: theme.palette.primary.main, mr: 0.5 }} />}
          >
            Gestionar Stock
          </Button>
          <IconButton
            onClick={() => handleDeleteClick(params.row.config_id)}
            color="secondary"
            aria-label="delete"
            sx={{ ml: 1 }}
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
      field: 'stock',
      headerName: 'Stock',
      width: 100,
      renderCell: (params: any) => (
        <Button
          variant="outlined"
          size="small"
          startIcon={<Inventory2OutlinedIcon />}
          onClick={() => {
            setSelectedVariant(params.row);

            const initialStock = sucursales.length > 0
              ? sucursales.map(s => {
                const existing = params.row.sucursalesStock?.find((ss: any) => ss.empresaid === s.empresaid);

                return existing ? existing.cantidad : 0;
              })
              : [params.row.quantity || 0];

            setStockSucursal(initialStock);
            setOpenStockDialog(true);
          }}
          sx={{ fontSize: '0.75rem', px: 1 }}
        >
          Gestionar
        </Button>
      ),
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

  // funcion para guardar el producto
  const GuardarProducto = async (params: ProductosTypes2) => {
    const showAlert = (severity: 'info' | 'error' | 'success', message: string, duration = 10000) => {
      setAlert({ severity, message });
      setTimeout(() => setAlert(null), duration);
    };

    try {
      showAlert('info', 'Guardando producto...');

      if (!value?.nombre) {
        return showAlert('error', 'Por favor escriba el nombre del producto');
      }

      if (!value?.precio || value.precio === 0) {
        return showAlert('error', 'Por favor digite el precio del producto');
      }

      if (!value?.quantity) {
        return showAlert('error', 'Por favor digite la cantidad del producto');
      }

      if (value?.uom === 'UND') {
        if (value.incrementoCantidad !== '' && value.incrementoCantidad !== null && value.incrementoCantidad !== undefined && Number(value.incrementoCantidad) % 1 !== 0) {
          return showAlert('error', 'Para la unidad de medida "UND", los incrementos deben ser números enteros (sin decimales)');
        }
        if (value.quantity && Number(value.quantity) % 1 !== 0) {
          return showAlert('error', 'Para la unidad de medida "UND", la cantidad debe ser un número entero (sin decimales)');
        }
      }

      if (selectedCategories.length === 0 && (!value?.categoryId || value.categoryId === 0)) {
        return showAlert('error', 'Por favor seleccione al menos una categoría');
      }

      if (imageFiles.length === 0) {
        return showAlert('error', 'Por favor seleccione una imagen');
      }

      if (imageFiles.length > 10) {
        return showAlert('error', 'Máximo 10 imágenes por producto');
      }

      const getPlainTextFromEditor = (editorState: EditorState): string => {
        const content = convertToRaw(editorState.getCurrentContent());

        return content.blocks.map(block => block.text).join('\n');
      };

      const descripcionTexto = descriptionValue ? getPlainTextFromEditor(descriptionValue) : '';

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


      const sucursalesConStock: Array<{ empresaid: number, cantidad: number, nombre: string }> = [];

      if (Number(VariantCategory) === 1) {
        value.productConfg.forEach(variant => {
          if (variant.sucursalesStock && variant.sucursalesStock.length > 0) {
            variant.sucursalesStock.forEach((sucursalStock) => {
              if (sucursalStock.cantidad > 0) {

                const existingSucursal = sucursalesConStock.find(s => s.empresaid === sucursalStock.empresaid);

                if (existingSucursal) {

                  existingSucursal.cantidad += sucursalStock.cantidad;
                } else {

                  sucursalesConStock.push({
                    empresaid: sucursalStock.empresaid,
                    cantidad: sucursalStock.cantidad,
                    nombre: sucursalStock.nombre
                  });
                }
              }
            });
          }
        });
      }


      else if (Number(VariantCategory) === 2) {
        value.productConfgFood.forEach(variant => {
          if (variant.sucursalesStock && variant.sucursalesStock.length > 0) {
            variant.sucursalesStock.forEach((sucursalStock) => {
              if (sucursalStock.cantidad > 0) {
                const existingSucursal = sucursalesConStock.find(s => s.empresaid === sucursalStock.empresaid);

                if (existingSucursal) {
                  existingSucursal.cantidad += sucursalStock.cantidad;
                } else {
                  sucursalesConStock.push({
                    empresaid: sucursalStock.empresaid,
                    cantidad: sucursalStock.cantidad,
                    nombre: sucursalStock.nombre
                  });
                }
              }
            });
          }
        });
      }


      if (sucursalesConStock.length === 0) {
        sucursalesConStock.push({
          empresaid: valor.empresaId,
          cantidad: value.quantity,
          nombre: 'Principal'
        });
      }

      let sucessCount = 0;
      let errorCount = 0;

      for (const sucursal of sucursalesConStock) {
        try {
          const primaryCatId = primaryCategoryId > 0 ? primaryCategoryId : (selectedCategories[0] || value.categoryId || 0);
          const finalCatList = [...selectedCategories];

          if (primaryCatId > 0 && !finalCatList.includes(primaryCatId)) {
            finalCatList.unshift(primaryCatId);
          }

          const newParams: ProductosTypes2 = {
            ...params,
            empresaid: sucursal.empresaid,
            nombre: value.nombre,
            descripcion: descripcionTexto,
            categoryId: primaryCatId,
            categorias: finalCatList.length > 0 ? finalCatList : (primaryCatId > 0 ? [primaryCatId] : []),
            stock: value.stock,
            sku: value.sku,
            precio: value.precio,
            quantity: sucursal.cantidad,
            estadoId: value.estadoId,
            code: value.code || '1',
            itbis: value.itbis !== undefined && value.itbis !== null ? Number(value.itbis) : 0,
            etiquetaId: value.etiquetaId ?? null,
            uom: value.uom || null,
            incrementoCantidad:
              value.incrementoCantidad !== undefined && value.incrementoCantidad !== null && value.incrementoCantidad !== ''
                ? Number(value.incrementoCantidad)
                : null,
            variantCategory: Number(VariantCategory),
            productConfg: value.productConfg.map(v => ({ ...v, config_id: 0 })),
            productConfgFood: value.productConfgFood.map(v => ({ ...v, config_id: 0 })),
            purchasePrice: value.purchasePrice,
            imagenUrl: uploadedInfos[0]?.imageUrl || '',
            productImages: uploadedInfos.map(img => ({
              ...img,
              empresaid: sucursal.empresaid
            })),
            VariantesCategorias: Number(VariantCategory) === 4
              ? customVariantCategories.map(cat => ({
                name: cat.name,
                selectionType: cat.selectionType,
                isRequired: cat.isRequired,
                isActive: cat.isActive,
                opciones: cat.opciones.map((opt: any, index: number) => ({
                  name: opt.name,
                  additionalPrice: Number(opt.additionalPrice) || 0,
                  quantity: Number(opt.quantity) || 0,
                  isActive: opt.isActive !== undefined ? (opt.isActive === true || opt.isActive === 'true' || opt.isActive === 1 || opt.isActive === '1') : true,
                  sortOrder: opt.sortOrder !== undefined ? opt.sortOrder : index
                }))
              }))
              : []
          };


          const res = await InsertProducts(newParams);

          if (res) {
            sucessCount++;
          } else {
            errorCount++;
          }
        } catch (error) {
          errorCount++;

        }
      }

      // Mostrar resultado final
      if (sucessCount > 0 && errorCount === 0) {
        showAlert('success', `Producto guardado correctamente en ${sucessCount} sucursal(es)`, 800);

        // Guarda la categoria del producto creado antes de regresar a la lista.
        localStorage.setItem(PRODUCTOS_CATEGORY_STORAGE_KEY, String(value.categoryId))
        setTimeout(() => {
          router.push(getProductosUrl(value.categoryId));
        }, 800);
      } else if (sucessCount > 0 && errorCount > 0) {
        showAlert('error', `Producto guardado en ${sucessCount} sucursal(es), pero falló en ${errorCount}`, 800);
      } else {
        showAlert('error', 'Error al guardar el producto en todas las sucursales', 800);
      }

    } catch (error) {
      showAlert('error', 'Error inesperado al guardar el producto');
    }
  };

  const Descartar = async () => {
    router.push(getProductosUrl(value.categoryId || categoryIdParam || localStorage.getItem(PRODUCTOS_CATEGORY_STORAGE_KEY)))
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

  const dropImage = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files || [])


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

  const removeImageAt = (idx: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== imagePreviews.length - imageFiles.length))
    setImagePreviews(prev => prev.filter((_, i) => i !== idx))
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
            {alert.message}
          </Alert>
        </div>
      )}{' '}
      <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
        <h1>{TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.AñadirNuevoProducto}</h1>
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
                      disabled={Number(VariantCategory) !== 3}
                      className='is-[260px]'
                      placeholder='Cantidad'
                      label={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.QTY}
                      value={value?.quantity}
                      onChange={(e) => {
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
                      onChange={e => {
                        const inputValue = e.target.value;

                        // Esta Regex elimina todo lo que NO sea un número (0-9) o un guion (-)
                        const soloNumerosYGuion = inputValue.replace(/[^0-9-]/g, '');

                        setValue({ ...value, code: soloNumerosYGuion });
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
                      className='is-[260px]'
                      placeholder='0123-4567'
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
            onDrop={dropImage}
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
      <Grid item xs={12} sm={4} md={5} lg={5}>
        <Card style={{ minHeight: '600px', position: 'relative', paddingBottom: '20px' }}>
          <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.variants}>

          </CardHeader>
          <Grid item xs={12} style={{
            display: 'flex', alignItems: 'start', justifyContent: 'end',
            position: 'absolute', top: 15, right: 20
          }}>
            <FormControl sx={{ m: 1, minWidth: 120 }} size='small'>
              <InputLabel id='demo-select-small-label'>Categoria</InputLabel>
              <Select
                labelId='demo-select-small-label'
                id='demo-select-small'
                value={String(VariantCategory) /*value?.productConfg.size*/}
                label='Tamaño'
                onChange={handlesetVariantCategoryChange}
              >
                <MenuItem value={3}>
                  Ninguna
                </MenuItem>
                {/* <MenuItem value={1}>
                    Ropa
                  </MenuItem>
                  <MenuItem value={2}>
                    Comida
                  </MenuItem> */}
                <MenuItem value={4}>
                  Personalizada
                </MenuItem>
                {/* <MenuItem value={2}>
                    chaqueta
                  </MenuItem> */}
                {/*productSizes.map(ps => (
                      <MenuItem key={ps.size_id} value={ps.size}>
                        {ps.size}
                      </MenuItem>
                    ))*/}
              </Select>
            </FormControl>
          </Grid>
          {
            VariantCategory.toString() === '' &&
            <Alert severity='error' style={{ margin: 20 }}>
              Para Continuar debe selecionar una categoria para Variantes
            </Alert>
          }
          {
            Number(VariantCategory) === 3 &&
            <Alert severity='info' style={{ margin: 20 }}>
              Se ha liberado cantidad para digitarla manualmente
            </Alert>
          }
          {Number(VariantCategory) === 1 &&
            <CardContent>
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
                <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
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
                    <Button
                      variant='contained'
                      size='small'
                      onClick={() => {
                        if (size == '' || color == '') {
                          setAlert({ severity: 'error', message: 'Por favor de Poner todos los datos de las variantes' })
                          setTimeout(() => {
                            setAlert(null)
                          }, 8000)
                        } else {
                          AddVariantToList({
                            config_id: variantCounter,
                            size: size,
                            sizeid: sizeid,
                            color: color,
                            colorid: colorid,
                            quantity: 0,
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
          {Number(VariantCategory) === 2 &&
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
          {Number(VariantCategory) === 4 && (
            <CardContent>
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
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label='Nombre de la Opción'
                      value={customOptionName}
                      onChange={e => setCustomOptionName(e.target.value)}
                      size='small'
                      placeholder='Ej. Queso Extra'
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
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
                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      type='number'
                      label='Cantidad'
                      value={customOptionQuantity}
                      onChange={e => setCustomOptionQuantity(e.target.value)}
                      size='small'
                      placeholder='0'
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
                          setCustomOptionQuantity('')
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
                          {opt.name} {opt.additionalPrice > 0 ? `(+$${opt.additionalPrice.toFixed(2)})` : ''} {opt.quantity !== undefined && opt.quantity !== null ? `(Cant: ${opt.quantity})` : ''} {!opt.isActive ? ' - [Inactivo]' : ''}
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
                            <Chip size='small' label={cat.selectionType === 'single' ? 'Simple' : 'Múltiple'} color='primary' variant='outlined' />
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
                        {cat.opciones.map((opt: any, optIdx: number) => (
                          <Chip
                            key={optIdx}
                            size='small'
                            label={`${opt.name} ${opt.additionalPrice > 0 ? `(+$${opt.additionalPrice.toFixed(2)})` : ''} ${opt.quantity !== undefined && opt.quantity !== null ? `(Cant: ${opt.quantity})` : ''}`}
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
    </Grid>
      {
    openStockDialog && (
      <Dialog open={openStockDialog} onClose={() => setOpenStockDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 600, fontSize: 24, pb: 1 }}>
          Gestionar Stock
        </DialogTitle>
        <DialogContent>
          {selectedVariant && (
            <Box mb={3} mt={1}>
              <Typography component="span" sx={{ color: theme.palette.text.secondary, fontWeight: 500, fontSize: 16 }}>
                Variante:
              </Typography>
              <Typography component="span" sx={{ fontWeight: 700, color: theme.palette.text.primary, fontSize: 16, ml: 1 }}>
                {('size' in selectedVariant && 'color' in selectedVariant)
                  ? `${selectedVariant.size} / ${selectedVariant.color}`
                  : ('productOption' in selectedVariant)
                    ? selectedVariant.productOption
                    : 'Variante'
                }
              </Typography>
            </Box>
          )}
          <Box display="flex" flexDirection="column" gap={4} minWidth={350}>
            {sucursales.map((sucursal, idx) => (
              <Box key={idx} display="flex" alignItems="center" justifyContent="space-between" gap={3}>
                <Typography sx={{ fontSize: 16, minWidth: 90, color: theme.palette.text.primary }}>{sucursal.nombre || `Sucursal ${idx + 1}`}</Typography>
                <TextField
                  label="Cantidad"
                  type="number"
                  value={stockSucursal[idx] || 0}
                  onChange={e => {
                    const val = Number(e.target.value);
                    const newArr = [...stockSucursal];

                    newArr[idx] = isNaN(val) ? 0 : val;
                    setStockSucursal(newArr);
                  }}
                  size="small"
                  sx={{ width: 140 }}
                />
              </Box>
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 3, pt: 2 }}>
          <Button onClick={() => setOpenStockDialog(false)} color="secondary" variant="outlined" sx={{ minWidth: 120 }}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              if (selectedVariant) {
                const total = stockSucursal.reduce((a, b) => a + b, 0);


                const sucursalesConStock: SucursalStock[] = sucursales
                  .map((sucursal, idx) => ({
                    empresaid: sucursal.empresaid,
                    nombre: sucursal.nombre,
                    cantidad: stockSucursal[idx] || 0
                  }))
                  .filter(s => s.cantidad > 0);


                if (Number(VariantCategory) === 1) {

                  const updated = value.productConfg.map(v =>
                    v.config_id === selectedVariant.config_id
                      ? {
                        ...v,
                        quantity: total,
                        sucursalesStock: sucursalesConStock
                      }
                      : v
                  );

                  setValue({ ...value, productConfg: updated });
                } else if (Number(VariantCategory) === 2) {
                  // Variantes de comida
                  const updated = value.productConfgFood.map(v =>
                    v.config_id === selectedVariant.config_id
                      ? {
                        ...v,
                        quantity: total,
                        sucursalesStock: sucursalesConStock
                      }
                      : v
                  );

                  setValue({ ...value, productConfgFood: updated });
                }

                setOpenStockDialog(false);
              }
            }}
            variant="contained"
            sx={{ minWidth: 120 }}
          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    )
  }
    </div >
  )
}

export default AddProductos
