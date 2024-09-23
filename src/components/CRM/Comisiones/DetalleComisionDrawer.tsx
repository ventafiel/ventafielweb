// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'

import { InsertCategory, UpdateCategory, GetAllPrincipalCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import { useTour } from '@reactour/tour'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: any
}

type FormDataType = {
  id: number
  nombre: string
  descripcion: string
  isEnable: any
  isCategoria_principal: any
  categoria_principal: number
}

// Vars

const DetalleComisionDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const { setCurrentStep, currentStep } = useTour()

  console.log(currentStep)

  useEffect(() => {
    if (open && currentStep < 17) {
      setCurrentStep(17)
    }
  }, [open])

  const params = useParams()

  const agregar = TraduccionPages(params).Compras.CategoriaDrawer.tituloAgregar
  const modificar = TraduccionPages(params).Compras.CategoriaDrawer.tituloModificar

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [categorias, setCategorias] = useState<Array<FormDataType>>([])

  const initialData: FormDataType = {
    id: data?.id || 0,
    nombre: data?.nombre || '',
    descripcion: data?.descripcion || '',
    isEnable: data?.isEnable == undefined ? 1 : data?.isEnable,
    isCategoria_principal: data?.isCategoria_principal == undefined ? 0 : data?.isCategoria_principal,
    categoria_principal: data?.categoria_principal || 0
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

  const handleReset = () => {
    setOpen(false)

    if (data == undefined || null) {
      setCurrentStep(19)
    } else {
      setCurrentStep(22)
    }

    setFormData({
      id: 0,
      nombre: '',
      descripcion: '',
      isEnable: 1,
      isCategoria_principal: 0,
      categoria_principal: 0
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      const params = {
        id: formData?.id,
        empresaId: valor.empresaId,
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        isEnable: formData.isEnable === 1,
        isCategoria_principal: formData.isCategoria_principal === 1,
        categoria_principal: formData.categoria_principal
      }

      if (titulo === agregar) {
        await InsertCategory(params)
      } else titulo === modificar

      {
        await UpdateCategory(params)
      }

      setOpen(false)

      if (data == undefined || null) {
        setCurrentStep(19)
      } else {
        setCurrentStep(22)
      }

      setFormData(initialData)
    } catch (error) {
      console.error('Error al enviar el formulario:', error)
    }
  }

  useEffect(() => {
    GetAllPrincipalCategories(valor.empresaId).then(response => {
      if (Array.isArray(response)) {
        setCategorias(response)
      }
    })
    setFormData(initialData)
  }, [open])

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleReset}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 1200 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{titulo}</Typography>
        <IconButton onClick={handleReset}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <>a</>
    </Drawer>
  )
}

export default DetalleComisionDrawer
