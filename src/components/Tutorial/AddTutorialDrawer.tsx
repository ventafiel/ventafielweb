// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

/* import { styled } from '@mui/material/styles'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify' */

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

/* import { Avatar, Grid, List, ListItem } from '@mui/material' */
import type { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'
import { Grid, InputLabel } from '@mui/material'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { EditorState, convertToRaw } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams, usePathname } from 'next/navigation'
import { GetVideoDuration, InsertTutorial } from '@/libs/Tutorial/TutorialRequestApi'
import { useAtom } from 'jotai'
import { updatePlayList } from '@/components/Tutorial/atom'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: TutorialTypes
}

const AddTutorialDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const params = useParams()

  const pathname = usePathname()

  let productName = ''

  switch (true) {
    case pathname.includes('/Giftcard'):
      productName = 'Giftcard'
      break
    case pathname.includes('/MyCompany'):
      productName = 'MyCompany'
      break
    case pathname.includes('/Support'):
      productName = 'Support'
      break
    case pathname.includes('/home'):
      productName = 'Fidelizacion'
      break
    case pathname.includes('/Tickets'):
      productName = 'Tickets'
      break
    case pathname.includes('/Vouchers'):
      productName = 'Vouchers'
      break
    case pathname.includes('/Sorteo'):
      productName = 'Sorteo'
      break
    case pathname.includes('/Shopping'):
      productName = 'Shopping'
      break
    case pathname.includes('/Referral'):
      productName = 'Referral'
      break
    case pathname.includes('/Reservaciones'):
      productName = 'Reservaciones'
      break
    case pathname.includes('/Offers'):
      productName = 'Offers'
      break
    case pathname.includes('/CreditLine'):
      productName = 'CreditLine'
      break
    case pathname.includes('/CRM'):
      productName = 'CRM'
      break
    default:
      productName = ''
      break
  }

  const [, setUpdatePlayList] = useAtom(updatePlayList)

  const initialData: TutorialTypes = {
    titulo: data?.titulo || '',
    descripcion_principal: data?.descripcion_principal || '',
    descripcion_secundaria: data?.descripcion_secundaria || '',
    producto: data?.producto || productName,
    modulo: data?.modulo || '',
    link: data?.link || '',
    duracion: data?.duracion || ''
  }

  // States
  const [formData, setFormData] = useState<TutorialTypes>(initialData)
  const [validateVideo, setValidateVideo] = useState<boolean>(false)
  const [videoExist, setVideoExist] = useState<string>('')
  const [readyToSubmit, setReadyToSubmit] = useState<boolean>(false)
  const [descripcion_principal_value, set_descripcion_principal_value] = useState(EditorState.createEmpty())
  const [descripcion_secundaria_value, set_descripcion_secundaria_value] = useState(EditorState.createEmpty())

  const handleValidarVideo = () => {
    setValidateVideo(prev => !prev)
  }

  const handleGetVideoDuration = async () => {
    const response = await GetVideoDuration(formData.link)

    const durationYTFormat = response.items[0]?.contentDetails.duration

    const duration = durationYTFormat?.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)

    if (duration) {
      const hours = duration[1] ? duration[1].padStart(2, '0') : '00'
      const minutes = duration[2] ? duration[2].padStart(2, '0') : '00'
      const seconds = duration[3] ? duration[3].padStart(2, '0') : '00'

      setVideoExist('si')
      setFormData({ ...formData, duracion: `${hours}:${minutes}:${seconds}` })

      return true
    } else {
      setVideoExist('no')
      setFormData({ ...formData, duracion: '00:00:00' })

      return false
    }
  }

  useEffect(() => {
    if (validateVideo) {
      handleGetVideoDuration()
      setValidateVideo(false)
    }
  }, [validateVideo])

  const handleReset = () => {
    setOpen(false)
    setVideoExist('')
    set_descripcion_principal_value(EditorState.createEmpty())
    set_descripcion_secundaria_value(EditorState.createEmpty())
    setFormData({
      titulo: '',
      modulo: '',
      link: '',
      duracion: ''
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const response = await handleGetVideoDuration()

    if (response) {
      const rawContentPrincipal = convertToRaw(descripcion_principal_value.getCurrentContent())
      const rawContentSecundaria = convertToRaw(descripcion_secundaria_value.getCurrentContent())

      const htmlContentDescripcionPrincipal = draftToHtml(rawContentPrincipal)
      const htmlContentDescripcionSecundaria = draftToHtml(rawContentSecundaria)

      setFormData(prev => ({
        ...prev,
        descripcion_principal: htmlContentDescripcionPrincipal,
        descripcion_secundaria: htmlContentDescripcionSecundaria
      }))

      setReadyToSubmit(true)
    } else {
      console.log('Debes de agregar un link de youtube')
      setVideoExist('')
    }
  }

  useEffect(() => {
    if (readyToSubmit) {
      const params = {
        titulo: formData.titulo,
        descripcion_principal: formData.descripcion_principal,
        descripcion_secundaria: formData.descripcion_secundaria,
        producto: formData.producto,
        modulo: formData.modulo,
        link: formData.link,
        duracion: formData.duracion
      }

      setOpen(false)
      InsertTutorial(params).then(() => {
        handleReset()
        set_descripcion_principal_value(EditorState.createEmpty())
        set_descripcion_secundaria_value(EditorState.createEmpty())
        setVideoExist('')
        setUpdatePlayList(prev => !prev)

        setReadyToSubmit(false)
      })
    }
  }, [readyToSubmit])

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
            <Grid item xs={12}>
              <CustomTextField
                label='Titulo'
                fullWidth
                placeholder=''
                value={formData.titulo}
                onChange={e => setFormData({ ...formData, titulo: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                disabled
                id='Producto'
                label='Producto'
                placeholder=''
                value={formData.producto}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                id='Solicitud'
                placeholder=''
                value={formData.modulo}
                onChange={e => setFormData({ ...formData, modulo: e.target.value })}
                label='Modulo'
              />
            </Grid>
            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={9.5}>
                  <CustomTextField
                    label='Link de Youtube'
                    fullWidth
                    placeholder=''
                    sx={{
                      '& .MuiInputBase-input': {
                        backgroundColor:
                          videoExist == 'si' ? 'rgba(0, 255, 0, 0.1)' : videoExist == 'no' ? 'rgba(255, 0, 0, 0.1)' : ''
                      }
                    }}
                    value={formData.link}
                    onChange={e => setFormData({ ...formData, link: e.target.value })}
                  />
                </Grid>
                <Grid item xs={2.5}>
                  <div className='flex justify-end mt-5'>
                    <Button
                      variant='tonal'
                      color='info'
                      onClick={() => {
                        handleValidarVideo()
                      }}
                    >
                      Validar link
                    </Button>
                  </div>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
            Acerca del Curso
          </InputLabel>
          <div className='step-9'>
            <AppReactDraftWysiwyg
              editorState={descripcion_principal_value}
              onEditorStateChange={data => set_descripcion_principal_value(data)}
            />
          </div>
          <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
            Descripcion
          </InputLabel>
          <div className='step-9'>
            <AppReactDraftWysiwyg
              editorState={descripcion_secundaria_value}
              onEditorStateChange={data => set_descripcion_secundaria_value(data)}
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

export default AddTutorialDrawer
