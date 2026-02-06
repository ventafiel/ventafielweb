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
import { Grid, InputLabel, MenuItem } from '@mui/material'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { EditorState, convertToRaw, ContentState } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams, usePathname } from 'next/navigation'
import { GetVideoDuration, UpdateTutorial } from '@/libs/Tutorial/TutorialRequestApi'
import { useAtom } from 'jotai'
import { updatePlayList } from '@/components/Tutorial/atom'
import htmlToDraft from 'html-to-draftjs'

// submodulos
import { getHome } from '@/app/AppSubMenus/home'
import { MyCompany } from '@/app/AppSubMenus/MyCompany'
import { Referimientos } from '@/app/AppSubMenus/Referimientos'
import { Support } from '@/app/AppSubMenus/Support'
import { getGiftcard } from '@/app/AppSubMenus/Giftcard'
import { Tickets } from '@/app/AppSubMenus/Tickets'
import { Vouchers } from '@/app/AppSubMenus/Comprobantes'
import { Sorteo } from '@/app/AppSubMenus/Sorteo'
import { Compras } from '@/app/AppSubMenus/Compras'
import { Reservaciones } from '@/app/AppSubMenus/Reservaciones'
import { Offers } from '@/app/AppSubMenus/offers'
import { CreditLine } from '@/app/AppSubMenus/CreditLine'
import { CRM } from '@/app/AppSubMenus/CRM'
import type { RouteItem } from '@/types/apps/RouteItemType'
import { Suscripciones } from '@/app/AppSubMenus/Suscripciones'
import { Renta } from '@/app/AppSubMenus/Renta'
import { Consumos } from '@/app/AppSubMenus/Consumos'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data: TutorialTypes
  updateTable: () => void
}

const EditTutorialDrawer = ({ open, setOpen, titulo, data, updateTable }: Props) => {
  const params = useParams()

  const pathname = usePathname()

  const [url, setUrl] = useState<RouteItem[]>([])
  const [ready, setReady] = useState(false)
  const [editModule, setEditModule] = useState(false)
  const [modulo, setModulo] = useState<RouteItem[]>([])

  useEffect(() => {

    if (open) {

      const fetchMenuItems = async () => {

        setModulo([])

        let submodulo: RouteItem[] = []

        switch (true) {
          case pathname.includes('/Giftcard'):
            submodulo = await getGiftcard('es')
            break
          case pathname.includes('/MyCompany'):
            submodulo = await MyCompany('es')
            break
          case pathname.includes('/Support'):
            submodulo = await Support('es')
            break
          case pathname.includes('/home'):
            submodulo = await getHome('es')
            break
          case pathname.includes('/Tickets'):
            submodulo = await Tickets('es')
            break
          case pathname.includes('/Vouchers'):
            submodulo = await Vouchers('es')
            break
          case pathname.includes('/Sorteo'):
            submodulo = await Sorteo('es')
            break
          case pathname.includes('/Shopping'):
            submodulo = await Compras('es')
            break
          case pathname.includes('/Referral'):
            submodulo = await Referimientos('es')
            break
          case pathname.includes('/Reservaciones'):
            submodulo = await Reservaciones('es')
            break
          case pathname.includes('/Offers'):
            submodulo = await Offers('es')
            break

          case pathname.includes('/CreditLine'):
            submodulo = await CreditLine('es')
            break 
          case pathname.includes('/Consumos'):
            submodulo = await Consumos('es')
            break 
          case pathname.includes('/Renta'):
            submodulo = await Renta('es')
            break
          case pathname.includes('/Suscripciones'):
            submodulo = await Suscripciones('es')
            break
          case pathname.includes('/CRM'):
            submodulo = await CRM('es')
            break
          case pathname.includes('/TutorialesCrm'):
            submodulo = await CRM('es')
            break
          case pathname.includes('/VentasProducto'):
            submodulo = await CRM('es')
            break
          case pathname.includes('/VideosVentafiel'):
            submodulo = await CRM('es')
            break
          case pathname.includes('/Entrenamientos'):
            submodulo = await CRM('es')
            break
          default:

            break
        }

        setUrl(submodulo)
      }

      fetchMenuItems().then(() => {
        setReady(prev => !prev)
      })
    }
  }, [open, pathname])

  useEffect(() => {
    url.map(item => {
      const rutas = item.route.split('/')

      const submodulo = rutas[2] == undefined ? rutas[1] : rutas[2]

      setModulo(prevState => [...prevState, { route: submodulo, name: item.name }])
    })
  }, [ready])

  const [formData, setFormData] = useState<TutorialTypes>({})
  const [, setUpdatePlayList] = useAtom(updatePlayList)
  const [descripcion_principal_value, set_descripcion_principal_value] = useState(EditorState.createEmpty())
  const [descripcion_secundaria_value, set_descripcion_secundaria_value] = useState(EditorState.createEmpty())

  useEffect(() => {
    if (open) {
      const draftPrincipal = htmlToDraft(data.descripcion_principal ?? '')
      const draftSecundario = htmlToDraft(data.descripcion_secundaria ?? '')

      const contentState1 = ContentState.createFromBlockArray(draftPrincipal.contentBlocks)
      const contentState2 = ContentState.createFromBlockArray(draftSecundario.contentBlocks)
      const editorState1 = EditorState.createWithContent(contentState1)
      const editorState2 = EditorState.createWithContent(contentState2)

      set_descripcion_principal_value(editorState1)
      set_descripcion_secundaria_value(editorState2)

      setFormData({
        id: data.id,
        titulo: data.titulo,
        producto: data.producto,
        modulo: data.modulo,
        link: data.link,
        duracion: data.duracion
      })
    }
  }, [open, data])

  // States
  const [validateVideo, setValidateVideo] = useState<boolean>(false)
  const [videoExist, setVideoExist] = useState<string>('')
  const [readyToSubmit, setReadyToSubmit] = useState<boolean>(false)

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
      id: 0,
      titulo: '',
      producto: '',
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

    setEditModule(false)
  }

  function cleanYouTubeURL(url: string = '') {
    const videoURL = new URL(url);

    // Elimina el parámetro de duración si existe
    videoURL.searchParams.delete("t");

    // Devuelve la URL limpia sin la duración
    return videoURL.toString();
  }

  useEffect(() => {
    if (readyToSubmit) {

      const link = cleanYouTubeURL(formData.link)

      const params = {
        id: formData.id,
        titulo: formData.titulo,
        descripcion_principal: formData.descripcion_principal,
        descripcion_secundaria: formData.descripcion_secundaria,
        producto: formData.producto,
        modulo: formData.modulo,
        link: link,
        duracion: formData.duracion
      }

      setOpen(false)
      UpdateTutorial(params).then(() => {
        handleReset()
        set_descripcion_principal_value(EditorState.createEmpty())
        set_descripcion_secundaria_value(EditorState.createEmpty())
        setVideoExist('')
        updateTable()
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
            <Grid item xs={4.3}>
              <CustomTextField
                fullWidth
                id='Solicitud'
                select={editModule}
                disabled={!editModule}
                value={formData.modulo}
                onChange={e => setFormData({ ...formData, modulo: e.target.value })}
                label='Modulo'
              >
                {editModule == true
                  ? modulo.map((item, index) => (
                    <MenuItem key={index} value={item.route}>
                      {item.name}
                    </MenuItem>
                  ))
                  : formData.modulo}
              </CustomTextField>
            </Grid>
            <Grid item xs={1.2}>
              <Button
                className='mt-5'
                variant='tonal'
                onClick={() => {
                  setEditModule(prev => !prev)
                }}
              >
                Editar
              </Button>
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

export default EditTutorialDrawer
