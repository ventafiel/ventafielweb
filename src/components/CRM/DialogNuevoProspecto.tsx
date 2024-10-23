'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import { Avatar, Box, Divider, Grid, styled, MenuItem } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useDropzone } from 'react-dropzone'
import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes'
import { InsertProspecto, GetVendedorById } from '@/libs/CRMApi/ProspectosRequestApi'
import { Controller, useForm } from 'react-hook-form'
import FiltroTipoPlan from './FiltroTipoPlan'
import { GetCiudad, GetPais } from '@/libs/CRMApi/VendedoresRequest'
import type { Ciudad, Pais } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomAvatar from '@/@core/components/mui/Avatar'

type FormDataType = {
  nombre?: string
  companyName: string
  vatRegistrationNumber: string
  address: string
  pais: string

  // city: string
  CountryId: string
  CityId: string
  firstName: string
  middleName: string
  surName: string
  phoneNumber: string
  email: string
  sellerId: number
  fullName: string
  isEnabled: boolean
  type?: number
  daily_transactions: number
  SucursalesAmount: number
  paisid: number
  ciudadid: number
}

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  data?: ProspectosTableTypes
}

type FileProp = {
  name: string
  type: string
  size: number
}

const StyledBox = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '219px', // Ajusta el tamaño según tus necesidades
  height: '219px', // Ajusta el tamaño según tus necesidades
  borderRadius: '50%', // Hace que el área sea circular
  border: '2px  #ccc',
  overflow: 'hidden',
  backgroundColor: '#EEEDF0',
  position: 'relative',
  '& input': {
    display: 'none'
  },
  '& img': {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  }
}))

const DialogNuevoProspecto = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    onClose()
  }

  const [files, setFiles] = useState<File[]>([])
  const [vendedores, setVendedores] = useState<Array<FormDataType>>([])

  //const [value, setValue] = useState<FormDataType>()

  // States
  //const [salesName, SetSalesName] = useState<any>('')
  const [TypePlan, SetTypePlan] = useState<String>('')
  const [pais, setPais] = useState<Array<Pais>>([])
  const [paisid, setPaisId] = useState(0)
  const [ciudad, setCiudad] = useState<Array<Ciudad>>([])

  const { getRootProps, getInputProps } = useDropzone({
    multiple: false,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
    }
  })

  const img = files.map((file: FileProp) => (
    <img key={file.name} alt={file.name} className='single-file-image' src={URL.createObjectURL(file as any)} />
  ))

  /* useEffect(() => {
    GetSellers(valor.sellerId).then(response => {
      if (Array.isArray(response)) {
        console.log(response)
        setVendedores(response)
      }
    })
  }, [open]) */

  useEffect(() => {
    GetPais().then(response => {
      setPais(response)
    })
  }, [])

  useEffect(() => {
    if (paisid !== 0) {
      GetCiudad(paisid).then(response => {
        setCiudad(response)
      })
    }
  }, [paisid])

  useEffect(() => {
    GetVendedorById(valor.sellerId).then(response => {
      setVendedores([response])
    })
  }, [valor.sellerId])

  const {
    control,
    reset,
    handleSubmit,
    trigger,
    formState: { errors }
  } = useForm<FormDataType>({
    defaultValues: {
      companyName: '',
      vatRegistrationNumber: '',
      address: '',

      // city: '',
      CountryId: '',
      CityId: '',
      firstName: '',
      middleName: '',
      surName: '',
      phoneNumber: '',
      email: '',
      sellerId: valor.SellerId,
      fullName: '',
      isEnabled: false,
      paisid: 0,
      ciudadid: 0,
      daily_transactions: 0,
      SucursalesAmount: 0
    }
  })

  const onSubmit = async (data: FormDataType) => {
    const isValid = await trigger()

    if (isValid) {

      const params = {
        ...data,
        companyName: data.companyName,
        vatRegistrationNumber: data.vatRegistrationNumber,
        address: data.address,
        CountryId: data.paisid,
        CityId: data.ciudadid,

        // city: data.city,
        firstName: data.firstName,
        middleName: data.middleName,
        surName: data.surName,
        phoneNumber: data.phoneNumber,
        email: data.email,
        sellerId: valor.sellerId,
        salesPersonCode: valor.sellerId,
        salesPersonName: vendedores[0]?.nombre ?? '',
        TypePlan: TypePlan,
        daily_transactions: data.daily_transactions,
        SucursalesAmount: data.SucursalesAmount
      }

      InsertProspecto(params)
      onCloseUpdate()
      reset()
    }
  }


  const ValorData = (datos: String) => {
    SetTypePlan(datos)
    console.log(datos, 'desde datos')

  }

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        sx={{
          '& .MuiDialog-paper': {
            overflow: 'visible',
            width: '85%', // Cambia este valor para ajustar el ancho
            maxWidth: 'none', // Evita que el ancho esté limitado
            maxHeight: 'none'
          }
        }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Nuevo Prospecto
          </Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '5px', right: '5px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-6 p-6'>
              <Grid container spacing={4}>
                <Grid
                  item
                  xs={3}
                  style={{
                    display: 'flex',
                    justifyContent: 'center', // Centra horizontalmente (opcional)
                    alignItems: 'center' // Centra verticalmente // Ajusta la altura del contenedor
                  }}
                >
                  <StyledBox {...getRootProps({ className: 'dropzone' })}>
                    <input {...getInputProps()} />
                    {data ? (
                      <img src={String(data)} alt='Uploaded' />
                    ) : files.length ? (
                      img
                    ) : (
                      <div className='flex items-center flex-col'>
                        <br />
                        <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                          <i className='tabler-camera-plus' />
                        </Avatar>
                      </div>
                    )}
                  </StyledBox>
                </Grid>
                <Grid item xs={9}>
                  <Grid container spacing={2} display='flex'>
                    <Grid item xs={12}>
                      <div className='pb-5'>
                        <Typography>Información de la empresa</Typography>
                      </div>
                      <Divider className='mb-3' />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4} lg={4}>
                      <Typography>Nombre de la compañia</Typography>
                      <Controller
                        name='companyName'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.companyName && { error: true, helperText: 'This field is required.' })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4} lg={4}>
                      <Typography>RNC</Typography>
                      <Controller
                        name='vatRegistrationNumber'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.vatRegistrationNumber && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4} lg={4}>
                      <Typography>Direccion</Typography>
                      <Controller
                        name='address'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.address && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4} lg={4}>
                      <Typography>Pais</Typography>
                      <Controller
                        name='paisid'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors?.paisid && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            {pais?.map(option => (
                              <MenuItem
                                key={option.paisid}
                                value={option.paisid}
                                onClick={() => {
                                  setPaisId(option.paisid)
                                }}
                              >
                                <div>
                                  {getAvatar({ avatar: option.bandera })}
                                </div>
                                <div className='flex flex-col'>
                                  <Typography className='font-medium' color='text.primary'>
                                    {option.nombre}
                                  </Typography>

                                </div>

                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                      {/* <Typography>Pais</Typography>
                      <Controller
                        name='pais'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.address && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      /> */}
                    </Grid>
                    <Grid item xs={12} sm={6} md={4} lg={4}>
                      <Typography>Ciudad</Typography>
                      <Controller
                        name='ciudadid'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            disabled={paisid == 0 ? true : false}
                            {...(errors.ciudadid && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            {ciudad?.map(option => (
                              <MenuItem key={option.ciudadid} value={option.ciudadid}>
                                {option.nombre}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                      {/* <Typography>Ciudad</Typography>
                      <Controller
                        name='city'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.city && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      /> */}

                    </Grid>
                    <Grid item xs={12} sm={6} md={4} lg={4}>
                      <Typography>Tipo de Plan</Typography>

                      <FiltroTipoPlan size='' ValorData={ValorData} />

                    </Grid>
                    <Grid item xs={12} sm={4} md={2} lg={2}>
                      <Typography>Transacciones Diarias</Typography>
                      <Controller
                        name='daily_transactions'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            type='number'
                            {...field}
                            fullWidth
                            {...(errors.daily_transactions && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />

                    </Grid>
                    <Grid item xs={12} sm={4} md={2} lg={2}>
                      <Typography>Cantidad de Sucursales</Typography>
                      <Controller
                        name='SucursalesAmount'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            type='number'
                            {...field}
                            fullWidth
                            {...(errors.SucursalesAmount && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />

                    </Grid>
                  </Grid>

                  <Grid
                    container
                    spacing={2}
                    display='flex'
                    justifyContent='center'
                    alignItems='center'
                    className='mt-10'
                  >
                    <Grid item xs={12}>
                      <div className='pb-5'>
                        <Typography>Contacto Principal</Typography>
                      </div>
                      <Divider className='mb-3' />
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                      <Typography>Nombre</Typography>
                      <Controller
                        name='firstName'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.firstName && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                    {/* <Grid item xs={12} sm={4} md={4} lg={4}>
                      <Typography>Segundo Nombre</Typography>
                      <Controller
                        name='middleName'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.middleName && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid> */}
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                      <Typography>Apellido</Typography>
                      <Controller
                        name='surName'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.surName && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={6} lg={6}>
                      <Typography>Correo Electrónico</Typography>
                      <Controller
                        name='email'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.email && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={6} lg={6}>
                      <Typography>Telefono</Typography>
                      <Controller
                        name='phoneNumber'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.phoneNumber && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Grid>
                <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center' className='mt-6'>
                  <Grid item>
                    <Button onClick={handleClose} variant='tonal' color='secondary'>
                      Cancelar
                    </Button>
                  </Grid>

                  <Grid item>
                    <Button variant='contained' type='submit' className='is-full sm:is-auto'>
                      Guardar
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogNuevoProspecto
