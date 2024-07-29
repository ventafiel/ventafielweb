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
  const countryOptions = UseFidelizacionHook(getAllCountries).data as Country[]

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [files, setFiles] = useState<File[]>([])

  // const [logo, SetLogo] = useState(null)
  const [UpFile, SetUpFile] = useState('')

  const { settings, updateSettings } = useSettings()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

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
        <img
          className='w-400 h-60 inline-block mr-5'
          alt={file.name}
          onDragEnd={e => {
            console.log('termino de dibugar ', e)
          }}
          src={URL.createObjectURL(file as any)}
        />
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
        ImagUrl: '',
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

  const valor = JSON.parse(localStorage.getItem('Values')!)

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
        ImagUrl: data.infoEmpresa[0].ImagUrl,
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
  }

  const handleChange = (field: keyof Settings | 'direction', value: Settings[keyof Settings] | Direction) => {
    // Update direction state
    if (field === 'direction') {
    } else {
      handleInputChange('colorWeb', value)
      console.log(infoEmpresa.infoEmpresa[0])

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
    console.log(UpFile, 'asdasd')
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

      handleInputChange('ImagUrl', url)

      console.log(infoEmpresa.infoEmpresa[0])

      //TODO: guardar la imagen url en la base de datos
    }
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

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
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={{ xs: 2, md: 3 }}>
              <Grid item xs={6}>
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

              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Direccion}
                  name='Address'
                  variant='outlined'
                  placeholder='Address'
                  value={infoEmpresa.infoEmpresa[0].direccion1}
                  onChange={e => handleInputChange('direccion1', e.target.value)}
                ></CustomTextField>

                {/* */}
              </Grid>
              <Grid item xs={12}></Grid>
              <Grid item xs={4}>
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
                {/* <CustomTextField
                  fullWidth
                  select
                  label='Pais/Región'
                  name='Country'
                  variant='outlined'
                  value={infoEmpresa.infoEmpresa[0].pais}
                  placeholder='Countrys'
                  onChange={e => handleInputChange('pais', String(e.target.value))}
                >
                  {countryOptions.map(option => (
                    <MenuItem key={option.countryId} value={option.countryId}>
                      {option.country}
                    </MenuItem>
                  ))}
                </CustomTextField> */}
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Telefono}
                  name='phone'
                  variant='outlined'
                  placeholder='Telefono'
                  value={infoEmpresa.infoEmpresa[0].direccion3}
                  onChange={e => handleInputChange('direccion3', e.target.value)}
                ></CustomTextField>

                {/* <CustomTextField
                  select
                  id='select-country'
                  value={infoEmpresa.infoEmpresa[0].ciudad}
                  onChange={e => handleInputChange('ciudad', e.target.value)}
                  className='is-[250px]'
                  SelectProps={{ displayEmpty: true }}
                >
                  <MenuItem value=''>
                    {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Ciudad}
                  </MenuItem>

                  {ciudadOptions.map(option => (
                    <MenuItem key={option.cityId} value={option.cityId}>
                      {option.city}
                    </MenuItem>
                  ))}
                </CustomTextField> */}

                {/* <CustomTextField
                  select
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                  name='City'
                  variant='outlined'
                  placeholder='City'
                  value={infoEmpresa.infoEmpresa[0].ciudad}
                  onChange={e => handleInputChange('ciudad', String(e.target.value))}
                >
                  {ciudadOptions.map(option => (
                    <MenuItem key={option.cityId} value={option.cityId}>
                      {option.city}
                    </MenuItem>
                  ))}
                </CustomTextField> */}
              </Grid>
              <Grid item xs={4}>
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
              {/* <Grid intem xs={4}>
                <CustomTextField
                  select
                  id='select-country'
                  onChange={e => handleInputChange('estado', e.target.value)}
                  className='is-[250px]'
                  SelectProps={{ displayEmpty: true }}
                >
                  <MenuItem value=''>
                    {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                  </MenuItem>

                  {estadoOptions.map(option => (
                    <MenuItem key={option.regionId} value={option.regionId}>
                      {option.region}
                    </MenuItem>
                  ))}
                  </CustomTextField>
                  </Grid> */}

              <Grid item xs={4}>
                <CustomTextField
                  fullWidth
                  select
                  label='Pais/Región'
                  name='Country'
                  variant='outlined'
                  value={infoEmpresa.infoEmpresa[0].pais}
                  placeholder='Countrys'
                  onChange={e => handleInputChange('pais', String(e.target.value))}
                >
                  {countryOptions.map(option => (
                    <MenuItem key={option.countryId} value={option.countryId}>
                      {option.country}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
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
                  {ciudadOptions.map(option => (
                    <MenuItem key={option.cityId} value={option.cityId}>
                      {option.city}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  select
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={infoEmpresa.infoEmpresa[0].estado}
                  onChange={e => handleInputChange('estado', String(e.target.value))}
                  className={classNames('min-is-[300px]')}
                >
                  <MenuItem value=''>
                    {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                  </MenuItem>

                  {estadoOptions.map(option => (
                    <MenuItem key={option.regionId} value={option.regionId}>
                      {option.region}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
        <br />
        <Card>
          <CardHeader title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.TituloCardLogo} />
          <CardContent style={{ marginTop: '40px' }}>
            <Grid container spacing={{ xs: 2, md: 8 }}>
              <Grid
                item
                xs={4}
                display='flex'
                justifyContent='center'
                marginLeft={50}
                alignItems='center'
                style={{ borderRadius: '20px', border: 'dashed 3px #2F2B3D1F' }}
              >
                {UpFile.length == 0 ? (
                  <div {...getRootProps({ className: 'dropzone' })}>
                    <input {...getInputProps()} />
                    <div
                      className='flex items-center flex-col'
                      style={{ alignItems: 'center', alignContent: 'center', display: UpFile }}
                    >
                      <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                        <i className='tabler-upload' />
                      </Avatar>
                      <Typography variant='h4' className='mbe-2.5'>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.STituloCardLogo}
                      </Typography>
                      <Typography>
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
                      <Button variant='contained' onClick={UploadFile} className={classNames('min-is-[150px]')}>
                        Upload Files
                      </Button>
                    </div>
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
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.CardInfoDiseño.TituloColores}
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
              </Grid>
            </Grid>
            <br />
            <br />
            <br />
            <br />
          </CardContent>
        </Card>
        <br />
        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'right', gap: 3 }}>
          <Button
            size='large'
            variant='contained'
            className={classNames('min-is-[200px]')}
            onClick={() => {
              UpdateEmpresasContacsInfo(infoEmpresa, valor.empresaId)
                .then(response => {
                  setAlert({ message: response, severity: 'success' })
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
    </div>
  )
}

export default FormCompany
