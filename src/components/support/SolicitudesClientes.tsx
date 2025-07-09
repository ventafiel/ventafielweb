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
import type { SupportRequestMappedType } from '@/types/apps/Request'
import { addsolicitudcliente, editsolicitudcliente } from '@/libs/ContactosApi/ContactosRequestApi'
import { Grid, InputLabel } from '@mui/material'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { EditorState, convertToRaw } from 'draft-js'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: SupportRequestMappedType
  updateTable: () => void
}

/* type FileProp = {
  name: string
  type: string
  size: number
} */

// Vars

const AgregarSolicitud = ({ open, setOpen, titulo, data, updateTable }: Props) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 5) {
      setCurrentStep(5)
    }
  }, [open])

  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const initialData: SupportRequestMappedType = {
    SolicitudID: data?.SolicitudID || 0,
    clienteID: data?.clienteID || valor.clienteId,
    nombreCliente: data?.nombreCliente || '',
    empresaID: data?.empresaID || valor.empresaId,
    titulo: data?.titulo || '',
    tipoSolicitud: data?.tipoSolicitud || '',
    fechaSolicitud: data?.fechaSolicitud || new Date().toISOString(),
    descripcion: data?.descripcion || '',
    estado: data?.estado || 'Pendiente',
    adjunto: data?.adjunto || ''
  }

  // States
  const [formData, setFormData] = useState<SupportRequestMappedType>(initialData)
  const [descriptionValue, setDescriptionValue] = useState(EditorState.createEmpty())
  let descripcion = ''

  const [tipoDeSolicitudOptions] = useState<any[]>([
    { id: 375, value: TraduccionPages(params).Support.soporteWeb },
    { id: 376, value: TraduccionPages(params).Support.APP },
    { id: 500, value: 'Solicitud de tarjeta' },
  ])


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const descripcionBlock = convertToRaw(descriptionValue.getCurrentContent())

    descripcionBlock.blocks.map(item => {
      descripcion += `${item.text} \n`
    })

    const params: SupportRequestMappedType = {
      SolicitudID: data?.SolicitudID || 0,
      clienteID: formData.clienteID,
      nombreCliente: formData.nombreCliente,
      empresaID: formData.empresaID,
      titulo: formData.titulo,
      tipoSolicitud: formData.tipoSolicitud,
      fechaSolicitud: formData.fechaSolicitud,
      descripcion: descripcion,
      estado: formData.estado,
      adjunto: formData.adjunto
    }

    setOpen(false)
    setCurrentStep(10)

    if (data) {
      await editsolicitudcliente(params.SolicitudID,params)
    } else {
      await addsolicitudcliente(params)
    }

    setFormData(initialData)
    setDescriptionValue(EditorState.createEmpty())
    updateTable()
  }

 

  const handleReset = () => {
    setOpen(false)
    setCurrentStep(10)
    setFormData({
      SolicitudID: 0,
      clienteID: valor.clienteId,
      nombreCliente: '',
      empresaID: valor.empresaId,
      titulo: '',
      tipoSolicitud: '',
      fechaSolicitud: new Date().toISOString(),
      descripcion: '',
      estado: 'Pendiente',
      adjunto: ''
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
            <Grid item xs={4}>
              <CustomTextField
                label={TraduccionPages(params).Support.titulo}
                fullWidth
                className='step-6'
                placeholder=''
                value={formData.titulo}
                onChange={e => setFormData({ ...formData, titulo: e.target.value })}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                select
                fullWidth
                className='step-7'
                id='Solicitud'
                value={formData.tipoSolicitud}
                onChange={e => setFormData({ ...formData, tipoSolicitud: e.target.value })}
                label={TraduccionPages(params).Support.tipoDeSolicitud}
                inputProps={{ placeholder: 'Seleccione un tipo de servicio' }}
              >
                {tipoDeSolicitudOptions.map(option => (
                  <MenuItem key={option.id} value={option.value}>
                    {option.value}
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

export default AgregarSolicitud
