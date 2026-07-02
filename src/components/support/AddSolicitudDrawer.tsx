// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

/* import { styled } from '@mui/material/styles'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify' */

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

/* import { Avatar, Grid, List, ListItem } from '@mui/material' */
import type { RequestType, ModuleSelector } from '@/types/apps/Request'
import { InsertSolicitud } from '@/libs/ContactosApi/SolicitudRequestApi'
import { Grid, InputLabel } from '@mui/material'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { EditorState, convertToRaw } from 'draft-js'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'

import { GetModules } from '@/libs/Support/SupportRequests'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: RequestType
  updateTable: () => void
}

/* type FileProp = {
  name: string
  type: string
  size: number
} */

// Vars

const AddCategoryDrawer = ({ open, setOpen, titulo, data, updateTable }: Props) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 5) {
      setCurrentStep(5)
    }
  }, [open])

  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const initialData: RequestType = {
    productCode: data?.productCode || 0,
    serviceTypeId: data?.serviceTypeId || 0,
    cantidad: data?.cantidad || 0,
    comentary: data?.comentary || '',
    reference: '',
    file: []
  }

  // States
  const [formData, setFormData] = useState<RequestType>(initialData)
  const [descriptionValue, setDescriptionValue] = useState(EditorState.createEmpty())
  let descripcion = ''

  const [tipoDeSolicitudOptions] = useState<any[]>([
    { id: 375, value: TraduccionPages(params).Support.soporteWeb },
    { id: 376, value: TraduccionPages(params).Support.APP },
    { id: 377, value: TraduccionPages(params).Support.terminales },
    { id: 378, value: TraduccionPages(params).Support.nuevoDesarrollo }
  ])

  const [productoOptions] = useState<any[]>([
    { id: 32, value: TraduccionPages(params).navigation.Fidelizacion },
    { id: 33, value: TraduccionPages(params).navigation.GiftCard },
    { id: 34, value: TraduccionPages(params).navigation.Sorteo },
    { id: 35, value: TraduccionPages(params).navigation.Ofertas },
    { id: 36, value: TraduccionPages(params).navigation.Compras },
    { id: 37, value: TraduccionPages(params).navigation.Reservaciones },
    { id: 38, value: TraduccionPages(params).navigation.Tickets },
    { id: 39, value: TraduccionPages(params).navigation.Referimientos },
    { id: 40, value: TraduccionPages(params).navigation.Linesacredito },
    { id: 41, value: TraduccionPages(params).navigation.CRMModule },
  ])

  const [moduloOptions, setModuloOptions] = useState<ModuleSelector[]>([])

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    await GetModules().then((response) => {
      const modules = response.map((module: ModuleSelector) => ({
        moduleCode: module.moduleCode,
        moduleName: module.moduleName
      }));

      setModuloOptions(modules);
    });
  }


  /* const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: acceptedFiles => {
      setFormData({ ...formData, file: acceptedFiles.map((file: File) => Object.assign(file)) })
    },
    onDropRejected: () => {
      toast.error('You can only upload 2 files & maximum size of 2 MB.', {
        autoClose: 3000
      })
    }
  }) */

  /* const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return <img width={150} height={120} alt={file.name} src={URL.createObjectURL(file as any)} />
    } else {
      return <i className='tabler-file-description' />
    }
  } */

  /* const handleRemoveFile = (file: FileProp) => {
    const uploadedFiles = formData.file
    const filtered = uploadedFiles?.filter((i: FileProp) => i.name !== file.name)

    setFormData({ ...formData, file: filtered })
  } */

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const descripcionBlock = convertToRaw(descriptionValue.getCurrentContent())

    descripcionBlock.blocks.map(item => {
      descripcion += `${item.text} \n`
    })

    const params = {
      ClientCode: String(valor.clientcode),
      productCode: Number(formData.productCode),
      moduleCode: Number(formData.moduleCode),
      cantidad: Number(formData.cantidad),
      serviceTypeId: Number(formData.serviceTypeId),
      companyCode: String(valor.companycode),
      comentary: String(descripcion),
      status: Boolean(true),
      validate: Boolean(false),
      reference: String(formData.reference),
      contactCode: String(valor.contactCode == "" ? 'C00004028' : valor.contactCode),
      sellerId: String(valor.sellerId),
      file: formData.file,
      userID: String(valor.usuarioid),
    }

    setOpen(false)
    setCurrentStep(10)
    await InsertSolicitud(params)
    setFormData(initialData)
    setDescriptionValue(EditorState.createEmpty())
    updateTable()
  }

  /* const fileList = formData.file?.map((file: FileProp) => (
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
  )) */

  const handleReset = () => {
    setOpen(false)
    setCurrentStep(10)
    setFormData({
      productCode: 0,
      moduleCode: 0,
      serviceTypeId: 0,
      cantidad: 0,
      comentary: '',
      reference: '',
      file: []
    })
  }

  /* const handlerVision = (event: any) => () => {
    event.preventDefault()
  } */

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleReset}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 532, sm: 732 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{titulo}</Typography>
        <IconButton onClick={handleReset}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div className='step-10'>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          <Grid container spacing={2}>
            <Grid item xs={3}>
              <CustomTextField
                label={TraduccionPages(params).Support.titulo}
                fullWidth
                className='step-6'
                placeholder=''
                value={formData.reference}
                onChange={e => setFormData({ ...formData, reference: e.target.value })}
              />
            </Grid>
            <Grid item xs={3}>
              <CustomTextField
                select
                fullWidth
                className='step-7'
                id='Solicitud'
                value={formData.serviceTypeId}
                onChange={e => setFormData({ ...formData, serviceTypeId: parseInt(e.target.value) })}
                label={TraduccionPages(params).Support.tipoDeSolicitud}
                inputProps={{ placeholder: 'Seleccione un tipo de servicio' }}
              >
                {tipoDeSolicitudOptions.map(option => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.value}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={3}>
              <CustomTextField
                select
                fullWidth
                className='step-8'
                id='Producto'
                value={formData.productCode}
                onChange={e => setFormData({ ...formData, productCode: parseInt(e.target.value) })}
                label={TraduccionPages(params).Support.producto}
                inputProps={{ placeholder: 'seleccionar' }}
              >
                {productoOptions.map(option => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.value}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={3}>
              <CustomTextField
                select
                fullWidth
                className='step-8'
                id='Modulo'
                value={formData.moduleCode}
                onChange={e => setFormData({ ...formData, moduleCode: parseInt(e.target.value) })}
                label={TraduccionPages(params).Support.modulo}
                inputProps={{ placeholder: 'seleccionar modulo' }}
              >
                {moduloOptions.map(option => (
                  <MenuItem key={option.moduleCode} value={option.moduleCode}>
                    {option.moduleName}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>
          <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
            {TraduccionPages(params).Support.descripcion}
          </InputLabel>
          <div className='step-9'>
            <AppReactDraftWysiwyg
              editorState={descriptionValue}
              onEditorStateChange={data => setDescriptionValue(data)}
            />
          </div>
          {/* <CustomTextField
            label='Descripcion'
            rows={10}
            multiline
            fullWidth
            placeholder=''
            value={formData.comentary}
            onChange={e => setFormData({ ...formData, comentary: e.target.value })}
          /> */}
          {/* <Grid
            item
            xs={12}
            display='flex'
            justifyContent='center'
            alignItems='center'
            style={{ borderRadius: '20px', border: 'dashed 3px #2F2B3D1F' }}
          >
            <div {...getRootProps({ className: 'dropzone' })}>
              <input {...getInputProps()} />
              <div className='flex items-center flex-col' style={{ alignItems: 'center', alignContent: 'center' }}>
                <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                  <i className='tabler-upload' />
                </Avatar>
                <Typography variant='h4' className='mbe-2.5'>
                  Sube tu Imagen Aqui
                </Typography>
                <Typography>
                  Archivos de tipo .png, .jpg, .jpeg y .gif{' '}
                  <a href='/' onClick={e => handlerVision(e)} className='text-textPrimary no-underline'></a>{' '}
                </Typography>
                <br />
                <Button onClick={e => handlerVision(e)} className='btn-label-primary btn-sm'>
                  Browse Image
                </Button>
                <br />
              </div>
            </div>
            {formData.file?.length ? (
              <>
                <List>{fileList}</List>
              </>
            ) : null}
          </Grid> */}
          {/* <Grid container spacing={6} alignItems='center'>
            <Grid item xs={10.2}>
              <CustomTextField
                label='Adjuntar imagen'
                fullWidth
                placeholder='Ningun archivo elegido'
                value={formData.file}
                onChange={e => setFormData({ ...formData, file: e.target.value })}
              />
            </Grid>
            <Grid item xs={1.8} className='pt-12'>
              <Button color='primary' variant='tonal' component='label' role={undefined} tabIndex={-1} className='h-9'>
                Elegir
                <VisuallyHiddenInput type='file' />
              </Button>
            </Grid>
          </Grid> */}
          <div className='flex justify-end gap-4'>
            <Button variant='tonal' color='error' type='reset' onClick={() => handleReset()}>
              {TraduccionPages(params).Support.cancelar}
            </Button>
            <Button variant='contained' type='submit'>
              {TraduccionPages(params).Support.enviar}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default AddCategoryDrawer
