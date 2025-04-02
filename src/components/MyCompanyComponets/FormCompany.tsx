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
  , TextField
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

import type { PrimaryColorConfigType } from '@/configs/primaryColorConfig'
import type { Settings } from '@core/contexts/settingsContext'
import type { Breakpoint, Direction } from '@mui/material'
import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { UpdateEmpresasContacsInfo } from '@/libs/MiEmpresaApi/UserList'
import Alert from '@mui/material/Alert'

type CustomizerProps = {
  breakpoint?: Breakpoint | 'xxl' | `${number}px` | `${number}rem` | `${number}em`
  dir?: Direction
  disableDirection?: boolean
  params: any
}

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
  settings: Settings
  isColorFromPrimaryConfig: PrimaryColorConfigType | undefined
  handleChange: (field: keyof Settings | 'primaryColor', value: Settings[keyof Settings] | string) => void
}

const FormCompany = ({ params }: CustomizerProps) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const countryOptions = UseFidelizacionHook(getAllCountries).data as Country[]

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [files, setFiles] = useState<File[]>([])

  // const [logo, SetLogo] = useState(null)
  const [UpFile, SetUpFile] = useState('')
  const [Image, setImage] = useState(false)

  const { settings, updateSettings } = useSettings()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('');

  const isColorFromPrimaryConfig = PrimaryColorConfig.find(item => item.main === settings.primaryColor)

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
      toast.error('You can only upload 2 files & maximum size of 2 MB.', {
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
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain'
            }}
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
  }

  const DebouncedColorPicker = (props: DebouncedColorPickerProps) => {
    // Props
    const { settings, isColorFromPrimaryConfig, handleChange } = props

    // States
    const [debouncedColor, setDebouncedColor] = useState(settings.primaryColor ?? PrimaryColorConfig[0].main)

    // Hooks
    useDebounce(() => handleChange('primaryColor', debouncedColor), 200, [debouncedColor])

    return (
      <>
        <HexColorPicker
          color={!isColorFromPrimaryConfig ? settings.primaryColor ?? PrimaryColorConfig[0].main : '#eee'}
          onChange={setDebouncedColor}
        />
        <HexColorInput
          className={styles.colorInput}
          color={!isColorFromPrimaryConfig ? settings.primaryColor ?? PrimaryColorConfig[0].main : '#eee'}
          onChange={setDebouncedColor}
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
  const [ciudadOptions, setCiudadOptions] = useState<any[]>([])

  const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
    infoEmpresa: [
      {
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
        colorWeb: valor.colorWeb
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

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setinfoEmpresa(prevState => ({ ...prevState, ...DataRequest.data }))

      // handleChange('primaryColor', '#000000')
    }
  }, [DataRequest.data])

  const handleRemoveAllFiles = () => {
    SetUpFile('')
    setFiles([])
    setImage(true)
  }

  const handleChange = (field: keyof Settings | 'direction', value: Settings[keyof Settings] | Direction) => {
    // Update direction state
    if (field === 'direction') {
    } else {
      handleInputChange('colorWeb', value)


      // Update settings in cookie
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
    // if (Number(infoEmpresa.infoEmpresa[0].pais) !== prevPais) {
    getAllCities(infoEmpresa.infoEmpresa[0].pais)
      .then(result => {
        setCiudadOptions(result)
      })
      .catch(error => {
        console.error('Error fetching cities:', error)
      })

    getAllStates(infoEmpresa.infoEmpresa[0].pais)
      .then(result => {
        setEstadoOptions(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })

    setPrevPais(pais)

    // setData(filteredData)
  }, [infoEmpresa.infoEmpresa[0].pais, prevPais])

  // useEffect(() => {
  //   if (DataRequest.data && typeof DataRequest.data === 'object') {
  //     SetDataContacto(prevState => ({ ...prevState, ...DataRequest.data }))
  //   }
  // }, [DataRequest.data])

  const handleInputChange = (field: keyof any, value: any) => {
    setinfoEmpresa(prevState => ({
      ...prevState,
      infoEmpresa: prevState.infoEmpresa.map(item => ({
        ...item,
        [field]: value
      })) as [any]
    }))
  }

  const UploadFile = async () => {
    if (files.length > 0 && files.length == 1) {
      const file = files[0]

      const formulario = new FormData()

      formulario.append('file', file)

      const resp = await fetch('/api/Empresa', {
        body: formulario,
        method: 'POST'
      })

      const res = await resp.json()
      const { url } = res

      if (url) {
        // localStorage.setItem('Values', url);


        setAlert({ message: 'El Logo se a subida correctamente', severity: 'success' })
      } else {
        setAlert({ message: 'ERROR', severity: 'error' })
      }

      handleInputChange('ImagUrl', url)

      //TODO: guardar la imagen url en la base de datos
    }
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  const filteredCountries = countryOptions?.filter(option =>
    option.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCities = ciudadOptions?.filter(option =>
    option.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStates = estadoOptions?.filter(option =>
    option.region.toLowerCase().includes(searchTerm.toLowerCase())
  );


  // useEffect(() => {
  //   handleInputChange('ImagUrl', valor.imageURL)
  // }, [])

  return (
    <div style={{ display: 'flex' }}>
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
                  placeholder='Busness Name'
                  value={infoEmpresa.infoEmpresa[0].nombre}
                  onChange={e => handleInputChange('nombre', e.target.value)}

                //className={'is-[650px]'}
                ></CustomTextField>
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

                ></CustomTextField>
              </Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Telefono}
                  name='phone'
                  variant='outlined'
                  placeholder='Telefono'
                  value={infoEmpresa.infoEmpresa[0].direccion3}
                  onChange={e => handleInputChange('direccion3', e.target.value)}
                ></CustomTextField>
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
                ></CustomTextField>
              </Grid>

              <Grid item xs={12}></Grid>
              <Grid item xs={4} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  select
                  label='Pais/Región'
                  name='Country'
                  variant='outlined'
                  value={infoEmpresa.infoEmpresa[0].pais}
                  placeholder='Countrys'
                  onChange={e => handleInputChange('pais', String(e.target.value))}
                  onFocus={() => setSearchTerm('')}
                  onInput={e => e.stopPropagation()}
                  onKeyDown={e => e.stopPropagation()}
                  onKeyDownCapture={e => e.stopPropagation()}
                  onKeyUp={e => e.stopPropagation()}
                  onKeyUpCapture={e => e.stopPropagation()}
                  SelectProps={{
                    MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                  }}
                >
                  {/* Campo de búsqueda */}
                  <MenuItem>
                    <TextField
                      autoFocus
                      placeholder="Buscar..."
                      size="small"
                      fullWidth
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                      onMouseDown={e => e.stopPropagation()} // También evita el cierre
                    />
                  </MenuItem>
                  {filteredCountries?.map(option => (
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
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                  name='City'
                  variant='outlined'
                  placeholder='City'
                  value={infoEmpresa.infoEmpresa[0].ciudad}
                  onChange={e => handleInputChange('ciudad', String(e.target.value))}
                  onFocus={() => setSearchTerm('')}
                  onInput={e => e.stopPropagation()}
                  onKeyDown={e => e.stopPropagation()}
                  onKeyDownCapture={e => e.stopPropagation()}
                  onKeyUp={e => e.stopPropagation()}
                  onKeyUpCapture={e => e.stopPropagation()}
                  SelectProps={{
                    MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                  }}
                >
                  {/* Campo de búsqueda */}
                  <MenuItem>
                    <TextField
                      autoFocus
                      placeholder="Buscar..."
                      size="small"
                      fullWidth
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                      onMouseDown={e => e.stopPropagation()} // También evita el cierre
                    />
                  </MenuItem>
                  {filteredCities?.map(option => (
                    <MenuItem key={option.cityId} value={option.cityId}>
                      {option.city}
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
                  onChange={e => handleInputChange('estado', String(e.target.value))}
                  onFocus={() => setSearchTerm('')}
                  onInput={e => e.stopPropagation()}
                  onKeyDown={e => e.stopPropagation()}
                  onKeyDownCapture={e => e.stopPropagation()}
                  onKeyUp={e => e.stopPropagation()}
                  onKeyUpCapture={e => e.stopPropagation()}
                  SelectProps={{
                    MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                  }}
                >
                  {/* Campo de búsqueda */}
                  <MenuItem>
                    <TextField
                      autoFocus
                      placeholder="Buscar..."
                      size="small"
                      fullWidth
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                      onMouseDown={e => e.stopPropagation()} // También evita el cierre
                    />
                  </MenuItem>
                  <MenuItem value=''>
                    {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                  </MenuItem>

                  {filteredStates?.map(option => (
                    <MenuItem key={option.regionId} value={option.regionId}>
                      {option.region}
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
                ></CustomTextField>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
        <br />
        <Card className='step-2'>
          <CardHeader title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.TituloCardLogo} />
          <CardContent style={{ marginTop: '40px' }}>
            <Grid container spacing={{ xs: 2, md: 8 }}>
              <Grid
                item
                display='flex'
                justifyContent='center'
                marginLeft={50}
                alignItems='center'
                style={{ borderRadius: '20px', border: 'dashed 3px #2F2B3D1F', width: '293px', height: '274px' }}
              >
                {Image ? (
                  <>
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
                        src={valor.imageURL}
                        alt='Logo'
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain'
                        }}
                      />
                    </div>

                    {/* <img src={valor.imageURL} width={200} height={50} alt='Logo' /> */}
                    <IconButton onClick={() => handleRemoveImag()}>
                      <i className='tabler-x text-xl' />
                    </IconButton>
                  </>
                ) : null}

                {UpFile.length == 0 && !Image ? (
                  <div {...getRootProps({ className: 'dropzone' })}>
                    <input {...getInputProps()} />
                    <div
                      className='flex items-center flex-col'
                      style={{ alignItems: 'center', alignContent: 'center', display: UpFile }}
                    >
                      <Avatar
                        variant='rounded'
                        className='bs-12 is-12 mbe-9'
                        style={{ alignItems: 'center', alignContent: 'center' }}
                      >
                        <i className='tabler-upload' />
                      </Avatar>
                      <Typography
                        variant='h5'
                        className='mbe-2.5'
                        style={{ alignItems: 'center', alignContent: 'center' }}
                      >
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.STituloCardLogo}
                      </Typography>
                      <Typography style={{ alignItems: 'center', alignContent: 'center' }}>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.SubTituloCardLogo}
                        <a href='/' onClick={e => handlerVision(e)} className='text-textPrimary no-underline'></a>{' '}
                      </Typography>
                      <br />
                      <Button onClick={e => handlerVision(e)} className='btn-label-primary btn-sm'>
                        Browse Image
                      </Button>
                      <br />
                    </div>
                  </div>
                ) : null}

                {files.length ? (
                  <>
                    <Grid container spacing={2}>
                      <Grid item xs={6} md={8}>
                        <List>{fileList}</List>
                      </Grid>
                    </Grid>
                  </>
                ) : null}
              </Grid>

              <Grid
                item
                xs={4}
                marginLeft={10}
                marginBottom={40}
                alignItems={'center'}
                style={{ alignItems: 'center', alignContent: 'center' }}
              >
                <Typography variant='h5'>
                  {' '}
                  {/* {TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.TituloColores} */}
                </Typography>
                <br />
                <div className='flex items-center justify-between'>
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
                <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3, marginTop: 10 }}>
                  <Button
                    size='large'
                    variant='contained'
                    className={classNames('min-is-[200px]')}
                    onClick={() => {

                      UpdateEmpresasContacsInfo(infoEmpresa, valor.empresaId)
                        .then(response => {
                          setAlert({ message: response, severity: 'success' })

                          const values = localStorage.getItem('Values');

                          if (values) {
                            const valueRequest = JSON.parse(values);

                            valueRequest.imageURL = infoEmpresa.infoEmpresa[0].ImagUrl;

                            localStorage.setItem('Values', JSON.stringify(valueRequest));
                            window.location.reload()
                          } else {
                            console.error('El objeto Values no existe en localStorage.');
                          }


                        })
                        .catch(error => {
                          setAlert({ message: error, severity: 'error' })
                        })
                    }}
                    disabled={VerficacionFuntions(String(pathname.substring(3)), 'LkConfirmar', modulos)}
                  >
                    {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.BotonAceptar}
                  </Button>
                </Grid>
              </Grid>
            </Grid>

            {files.length ? (
              <>
                <Grid
                  container
                  spacing={2}
                  justifyContent='flex-start'
                  alignItems='center'
                  style={{ marginLeft: '190px' }}
                >
                  <Grid item xs={6} md={4}>
                    <div
                      className='buttons'
                      style={{
                        marginTop: '-20px',
                        display: 'flex',
                        justifyContent: 'flex-start',
                        paddingRight: '20px'
                      }}
                    >
                      <Button
                        color='error'
                        variant='outlined'
                        onClick={handleRemoveAllFiles}
                        className={classNames('min-is-[100px]')}
                      >
                        Remove All
                      </Button>
                      <Button variant='contained' onClick={UploadFile} className={classNames('min-is-[100px]')}>
                        Upload Files
                      </Button>
                    </div>
                  </Grid>
                </Grid>
              </>
            ) : null}
          </CardContent>
        </Card>
        <br />
      </Grid>
    </div>
  )
}

export default FormCompany
