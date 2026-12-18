'use client'
import { useEffect, useRef, useState } from 'react'
import { GetEmpresaInfo } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {
  CardContent,
  Card,
  Grid,
  CardHeader,
  Button,
  MenuItem,
  Avatar,
  Typography,
  List,
  ListItem,
  IconButton,
  Popper,
  Fade,
  ClickAwayListener,
  Paper
} from '@mui/material'
import classNames from 'classnames'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify'
import CustomTextField from '@/@core/components/mui/TextField'
import { usePathname } from 'next/navigation'
import { VerficacionFuntions } from '@/components/utils/VerficacionFuntions'
import PrimaryColorConfig from '@/configs/primaryColorConfig'
import styles from './styles.module.css'
import { useDebounce } from 'react-use'
import { HexColorInput, HexColorPicker } from 'react-colorful'
import { useSettings } from '@/@core/hooks/useSettings'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { UpdateEmpresasContacsInfo, UpdateEmpresasLogo, UpdateBannerUrl, UpdateLogoUrl } from '@/libs/MiEmpresaApi/UserList'
import Alert from '@mui/material/Alert'
import PageCustomization from './PageCustomization'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
type Direction = 'ltr' | 'rtl'

type CustomizerProps = {
  breakpoint?: Breakpoint | 'xxl' | `${number}px` | `${number}rem` | `${number}em`
  dir?: Direction
  disableDirection?: boolean
  params: any
}
type Settings = {
  theme: string
  primaryColor: string
  darkMode: boolean
}
type PrimaryColorConfigType = 'default' | 'custom'

type FileProp = {
  name: string
  type: string
  size: number
}

interface Country {
  countryId: number
  country: string
  countryCode: string
}

type DebouncedColorPickerProps = {
  settings: Partial<{
    theme: string
    primaryColor: string
    darkMode: boolean
  }>
  isColorFromPrimaryConfig: PrimaryColorConfigType
  handleChange: (field: keyof Settings | 'primaryColor', value: Settings[keyof Settings] | string) => void
}

const FormCompany = ({ params }: CustomizerProps) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const countryOptions = UseFidelizacionHook(getAllCountries).data as Country[]

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )
  
  const [files, setFiles] = useState<File[]>([])
  const [UpFile, SetUpFile] = useState('')
  const [Image, setImage] = useState(false)
  const { settings, updateSettings } = useSettings()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const isColorFromPrimaryConfig: PrimaryColorConfigType = PrimaryColorConfig.find(
    item => item.main === settings.primaryColor
  )
    ? 'default'
    : 'custom'

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
      SetUpFile('none')
    },
    onDropRejected: () => {
      toast.error('You can only upload 1 file & maximum size of 2 MB.', {
        autoClose: 3000
      })
    }
  })

  const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return (
        <div
          style={{
            width: '200px',
            height: '50px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'hidden'
          }}
        >
          <img
            alt={file.name}
            src={URL.createObjectURL(file as any)}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
      )
    } else {
      return <i className='tabler-file-description' />
    }
  }

  const handleRemoveFile = (file: FileProp) => {
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)

    setFiles([...filtered])
    SetUpFile('')
  }

  useEffect(() => {
    if (valor.imageURL != '') {
      setImage(true)
    }
  }, [valor.imageURL])

  const handleRemoveImag = () => {
    setImage(false)
    setFiles([])
    SetUpFile('')
    handleInputChange('ImagUrl', '')
  }

const DebouncedColorPicker = (props: DebouncedColorPickerProps) => {
  const { settings, isColorFromPrimaryConfig, handleChange } = props

  const [debouncedColor, setDebouncedColor] = useState(
    isColorFromPrimaryConfig === 'custom' 
      ? settings.primaryColor ?? PrimaryColorConfig[0].main 
      : PrimaryColorConfig[0].main
  )
  
  const [inputValue, setInputValue] = useState(debouncedColor)

  useDebounce(() => {
    if (/^#([0-9A-Fa-f]{6})$/.test(inputValue)) {
      setDebouncedColor(inputValue)
      handleChange('primaryColor', inputValue)
    }
  }, 2000, [inputValue])

  useEffect(() => {
    setInputValue(debouncedColor)
  }, [debouncedColor])

  return (
    <>
      <HexColorPicker
        color={debouncedColor}
        onChange={color => {
          setDebouncedColor(color)
          setInputValue(color)
        }}
      />
      <HexColorInput
        className={styles.colorInput}
        color={inputValue}
        onChange={setInputValue}
        prefixed
        placeholder='Type a color'
      />
    </>
  )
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

  const pathname = usePathname()
  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos
  const anchorRef = useRef<HTMLDivElement | null>(null)

  const [data] = useState({
    infoEmpresa: [
      {
        instagram: '',
        twitter: '',
        facebook: '',
        Whatsapplink: '',
        pagina_soporte: '',
        direccionSoporte: '',
        telefono_soporte: '',
        email_soporte: '',
        whatsappLink: '',
        nombre: '',
        empresaid: 0,
        rnc: '',
        direccion1: '',
        telofono: '',
        status: '',
        pais: '',
        ciudad: '',
        estado: '',
        direccion3: '',
        colorWeb: '',
        ImagUrl: null,
        email: ''
      }
    ],
    countryes: [
      {
        countryId: 0,
        country: '',
        countryCode: ''
      }
    ]
  })

  type AddGeneralsData = {
    infoEmpresa: [
      {
        pagina_soporte: string
        instagram: string
        twitter: string
        facebook: string
        whatsappLink: string
        direccionSoporte: string
        telefono_soporte: string
        email_soporte: string
        contactPhone: string
        contactEmail: string
        contactAddress: string
        nombre?: string
        empresaid?: number
        rnc?: string
        direccion1?: string
        telefono?: string
        status?: string
        pais?: string
        ciudad?: string
        estado?: string
        direccion3?: string
        email?: string
        colorWeb?: string
        ImagUrl?: string
        bannerUrl?: string
      }
    ]
    countryes: [
      {
        countryId?: number
        country?: string
        countryCode?: string
      }
    ]
  }

  type AddGeneralsDatainfoEmpresa = {
    data?: AddGeneralsData
  }

  const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
    infoEmpresa: [
      {
        pagina_soporte: data.infoEmpresa[0].pagina_soporte,
        twitter: data.infoEmpresa[0].twitter,
        facebook: data.infoEmpresa[0].facebook,
        whatsappLink: data.infoEmpresa[0].whatsappLink,
        direccionSoporte: data.infoEmpresa[0].direccionSoporte,
        telefono_soporte: data.infoEmpresa[0].telefono_soporte,
        email_soporte: data.infoEmpresa[0].email_soporte,
        nombre: data.infoEmpresa[0].nombre,
        empresaid: data.infoEmpresa[0].empresaid,
        rnc: data.infoEmpresa[0].rnc,
        direccion1: data.infoEmpresa[0].direccion1,
        telefono: data.infoEmpresa[0].telofono,
        status: data.infoEmpresa[0].status,
        pais: data.infoEmpresa[0].pais,
        ciudad: data.infoEmpresa[0].ciudad,
        estado: data.infoEmpresa[0].estado,
        direccion3: data.infoEmpresa[0].direccion3,
        email: data.infoEmpresa[0].email,
        ImagUrl: valor.imageURL,
        colorWeb: valor.colorWeb,
        instagram: '',
        contactPhone: '',
        contactEmail: '',
        contactAddress: ''
      }
    ],
    countryes: [
      {
        countryId: Number(data.countryes.map(x => x.countryId)),
        country: String(data.countryes.map(x => x.country)),
        countryCode: String(data.countryes.map(x => x.countryCode))
      }
    ]
  }

  const DataRequest = UseFidelizacionHook(GetEmpresaInfo, valor.empresaId)
  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialgenearlData)
  const [pais] = useState<number>(68)
  const [prevPais, setPrevPais] = useState(pais)
  const [estadoOptions, setEstadoOptions] = useState<any[]>([])
  const [ciudadOptions, setCiudadOptions] = useState<any[]>([])

  const refresh = async () => {
    const res = await GetEmpresaInfo(valor.empresaId)

    if (res.data && typeof res.data === 'object') {
      setinfoEmpresa(prevState => ({ ...prevState, ...res.data }))
    }
  }

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setinfoEmpresa(prevState => ({ ...prevState, ...DataRequest.data }))
    }
  }, [DataRequest.data])

  const handleChange = (field: keyof Settings | 'direction', value: Settings[keyof Settings] | Direction) => {
    if (field === 'direction') {
    } else {
      handleInputChange('colorWeb', value)
      updateSettings({ [field]: value })
    }
  }

  const handleMenuClose = (event: MouseEvent | TouchEvent): void => {
    if (anchorRef.current && anchorRef.current.contains(event.target as HTMLElement)) {
      return
    }

    setIsMenuOpen(false)
  }

  const handlerVision = (event: any) => () => {
    event.preventDefault()
    SetUpFile('none')
  }

  useEffect(() => {
    getAllCities(infoEmpresa.infoEmpresa[0].estado)
      .then(result => setCiudadOptions(result))
      .catch(error => console.error('Error fetching cities:', error))
    getAllStates(infoEmpresa.infoEmpresa[0].pais)
      .then(result => setEstadoOptions(result))
      .catch(error => console.error('Error fetching states:', error))

    setPrevPais(pais)
  }, [infoEmpresa.infoEmpresa[0].pais, prevPais, infoEmpresa.infoEmpresa[0].estado])

  const handleInputChange = (field: keyof any, value: any) => {
    setinfoEmpresa(prevState => ({
      ...prevState,
      infoEmpresa: prevState.infoEmpresa.map(item => ({
        ...item,
        [field]: value
      })) as [any]
    }))
  }

  const saveCompanyInfo = async () => {
    try {
      let imageUrl = infoEmpresa.infoEmpresa[0].ImagUrl

      if (files.length > 0) {
        const file = files[0]
        const formulario = new FormData()

        formulario.append('file', file)

        const resp = await fetch(imageUploadRoutes.Empresa, {
          body: formulario,
          method: 'POST'
        })

        const res = await resp.json()
        const { url } = res

        if (url) {
          imageUrl = url
          setAlert({
            message: 'El Logo se ha subido correctamente. La página se recargará en breve.',
            severity: 'success'
          })

          setTimeout(() => {
            window.location.reload()
          }, 2000)
        } else {
          setAlert({ message: 'ERROR al subir la imagen', severity: 'error' })

          return
        }
      }

      const updatedInfoEmpresa = {
        ...infoEmpresa,
        infoEmpresa: infoEmpresa.infoEmpresa.map(item => ({
          ...item,
          ImagUrl: imageUrl
        }))
      }

      const response = await UpdateEmpresasLogo(updatedInfoEmpresa, valor.empresaId)

      setAlert({ message: response, severity: 'success' })

      const values = localStorage.getItem('Values')

      if (values) {
        const valueRequest = JSON.parse(values)

        valueRequest.imageURL = imageUrl
        localStorage.setItem('Values', JSON.stringify(valueRequest))
        refresh()
      } else {
        throw new Error('No se encontraron valores en el almacenamiento local')
      }
    } catch (error) {
      setAlert({ message: (error as any).message || 'Ocurrió un error', severity: 'error' })
    }
  }

  const saveContactInfo = async () => {
    try {
      const response = await UpdateEmpresasContacsInfo(infoEmpresa, valor.empresaId)

      setAlert({ message: response, severity: 'success' })
      refresh()
    } catch (error) {
      setAlert({ message: (error as any).message || 'Ocurrió un error', severity: 'error' })
    }
  }

  const saveLogoInfo = async (file: File) => {
    try {
      const formulario = new FormData()

      formulario.append('file', file)

      const resp = await fetch(imageUploadRoutes.Empresa, {
        body: formulario,
        method: 'POST'
      })

      const res = await resp.json()
      const { url } = res

      if (url) {
        await UpdateLogoUrl(valor.empresaId, url)

        setAlert({
          message: 'El Logo se ha subido correctamente. La página se recargará en breve.',
          severity: 'success'
        })

        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        setAlert({ message: 'ERROR al subir el logo', severity: 'error' })
      }
    } catch (error) {
      setAlert({ message: (error as any).message || 'Ocurrió un error al subir el logo', severity: 'error' })
    }
  }

  const saveBannerInfo = async (file: File) => {
    try {
      const formulario = new FormData()

      formulario.append('file', file)

      const resp = await fetch(imageUploadRoutes.Empresa, {
        body: formulario,
        method: 'POST'
      })

      const res = await resp.json()
      const { url } = res

      if (url) {
        await UpdateBannerUrl(valor.empresaId, url)

        setAlert({
          message: 'El Banner se ha subido correctamente. La página se recargará en breve.',
          severity: 'success'
        })

        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        setAlert({ message: 'ERROR al subir el banner', severity: 'error' })
      }
    } catch (error) {
      setAlert({ message: (error as any).message || 'Ocurrió un error al subir el banner', severity: 'error' })
    }
  }

  setTimeout(() => setAlert(null), 5000)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', paddingTop: '40px', gap: '20px' }}>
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
      )}

      <Grid>
        {/* Company General Information Card */}
        <Card>
          <CardHeader title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.InformacionGeneral} />
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6 step-1'>
            <Grid container spacing={{ xs: 2, md: 3 }}>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.NombreEmpresa}
                  name='companyname'
                  variant='outlined'
                  disabled
                  placeholder='Business Name'
                  value={infoEmpresa.infoEmpresa[0].nombre}
                  onChange={e => handleInputChange('nombre', e.target.value)}
                />
              </Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='RNC / ID / NICK / CEDULA'
                  disabled
                  name='ID'
                  variant='outlined'
                  placeholder='PIN Code'
                  value={infoEmpresa.infoEmpresa[0].rnc}
                  onChange={e => handleInputChange('rnc', e.target.value)}
                />
              </Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Telefono}
                  name='phone'
                  variant='outlined'
                  placeholder='Telefono'
                  value={infoEmpresa.infoEmpresa[0].telefono}
                  onChange={e => handleInputChange('telefono', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                  name='email'
                  variant='outlined'
                  placeholder='Email'
                  value={infoEmpresa.infoEmpresa[0].email}
                  onChange={e => handleInputChange('email', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}></Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  select
                  label='Pais'
                  name='Country'
                  variant='outlined'
                  value={infoEmpresa.infoEmpresa[0].pais}
                  placeholder='Countrys'
                  onChange={e => handleInputChange('pais', String(e.target.value))}
                >
                  {countryOptions?.map(option => (
                    <MenuItem key={option.countryId} value={option.countryId}>
                      {option.country}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  select
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={infoEmpresa.infoEmpresa[0].estado}
                  onChange={e => {
                    handleInputChange('estado', String(e.target.value))
                  }}
                >
                  <MenuItem value=''>
                    {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                  </MenuItem>
                  {estadoOptions?.map(option => (
                    <MenuItem key={option.regionId} value={option.regionId}>
                      {option.region}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  select
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                  name='City'
                  variant='outlined'
                  placeholder='City'
                  value={infoEmpresa.infoEmpresa[0].ciudad}
                  onChange={e => handleInputChange('ciudad', String(e.target.value))}
                >
                  {ciudadOptions?.map(option => (
                    <MenuItem key={option.cityId} value={option.cityId}>
                      {option.city}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Direccion}
                  name='Address'
                  variant='outlined'
                  placeholder='Address'
                  value={infoEmpresa.infoEmpresa[0].direccion1}
                  onChange={e => handleInputChange('direccion1', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
        {/* Contact Information Card */}
        <Card style={{ marginTop: '20px' }}>
          <CardHeader
            title={
              TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.VisualizacionContacto ||
              'Visualización de contacto dentro de App (Servicio al Cliente/Soporte)'
            }
          />
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Direccion || 'Dirección'}
                  name='contactAddress'
                  variant='outlined'
                  placeholder='Dirección'
                  value={infoEmpresa.infoEmpresa[0].direccionSoporte || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleInputChange('direccionSoporte', e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label={
                    TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CorreoContacto ||
                    'Correo Electrónico de Contacto'
                  }
                  name='contactEmail'
                  variant='outlined'
                  placeholder='Correo de contacto'
                  value={infoEmpresa.infoEmpresa[0].email_soporte || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleInputChange('email_soporte', e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label={
                    TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.NumeroTelefono || 'Número de Teléfono'
                  }
                  name='contactPhone'
                  variant='outlined'
                  placeholder='Número de teléfono'
                  value={infoEmpresa.infoEmpresa[0].telefono_soporte || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleInputChange('telefono_soporte', e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label='Enlace de WhatsApp'
                  name='whatsappLink'
                  variant='outlined'
                  placeholder='URL de WhatsApp'
                  value={infoEmpresa.infoEmpresa[0].whatsappLink || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleInputChange('whatsappLink', e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label={
                    TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.PaginaInstagram ||
                    'Página de Instagram'
                  }
                  name='instagramPage'
                  variant='outlined'
                  placeholder='URL de Instagram'
                  value={infoEmpresa.infoEmpresa[0].instagram || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('instagram', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label={
                    TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.PaginaFacebook || 'Página de Facebook'
                  }
                  name='facebookPage'
                  variant='outlined'
                  placeholder='URL de Facebook'
                  value={infoEmpresa.infoEmpresa[0].facebook || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('facebook', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.PaginaX || 'Página de X'}
                  name='xPage'
                  variant='outlined'
                  placeholder='URL de X'
                  value={infoEmpresa.infoEmpresa[0].twitter || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('twitter', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  label={
                    TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.PaginaWeb || 'Página Web (opcional)'
                  }
                  name='webPage'
                  variant='outlined'
                  placeholder='URL de página web'
                  value={infoEmpresa.infoEmpresa[0].pagina_soporte || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleInputChange('pagina_soporte', e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                <Button
                  variant='contained'
                  onClick={saveContactInfo}
                  style={{ minWidth: '140px' }}
                  disabled={VerficacionFuntions(String(pathname.substring(3)), 'LkConfirmar', modulos)}
                >
                  Guardar Contacto
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
        {/* Contenedor para Logo y Color lado a lado con espacio arriba */}
        <Grid container spacing={3} style={{ marginTop: '20px' }}>
          {/* Logo Card */}
          <Grid item xs={12} md={6}>
            <Card className='step-2'>
              <CardHeader title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.TituloCardLogo} />
              <CardContent>
                <Grid container spacing={3} justifyContent='center'>
                  <Grid item xs={12}>
                    <div
                      style={{
                        borderRadius: '20px',
                        border: 'dashed 3px #2F2B3D1F',
                        width: '100%',
                        height: '274px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                    >
                      {Image ? (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center'
                          }}
                        >
                          <img
                            src={valor.imageURL}
                            alt='Logo'
                            style={{
                              maxWidth: '200px',
                              maxHeight: '50px',
                              objectFit: 'contain'
                            }}
                          />
                          <IconButton
                            onClick={() => handleRemoveImag()}
                            style={{ position: 'absolute', top: '10px', right: '10px' }}
                          >
                            <i className='tabler-x text-xl' />
                          </IconButton>
                        </div>
                      ) : null}

                      {UpFile.length === 0 && !Image ? (
                        <div
                          {...getRootProps({ className: 'dropzone' })}
                          style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            textAlign: 'center'
                          }}
                        >
                          <input {...getInputProps()} />
                          <div className='flex items-center flex-col'>
                            <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                              <i className='tabler-upload' />
                            </Avatar>
                            <Typography variant='h5' className='mbe-2.5'>
                              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.STituloCardLogo}
                            </Typography>
                            <Typography>
                              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.SubTituloCardLogo}
                            </Typography>
                            <br />
                            <Button onClick={e => handlerVision(e)} className='btn-label-primary btn-sm'>
                              Browse Image
                            </Button>
                          </div>
                        </div>
                      ) : null}

                      {files.length ? <List>{fileList}</List> : null}
                    </div>

                    {files.length ? (
                      <div style={{ marginTop: '20px', textAlign: 'center' }}>
                        <Typography variant='body2' color='textSecondary'>
                          La imagen seleccionada se cargará y guardará al presionar &quot;Guardar&quot;.
                        </Typography>
                      </div>
                    ) : null}

                    <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
                      <Button
                        color='error'
                        variant='outlined'
                        onClick={handleRemoveImag}
                        style={{ minWidth: '140px' }}
                        disabled={!Image && files.length === 0}
                      >
                        Eliminar Logo
                      </Button>
                      <Button
                        variant='contained'
                        onClick={saveCompanyInfo}
                        style={{ minWidth: '140px' }}
                        disabled={VerficacionFuntions(String(pathname.substring(3)), 'LkConfirmar', modulos)}
                      >
                        Cambiar Logo 
                      </Button>
                    </div>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Color Selection Card */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardHeader title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.TituloColores} />
              <CardContent>
                <Grid container spacing={3} justifyContent='center'>
                  <Grid item xs={12} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography variant='h6' gutterBottom align='center'>
                      Selecciona un color para tu página
                    </Typography>
                    <div className='flex items-center justify-center gap-2 flex-wrap'>
                      {PrimaryColorConfig.map(item => (
                        <div
                          key={item.main}
                          className={classNames(styles.primaryColorWrapper, {
                            [styles.active]: settings.primaryColor === item.main
                          })}
                          onClick={() => handleChange('primaryColor', item.main)}
                        >
                          <div className={styles.primaryColor} style={{ backgroundColor: item.main }} />
                        </div>
                      ))}
                      <div
                        ref={anchorRef}
                        className={classNames(styles.primaryColorWrapper, {
                          [styles.active]: !isColorFromPrimaryConfig
                        })}
                        onClick={() => setIsMenuOpen(prev => !prev)}
                      >
                        <div
                          className={classNames(styles.primaryColor, 'flex items-center justify-center')}
                          style={{
                            backgroundColor: !isColorFromPrimaryConfig
                              ? settings.primaryColor
                              : 'var(--mui-palette-action-selected)',
                            color: isColorFromPrimaryConfig
                              ? 'var(--mui-palette-text-primary)'
                              : 'var(--mui-palette-primary-contrastText)'
                          }}
                        >
                          <i className='tabler-color-picker text-xl' />
                        </div>
                      </div>
                      <Popper
                        transition
                        open={isMenuOpen}
                        disablePortal
                        anchorEl={anchorRef.current}
                        placement='bottom-end'
                        className='z-[1]'
                      >
                        {({ TransitionProps }) => (
                          <Fade {...TransitionProps} style={{ transformOrigin: 'right top' }}>
                            <Paper elevation={6} className={styles.colorPopup}>
                              <ClickAwayListener onClickAway={handleMenuClose}>
                                <div>
                                  <DebouncedColorPicker
                                    settings={settings}
                                    isColorFromPrimaryConfig={isColorFromPrimaryConfig}
                                    handleChange={handleChange}
                                  />
                                </div>
                              </ClickAwayListener>
                            </Paper>
                          </Fade>
                        )}
                      </Popper>
                    </div>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* New Page Customization Component */}
        <div style={{ marginTop: '20px' }}>
          <PageCustomization
            onSaveLogo={(file) => {
              saveLogoInfo(file)
            }}
            onSaveBanner={(file) => {
              saveBannerInfo(file)
            }}
            onSaveColor={(color) => {
              console.log('Selected color:', color)
              handleChange('primaryColor', color)
            }}
            onDeleteLogo={() => {
              handleRemoveImag()
            }}
            onDeleteBanner={() => {
              console.log('Delete banner')
            }}
            currentBannerUrl={infoEmpresa.infoEmpresa[0].bannerUrl || null}
            currentLogoUrl={infoEmpresa.infoEmpresa[0].ImagUrl || null}
          />
        </div>
      </Grid>
    </div>
  )
}

export default FormCompany
