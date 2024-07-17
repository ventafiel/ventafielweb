'use client'
import { useEffect, useRef, useState } from 'react'
import { GetEmpresaInfo } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CardContent, Card, Grid, CardHeader, Button, MenuItem, TextField, Avatar, Typography, List, ListItem, IconButton, Breakpoint, Direction, Popper, Fade, ClickAwayListener, Paper } from '@mui/material'
import classNames from 'classnames'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify'
import CustomTextField from '@/@core/components/mui/TextField'
import { usePathname } from 'next/navigation'
import { VerficacionFuntions } from '@/components/utils/VerficacionFuntions'
import primaryColorConfig, { PrimaryColorConfig } from '@/configs/primaryColorConfig'
import styles from './styles.module.css'
import type { Settings } from '@core/contexts/settingsContext'
import { useDebounce } from 'react-use'
import { HexColorInput, HexColorPicker } from 'react-colorful'
import { useSettings } from '@/@core/hooks/useSettings'
import { TraduccionPages } from '@/utils/TraduccionPages'


import radio from '@/@core/theme/overrides/radio'

type CustomizerProps = {
  breakpoint?: Breakpoint | 'xxl' | `${number}px` | `${number}rem` | `${number}em`
  dir?: Direction
  disableDirection?: boolean,
  params: any
}

type FileProp = {
  name: string
  type: string
  size: number
}

type Props = {
  params: any
}

type DebouncedColorPickerProps = {
  settings: Settings
  isColorFromPrimaryConfig: PrimaryColorConfig | undefined
  handleChange: (field: keyof Settings | 'primaryColor', value: Settings[keyof Settings] | string) => void
}


const FormCompany = ({ dir = 'ltr', params }: CustomizerProps) => {

  const [files, setFiles] = useState<File[]>([])

  const [direction, setDirection] = useState(dir)
  const [UpFile, SetUpFile] = useState('')


  const {settings, updateSettings, resetSettings, isSettingsChanged } = useSettings()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  
  const isColorFromPrimaryConfig = primaryColorConfig.find(item => item.main === settings.primaryColor)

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
      return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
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
    const [debouncedColor, setDebouncedColor] = useState(settings.primaryColor ?? primaryColorConfig[0].main)
  
    // Hooks
    useDebounce(() => handleChange('primaryColor', debouncedColor), 200, [debouncedColor])
  
    return (
      <>
        <HexColorPicker
          color={!isColorFromPrimaryConfig ? settings.primaryColor ?? primaryColorConfig[0].main : '#eee'}
          onChange={setDebouncedColor}
        />
        <HexColorInput
          className={styles.colorInput}
          color={!isColorFromPrimaryConfig ? settings.primaryColor ?? primaryColorConfig[0].main : '#eee'}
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
        direccion3: ''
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

  // const [DataContacto, SetDataContacto] = useState({
  //     id: 0,
  //     nombre: '',
  //     correo: '',
  //     direccion: '',
  //     cargo: '',
  //     telofono: '',
  //     area: '',
  //     pais: '',
  //     ciudad: '',
  //     status: '',
  //     estado: '',
  //     telefono: ''
  // })

  // type AddContactData = {
  //   nombre?: string;
  //   id?: number;
  //   area?: string;
  //   direccion?: string;
  //   telefono?: string;
  //   status?: string;
  //   pais?: string;
  //   ciudad?: string;
  //   estado?: string;
  //   cargo?: string;
  // }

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

  // type AddGeneralsAddContactData = {
  //   data?: AddContactData
  // }

  type AddGeneralsDatainfoEmpresa = {
    data?: AddGeneralsData
  }

  // const initialContactlData: AddGeneralsAddContactData['data'] = {
  //   nombre: DataContacto.nombre,
  //   id: DataContacto.id,
  //   area: DataContacto.area,
  //   direccion: DataContacto.direccion,
  //   telefono: DataContacto.telofono,
  //   status: DataContacto.status,
  //   pais: DataContacto.pais,
  //   ciudad: DataContacto.ciudad,
  //   estado: DataContacto.estado,
  //   cargo:DataContacto.cargo
  // }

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
        direccion3: data.infoEmpresa[0].direccion3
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

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionHook(GetEmpresaInfo, valor.empresaId)

  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialgenearlData)

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setinfoEmpresa(prevState => ({ ...prevState, ...DataRequest.data }))
    }
  }, [DataRequest.data])

  const handleRemoveAllFiles = () => {
    SetUpFile('')
    setFiles([])
  }

  const handleChange = (field: keyof Settings | 'direction', value: Settings[keyof Settings] | Direction) => {
    // Update direction state
    if (field === 'direction') {
      setDirection(value as Direction)
    } else {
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
    event.preventDefault();
    SetUpFile('none')
    console.log(UpFile, "asdasd")
  }

  // useEffect(() => {
  //   if (DataRequest.data && typeof DataRequest.data === 'object') {
  //     SetDataContacto(prevState => ({ ...prevState, ...DataRequest.data }))
  //   }
  // }, [DataRequest.data])

  return (
    <div style={{display: 'flex'}}>
      <Grid>
          <Card>
            <CardHeader title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.InformacionGeneral}/>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{xs: 2, md:3}} >
                <Grid item xs={6}>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.NombreEmpresa}
                        name='companyname'
                        variant='outlined'
                        placeholder='Busness Name'
                        value={infoEmpresa?.infoEmpresa.map(x => x.nombre)}
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ nombre: e.target.value }] })}
                        //className={'is-[650px]'}
                      ></CustomTextField>
                    </Grid>

                    <Grid item xs={6}>
                      <CustomTextField
                        fullWidth
                        label='RNC / ID / NICK / CEDULA'
                        disabled
                        name='ID'
                        variant='outlined'
                        placeholder='PIN Code'
                        value={infoEmpresa?.infoEmpresa.map(x => x.rnc)}
                        onChange={e =>
                          setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ rnc: e.target.value }] })
                        }
                        ></CustomTextField>
                      </Grid>
                    <Grid item xs={12}>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Direccion}
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={infoEmpresa?.infoEmpresa.map(x => x.direccion1)}
                        onChange={e =>
                          setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ direccion1: e.target.value }] })
                        }
                      ></CustomTextField>
                    </Grid>
                    <Grid item xs={4}>
                    <CustomTextField
                        fullWidth
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='Countrys'
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, countryes: [{ country: e.target.value }] })}
                      >
                        {infoEmpresa.countryes.map(x => (
                          <MenuItem value={x.country} key={x.countryId}>
                            {x.country}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    </Grid>
                    <Grid item xs={4}>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={infoEmpresa?.infoEmpresa.map(x => x.ciudad)}
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ ciudad: e.target.value }] })}
                      ></CustomTextField>
                    </Grid>
                    <Grid item xs={4}> 
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={infoEmpresa?.infoEmpresa.map(x => x.estado)}
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ estado: e.target.value }] })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                    <Grid item xs={6}>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Telefono}
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={infoEmpresa?.infoEmpresa.map(x => x.direccion3)}
                        onChange={e =>
                          setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ direccion3: e.target.value }] })
                        }
                      ></CustomTextField>
                    </Grid>
                    <Grid item xs={6}>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value=''
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
              </Grid>
            </CardContent>
          </Card>
          <br/>
          <Card>
          <CardHeader title='Personalización de tu Pagina' />
            <CardContent style={{marginTop: '40px'}}>
            
            <Grid container spacing={{xs: 2, md: 8}}>
              <Grid item xs={4}  display='flex' justifyContent='center' marginLeft={50} alignItems='center' style={{borderRadius: '20px', border: 'dashed 3px #2F2B3D1F'}}>
                {UpFile.length == 0 ? (
                <div {...getRootProps({ className: 'dropzone' })}>
                <input {...getInputProps()} />
                <div className='flex items-center flex-col' style={{alignItems: 'center', alignContent: 'center', display:UpFile}}>
                  <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                    <i className='tabler-upload' />
                  </Avatar>
                  <Typography variant='h4' className='mbe-2.5'>
                    Sube tu Logo Aqui
                  </Typography>
                  <Typography>
                    PNG con Fondo Transparente 512 x 512 px máximo {' '}
                    <a href='/' onClick={e => handlerVision(e)} className='text-textPrimary no-underline'>
                      
                    </a>{' '}
                    
                  </Typography>
                  <br/>
                  <Button onClick={e => handlerVision(e)} className='btn-label-primary btn-sm'>Browse Image</Button>
                  <br/>
                  
                </div>
              </div>
                ) : null }

                  {files.length ? (
                    <>
                      <List>{fileList}</List>
                      <div className='buttons'>
                        <Button color='error' className={classNames('min-is-[150px]')} variant='outlined' onClick={handleRemoveAllFiles}>
                          Remove All
                        </Button>
                        <Button variant='contained' className={classNames('min-is-[150px]')}>
                          Upload Files
                        </Button>
                      </div>
                    </>
                  ) : null}
                </Grid>
                <Grid item xs={4} marginLeft={10} alignItems={'center'} style={{ alignItems: 'center', alignContent: 'center'}}>
                  <Typography variant='h5'>Personaliza el color de tu Pagina</Typography>
                  <br/>
                <div className='flex items-center justify-between'>
                  {primaryColorConfig.map(item => (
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
              <br/>
              <br/>
              <br/>
              <br/>
              <br/>
              <br/>
              <br/>
              <br/>

            </CardContent>
          </Card>
          <br/>
          <Grid item xs={14}>
          <Button
            size='large'
            variant='contained'
            className={classNames('min-is-[200px]')}
            onClick={() => {
              //console.log(generaldata)
            }}
            disabled={VerficacionFuntions(String(pathname.substring(3)), 'LkConfirmar', modulos)}
          >
            Confirmar
          </Button>
        </Grid>
        </Grid>

        {/* <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Principal' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre'
                        name='contactname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.contactname}
                        onChange={e => setGeneraldata({ ...generaldata, contactname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.IdContact}
                        onChange={e => setGeneraldata({ ...generaldata, IdContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.AddressContact}
                        onChange={e => setGeneraldata({ ...generaldata, AddressContact: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.CountryContact}
                        onChange={e => setGeneraldata({ ...generaldata, CountryContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.CityContact}
                        onChange={e => setGeneraldata({ ...generaldata, CityContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.stateContact}
                        onChange={e => setGeneraldata({ ...generaldata, stateContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.phoneContact}
                        onChange={e => setGeneraldata({ ...generaldata, phoneContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.emailContact}
                        onChange={e => setGeneraldata({ ...generaldata, emailContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Facturas y Pagos ' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre '
                        name='companyname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.ContactPayname}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.ContactPayID}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayID: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.ContactPayAddress}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayAddress: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.ContactPayCountry}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayCountry: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.ContactPayCity}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayCity: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.ContactPaystate}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPaystate: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.ContactPayphone}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayphone: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.ContactPayemail}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayemail: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Administrador del Sistema' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre de la Empresa'
                        name='companyname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.contactadimname}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.contactadimID}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimID: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.contactadimAddress}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimAddress: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.contactadimCountry}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimCountry: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.contactadimCity}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimCity: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.contactadimstate}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimstate: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.contactadimphone}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimphone: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.contactadimemail}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimemail: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid> */}
        
    </div>
  )
}

export default FormCompany
