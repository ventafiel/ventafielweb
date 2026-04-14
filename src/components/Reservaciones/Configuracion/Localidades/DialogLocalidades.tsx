'use client'

// React Imports

// MUI Imports
import Button from '@mui/material/Button'

import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'

// Style Imports
import { Box, Divider, Drawer, IconButton, Typography } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'
import { useEffect, useMemo, useState } from 'react'
import { CreateLocalidad, UpdateLocalidad } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'
import { useDropzone } from 'react-dropzone'

type ArticulosType = {
  Nombre: string
  Img_url: string
  Price: number
  Enable_Precio: boolean
}

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: ZonaType
  title: string
  onRefresh?: () => Promise<void> | void
}

const DialogCrearRestaurante = ({ open, setOpen, data, title, onRefresh }: RoleDialogProps) => {
  const { setCurrentStep } = useTour()
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (open && data == undefined) {
      setCurrentStep(17)
    } else if (open) {
      setCurrentStep(0)
    }
  })

  const params = useParams()
  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  const initialData = useMemo<ArticulosType>(() => ({
    Nombre: data?.Nombre || '',
    Img_url: data?.IMG_url || '',
    Price: data?.Precio || 0,
    Enable_Precio: data?.Enable_Precio || false
  }), [data])

  const [formData, setFormData] = useState<ArticulosType>(initialData)
  const [imagePreview, setImagePreview] = useState<string | null>(initialData.Img_url || null)

  useEffect(() => {
    setFormData(initialData)
    setImagePreview(initialData.Img_url || null)
  }, [open, data, initialData])

  // Nueva función para subir archivo
  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();

    formData.append('file', file);

    try {
      const resp = await fetch('/api/Empresa', {
        body: formData,
        method: 'POST'
      });

      if (!resp.ok) {
        throw new Error(`HTTP error! Status: ${resp.status}`);
      }

      const res = await resp.json();
      const { url } = res;

      if (url) {
        return url;
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }


    return "";
  };

  const handleCreate = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)

    let imgUrl = formData.Img_url;

    // Si hay imagen seleccionada, súbela antes de crear/actualizar
    if (selectedImages.length > 0) {
      imgUrl = await uploadFile(selectedImages[0]);
    }

    const params = {
      id: data?.ID,
      empresaId: InfoUser.empresaId,
      nombre: formData.Nombre,
      price: formData.Price,
      image: imgUrl
    }


    try {
      if (title != null) {
        await UpdateLocalidad({ ...params, usuarioid: InfoUser.usuarioid })
      } else {
        await CreateLocalidad(params)
      }

      await onRefresh?.()

      setOpen(false)

      if (data == undefined || data == null) {
        setCurrentStep(18)
      } else {
        setCurrentStep(15)
      }
    } finally {
      setIsSubmitting(false)
    }

    //location.reload()
  }

  const handleClose = () => {
    setOpen(false)

    //location.reload()

    if (data == undefined || data == null) {
      setCurrentStep(18)
    } else {
      setCurrentStep(0)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    await handleCreate()
    setFormData(initialData)
  }

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      setSelectedImages([file]);
      const reader = new FileReader();

      reader.onload = () => {
        setImagePreview(reader.result as string);
      };

      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    multiple: false
  });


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
        <Typography variant='h5'>{title || 'Crear Zona'}</Typography>
        <IconButton onClick={handleClose}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div className={data == undefined || data == null ? 'step-18' : 'step-15'}>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          <CustomTextField
            label={'Nombre'} //TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.nombre}
            variant='outlined'
            fullWidth
            placeholder='Localizacion'
            value={formData.Nombre}
            onChange={e => setFormData({ ...formData, Nombre: e.target.value })}
          />

          {/* <CustomTextField
                  label={'Imagen'}//TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo}
                  variant='outlined'
                  type={'file'}
                  fullWidth
                  placeholder=''
                  value={formData.Img_url}
                  onChange={e => setFormData({...formData, Img_url: e.target.value})}
                /> */}

          <CustomTextField
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio}
            variant='outlined'
            type='text'
            fullWidth
            placeholder='$0'
            value={formatNumberInput(formData.Price)}
            onChange={e => setFormData({ ...formData, Price: parseNumberInput(e.target.value) })}
          />

          <Box className="flex flex-col items-center gap-4">
            <Typography variant="h6" className="text-center">
            </Typography>

            <Box
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors min-h-[255px] w-full flex flex-col items-center justify-center ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                }`}
            >
              <input {...getInputProps()} />

              {imagePreview ? (
                <Box className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-w-full max-h-32 object-contain rounded"

                  />
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImagePreview(null);
                      setSelectedImages([]);
                    }}
                    className="mt-2"
                  >
                    Remover
                  </Button>
                </Box>
              ) : (
                <Box className="flex flex-col items-center gap-2">
                  <Box className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                    <i className="tabler-upload text-gray-400 text-xl" />
                  </Box>
                  <Typography variant="body2" className="text-gray-600">
                    {isDragActive ? 'Suelta la imagen aquí' : 'Arrastra una imagen o haz clic'}
                  </Typography>
                  <Button variant="outlined" size="small">
                    Buscar Archivo
                  </Button>
                </Box>
              )}
            </Box>
          </Box>

          <div className='flex items-center justify-center gap-4'>
            <Button variant='tonal' color='error' type='reset' onClick={() => handleClose()}>
              {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
            </Button>
            <Button variant='contained' type='submit' disabled={isSubmitting}>
              {TraduccionPages(params).Compras.CategoriaDrawer.add}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default DialogCrearRestaurante
