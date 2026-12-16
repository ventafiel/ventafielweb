'use client'
import Typography from '@mui/material/Typography'
import { useState, useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import type { Breakpoint } from '@mui/material'
import {
  Avatar,

  // ClickAwayListener,
  // Fade,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,

  // Paper,
  // Popper,
  Switch
} from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify'

import classNames from 'classnames'
import DialogCloseButton from '@components/utils/DialogCloseButton'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'
import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'
import { InsertOffert, UpdateOffert } from '@/libs/OffersApi/ofertaRequest'
import { useTour } from '@reactour/tour'
import { validateContentImage } from '@/utils/imageValidation'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type FileProp = {
  name: string
  type: string
  size: number
}

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: (type: number) => void
  data?: OfertaItemsType
  typeId: number
}

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, data, typeId }: PropCreate) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && typeId == 0 && currentStep < 2) {
      setCurrentStep(2)
    }
  }, [open])

  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  const { usuarioid } = JSON.parse(localStorage.getItem('Values')!)

  const [itemsSelected, setItemsSelected] = useState<OfertaItemsType[]>([])

  const [nombre, setNombre] = useState<string>('')

  const [checked, setChecked] = useState(false)
  const [categoriaId, setCategoriaId] = useState<string>('')
  const [initDate, setInitDate] = useState<Date | null | undefined>(null)
  const [endDate, setEndDate] = useState<Date | null | undefined>(null)
  const [descripcion, setDescripcion] = useState<string>('')
  const [img, setImg] = useState<string>('')
  const [img2, setImg2] = useState<string>('')

  useEffect(() => {
    setNombre(...[String(data ? data.nombre : '')])
    setCategoriaId(...[String(data ? data.categoriaid : '')])
    setInitDate(...[data ? data.fecha_inicio : null])
    setEndDate(...[data ? data.fecha_fin : null])
    setDescripcion(...[String(data ? data.descripcion : '')])
    setImg(...[String(data ? data.img1 : '')])
    setImg2(...[String(data ? data.img2 : '')])
    setTipoContentido(data ? (data.img2 || typeId == 0 ? 'youtube' : 'onlyImage') : 'youtube')

    // setTipoContentido(...[String(data ? data.img2 : '')])

    setChecked(false)

    GetOffertas(empresaId).then(response => {
      const data = response

      setItemsSelected(data)
    })
  }, [data, empresaId, typeId, open])

  const [fullWidth] = useState<boolean>(true)
  const [maxWidth] = useState<Breakpoint>('md')
  const [UpFile, SetUpFile] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [tipoContentido, setTipoContentido] = useState<'youtube' | 'onlyImage'>('youtube')
  const [isEdited, setIsEdited] = useState<boolean>(false)

  const Title = typeId == 0 ? 'Crear Contenido' : 'Editar Contenido'

  useEffect(() => {
    GetOffertas(empresaId).then(response => {
      const data = response

      setItemsSelected(data)
    })
  }, [])

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 50000000,
    accept: {
      'image/webp': ['.webp'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    onDrop: async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]

      if (!file) return

      try {
        await validateContentImage(file)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'No se pudo validar la imagen.')

        return
      }

      if (typeId == 1) {

        setTipoContentido(img.length > 0 && tipoContentido != 'onlyImage' ? 'youtube' : 'onlyImage')
      } else {
        setTipoContentido(img.length > 0 ? 'youtube' : 'onlyImage')
      }

      // setTipoContentido(img.length > 0 ? 'youtube' : 'onlyImage')

      setFiles([Object.assign(file)])
      setIsEdited(true)
      SetUpFile('none')
    },
    onDropRejected: () => {
      setIsEdited(false)

      toast.error('Sube una imagen JPG, PNG o WebP de máximo 50 MB.', {
        autoClose: 3000
      })
    }
  })

  const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
    } else {
      return <i className='tabler-file-description' />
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

  const handleRemoveFile = (file: FileProp) => {
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)

    setFiles([...filtered])
    SetUpFile('')
    setTipoContentido('youtube')
  }

  const handleRemoveAllFiles = () => {
    if (img && tipoContentido == 'onlyImage' && typeId == 1) {
      setImg('')
    }

    setTipoContentido('youtube')
    SetUpFile('')
    setFiles([])

    if (typeId == 0) {
      setTipoContentido('youtube')
    }

  }

  const handlerVision = (event: any) => async () => {
    event.preventDefault()
    SetUpFile('none')

    await UploadFile()
  }

  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInitDate(null)
    setEndDate(null)
    setChecked(event.target.checked)
  }

  const UploadFile = async () => {
    if (files.length > 0 && files.length == 1 && isEdited) {
      const file = files[0]

      const formulario = new FormData()

      formulario.append('file', file)

      const resp = await fetch(imageUploadRoutes.Empresa, {
        body: formulario,
        method: 'POST'
      })

      const res = await resp.json()
      const { url } = res

      return url

      //TODO: guardar la imagen url en la base de datos
    }
  }

  const cleanData = () => {
    setNombre('')
    setCategoriaId('')
    setDescripcion('')
    setInitDate(null)
    setEndDate(null)
    setImg('')
    handleRemoveAllFiles()

    if (typeId == 0) {
      setImg('')
      setImg2('')
    }

    handleRemoveAllFiles()
  }

  /*
    const handleCloseUpdate = async () => {
      const imgData = await UploadFile()
  
      if (tipoContentido == 'youtube') {
        setImg2(imgData!)
      } else {
        setImg(imgData!)
      }
  
      const request = {
        id: data?.id,
        empresaid: empresaId,
        nombre: nombre,
        categoriaid: Number(categoriaId),
        descripcion: descripcion,
        fecha_inicio: initDate,
        fecha_fin: endDate,
        img1: tipoContentido == 'youtube' ? img : imgData,
        img2: tipoContentido == 'youtube' ? imgData : '',
        estado: 'INA'
      }
  
      console.log('request ', request)
  
      if (typeId == 0) {
        await InsertOffert(request)
      } else {
        await UpdateOffert(request)
      }
  
      cleanData()
      onCloseUpdate(typeId)
  
      if (typeId == 0) {
        setCurrentStep(8)
      } else {
        setCurrentStep(22)
      }
    }*/

  const handlePostCloseUpdate = async () => {
    const imgData = await UploadFile()

    let finalImg1 = img
    let finalImg2 = img2

    // Solo actualizar las imágenes si se subió un archivo nuevo
    if (imgData) {
      if (tipoContentido == 'youtube') {
        finalImg2 = imgData
      } else {
        finalImg1 = imgData
      }
    } else {
      // Si no se subió archivo nuevo, mantener las imágenes existentes
      finalImg1 = img || data?.img1 || ''
      finalImg2 = img2 || data?.img2 || ''
    }

    const request = {
      id: data?.id,
      empresaid: empresaId,
      nombre: nombre,
      usuarioid: usuarioid,
      categoriaid: Number(categoriaId),
      descripcion: descripcion,
      fecha_inicio: initDate,
      fecha_fin: endDate,
      img1: finalImg1,
      img2: finalImg2,
      estado: 'ACT'
    }

    if (typeId == 0) {
      await InsertOffert(request)
    } else {
      await UpdateOffert(request)
    }

    cleanData()
    onCloseUpdate(typeId)

    if (typeId == 0) {
      setCurrentStep(8)
    } else {
      setCurrentStep(22)
    }
  }

  const handleClose = () => {
    onClose()
    handleRemoveAllFiles()

    if (typeId == 0) {
      setCurrentStep(8)
    } else {
      setCurrentStep(22)
    }
  }

  console.log('tipoContentido: ', tipoContentido, 'img2: ', img2, 'img:', img)

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            {Title}
          </Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent className='step-3'>
          <CardContent>
            <Grid container spacing={2} display='flex' justifyContent='center' alignItems='center'>
              {/* Modificado: Agregado spacing={2} para espaciado uniforme entre campos */}
              <Grid container spacing={2} xs={12} sm={12} md={12} lg={12}>
                {/* Modificado: Cambiado a xs={12} md={6} y agregado fullWidth para ajustar al ancho del dialog */}
                <Grid item xs={12} md={6}>
                  <Typography>Nombre Contenido</Typography>
                  <CustomTextField fullWidth value={nombre} onChange={e => setNombre(e.target.value)} />
                </Grid>

                {/* Modificado: Cambiado a xs={12} md={6} para ajustar al ancho del dialog */}
                <Grid item xs={12} md={6}>
                  <Typography>Reglones</Typography>
                  <CustomTextField
                    select
                    fullWidth
                    id='select-plan'
                    className='step-4'
                    value={categoriaId}
                    placeholder='Selecciona una categoria'
                    onChange={e => setCategoriaId(e.target.value)}
                    SelectProps={{ displayEmpty: true }}
                  >
                    {itemsSelected.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={12}>
                  <FormControlLabel
                    className='step-5'
                    control={<Switch checked={checked} onChange={handleChangeCheck} />}
                    label='Programar contenido'
                  />
                </Grid>

                {checked && (
                  <>
                    {/* Modificado: Cambiado a xs={12} md={6} y eliminada clase is-[300px] para ajustar al ancho del dialog */}
                    <Grid item xs={12} md={6}>
                      <Typography>Fecha de Inicio</Typography>
                      <AppReactDatepicker
                        boxProps={{ className: 'is-full' }}
                        selected={initDate}
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        onChange={(date: Date) => setInitDate(date)}
                        customInput={<CustomTextField fullWidth />}
                      />
                    </Grid>

                    {/* Modificado: Cambiado a xs={12} md={6} y eliminada clase is-[300px] para ajustar al ancho del dialog */}
                    <Grid item xs={12} md={6}>
                      <Typography>Fecha de Fin</Typography>
                      <AppReactDatepicker
                        boxProps={{ className: 'is-full' }}
                        selected={endDate}
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        onChange={(date: Date) => setEndDate(date)}
                        customInput={<CustomTextField fullWidth />}
                      />
                    </Grid>
                  </>
                )}
              </Grid>

              {/* Modificado: Cambiado a xs={12}, agregado fullWidth y eliminada clase is-[700px] para ajustar al ancho del dialog */}
              <Grid item xs={12}>
                <Typography>Descripción</Typography>
                <CustomTextField
                  rows={4}
                  multiline
                  fullWidth
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  defaultValue=''
                  id='textarea-outlined-static'
                />
              </Grid>

              <Grid
                container
                spacing={0}
                display='flex'
                justifyContent='center'
                alignItems='center'
                marginTop={'20px'}
                style={{ border: '1px dashed #e0e0e0', padding: '20px', width: '100%' }}
              >
                <Grid
                  item
                  xs={12}
                  md={4}
                  className='step-6'
                  display='flex'
                  flexDirection='column'
                  justifyContent='center'
                  alignContent='center'
                  textAlign='center'
                  alignItems='center'
                  marginTop={'20px'}
                >
                  {UpFile.length == 0 ? (
                    <>
                      <div {...getRootProps({ className: 'dropzone' })}>
                        <input {...getInputProps()} />
                        <div
                          className='flex items-center flex-col'
                          style={{ alignItems: 'center', alignContent: 'center', display: UpFile }}
                        >
                          {tipoContentido == 'youtube' && img2 ? (
                            <img src={String(img2)} alt='Uploaded' width={300} />
                          ) : tipoContentido == 'onlyImage' && img.length > 0 ? (
                            <img src={String(img)} alt='Uploaded' width={300} />
                          ) : (
                            <div className='flex items-center flex-col'>
                              <br />
                              <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                                <i className='tabler-camera-plus' />
                              </Avatar>
                            </div>
                          )}
                          {/* <Avatar variant='rounded' className='mbe-3'>
                            <i className='tabler-camera-plus' />
                          </Avatar> */}
                          <Typography variant='h4' style={{ fontSize: '15px', marginBottom: '10px' }}>
                            Insertar Foto, Video o Link de video de Youtube
                            <a
                              href='/'
                              onClick={e => handlerVision(e)}
                              className='text-textPrimary no-underline'
                            ></a>{' '}
                          </Typography>
                          <Typography variant='body2' color='text.secondary' className='mb-3'>
                            Imagen cuadrada de 1080 x 1080 px (JPG, PNG o WebP).
                          </Typography>
                          <br />
                          <Button
                            onClick={e => {
                              handlerVision(e)
                            }}
                            variant='tonal'
                            style={{ marginBottom: '15px' }}
                          >
                            Buscar Archivo
                          </Button>

                          <br />
                        </div>
                      </div>
                    </>
                  ) : null}
                  {files.length ? (
                    <>
                      <List>{fileList}</List>
                      <div className='buttons'>
                        <Button
                          color='error'
                          className={classNames('min-is-[150px]')}
                          variant='outlined'
                          onClick={handleRemoveAllFiles}
                        >
                          Remove All
                        </Button>
                      </div>
                    </>
                  ) : null}
                  {tipoContentido == 'youtube' ? (
                    <div className='step-7'>
                      <Typography variant='h4' style={{ fontSize: '15px', marginBottom: '10px' }}>
                        Link de Youtube
                      </Typography>
                      <CustomTextField value={img} onChange={e => setImg(e.target.value)} className='is-[300px]' />
                    </div>
                  ) : null}
                </Grid>
              </Grid>

              <Grid
                item
                container
                display='flex'
                justifyContent='center'
                alignItems='center'
                width={'650px'}
                marginTop={'20px'}
                gap={4}
                className='step-8'
              >
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Descartar
                </Button>
                {/*<Button onClick={async () => await handleCloseUpdate()} variant='tonal'>
                  Guardar Oferta
                </Button>*/}
                <Button
                  onClick={async () => {
                    // await UploadFile()
                    await handlePostCloseUpdate()
                  }}
                  variant='tonal'
                >
                  Publicar Oferta
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearOportunidad
