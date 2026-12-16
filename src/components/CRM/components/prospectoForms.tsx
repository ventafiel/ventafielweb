'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import { Avatar, Box, Button, Divider, Grid, styled, Typography, MenuItem, CircularProgress } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { /*InsertProspecto,*/ GetVendedorById } from '@/libs/CRMApi/ProspectosRequestApi'
import { Controller, useForm } from 'react-hook-form'
import FiltroTipoPlan from '../FiltroTipoPlan'
import { GetCiudad, GetPais } from '@/libs/CRMApi/VendedoresRequest'
import type { Ciudad, Pais } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomAvatar from '@/@core/components/mui/Avatar'
import type { FormDataType } from '@/types/apps/CRM/ProspectFormTypes'

// import CustomSelectSellers from '../CustomSelectSellers'
import { useAtom } from 'jotai'
import { prospectoHasError } from './atom'
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

//import type { ProspectosTableTypes } from '../../../types/apps/CRM/ProspectosTableTypes';
//import { FormDataType } from '../../../types/apps/CRM/ClientesTableTypes';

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


type FileProp = {
  name: string
  type: string
  size: number
}
type Props = {
  handleClose: () => void;
  handlerUpdateOrInsert: (prospecto: any) => void;
  handlerCloseUpdate: () => void;
  prospeInfo: FormDataType;
}

const ProspectoForm = ({ handleClose, prospeInfo, handlerUpdateOrInsert, handlerCloseUpdate }: Props) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)


  const [/*User*/, SetUser] = useState({ sellerId: '', salePersonaName: '' })
  const [TypePlan, SetTypePlan] = useState<String>('')
  const [tipoMarketplace, setTipoMarketplace] = useState<string>('')
  const [files, setFiles] = useState<File[]>([])
  const [imagen, setImagen] = useState<string>('')

  // const [TypePlan, SetTypePlan] = useState<String>('')
  const [vendedores, setVendedores] = useState<Array<FormDataType>>([])
  const [pais, setPais] = useState<Array<Pais>>([])
  const [paisid, setPaisId] = useState(0)
  const [ciudad, setCiudad] = useState<Array<Ciudad>>([])
  const [loadingPais, setLoadingPais] = useState(true)
  const [isdisable, setIsdisable] = useState(false)
  const [SupV, setSupVe] = useState(prospeInfo.sellerId);

  const { getRootProps, getInputProps } = useDropzone({
    multiple: false,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
      setImagen('')

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        const reader = new FileReader()

        reader.onload = () => {
          setImagen(reader.result as string)
        }

        reader.readAsDataURL(file)
      }
    }
  })

  const img = files.map((file: FileProp) => (
    <img key={file.name} alt={file.name} className='single-file-image' src={URL.createObjectURL(file as any)} />
  ))


  // llenado de local
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    const UserInfo = JSON.parse(localStorage.getItem('Values')!)

    if (UserInfo) {
      SetUser(prev => {
        return ({ ...prev, sellerId: UserInfo.sellerId })
      })
    }

  }, [])

  useEffect(() => {

    if (!prospeInfo) {
      setIsdisable(false)
    }
    else {
      setIsdisable(true)

      if (prospeInfo.imageUrl) {
        setImagen(prospeInfo.imageUrl)
      }

      if (prospeInfo.tipoMarketplace) {
        setTipoMarketplace(prospeInfo.tipoMarketplace)
      }
    }

    handleSellerSelect(prospeInfo.sellerId)
  }, [prospeInfo])

  useEffect(() => {
    if (isdisable == true) {
      GetCiudad(prospeInfo.CountryId).then(response => {
        setCiudad(response)
      })
    }
  }, [isdisable])

  useEffect(() => {




    GetPais().then(response => {
      setPais(response)
      setLoadingPais(false)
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

    handleSellerSelect(prospeInfo.sellerId)
  }, [valor.sellerId])

  const {
    control,
    reset,
    handleSubmit,
    trigger,
    formState: { errors }
  } = useForm<FormDataType>({
    defaultValues: prospeInfo || {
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
      transacciones_diarias: 0,
      SucursalesAmount: 0,
      latitud: '',
      longitud: ''
    },


  });

  const [prospectoError,] = useAtom(prospectoHasError);


  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData();

      formData.append('file', file);

      const resp = await fetch(imageUploadRoutes.Empresa, {
        body: formData,
        method: 'POST'
      });

      if (!resp.ok) {
        throw new Error(`HTTP error! Status: ${resp.status}`);
      }

      const res = await resp.json();
      const { url } = res;

      if (url) {
        setImagen(url);

        return url;
      } else {
        console.error('URL not found in the response');

        return null;
      }
    } catch (error) {
      console.error('Error uploading file:', error);

      return null;
    }
  }

  const onSubmit = async (data: FormDataType) => {
    const isValid = await trigger()

    if (isValid) {
      let imageUrl = ''

      if (files.length > 0) {
        const uploadedUrl = await uploadImage(files[0])

        imageUrl = uploadedUrl || ''
      }

      const params = {
        ...data,
        companyName: data.companyName,
        vatRegistrationNumber: data.vatRegistrationNumber,
        address: data.address,
        CountryId: data.paisid,
        CityId: data.ciudadid,
        firstName: data.firstName,
        middleName: data.middleName,
        surName: data.surName,
        phoneNumber: data.phoneNumber,
        email: data.email,
        sellerId: SupV,
        salesPersonCode: valor.sellerId,
        salesPersonName: vendedores[0]?.nombre ?? '',
        TypePlan: TypePlan == "" ? "Plan Avanzado USD 9,900" : TypePlan,
        daily_transactions: data.daily_transactions,
        SucursalesAmount: data.SucursalesAmount,
        tipoMarketplace: tipoMarketplace,
        PictureDirectory: imageUrl,
        usuarioid: valor.usuarioid,
        usuarioNombre: valor.empresaName,
        usuarioCorreo: valor.correo,
        usuarioFoto: valor.imageURL,
        latitud: data.latitud,
        longitud: data.longitud
      }

      await handlerUpdateOrInsert(params)

      if (!prospectoError) {
        handlerCloseUpdate()
        reset()
        setFiles([])
        setImagen('')
      }
    }
  }

  const ValorData = (datos: String) => {
    SetTypePlan(datos)

  }

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={20} />
  }

  const handleSellerSelect = (selectedSellerId: any) => {

    setSupVe(selectedSellerId);

  }

  const OnblurEmail = (email: string) => {
    if (email) { }
  }



  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-6 p-6'>
      <Grid container spacing={4}>
        <Grid
          item
          xs={3}
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <StyledBox {...getRootProps({ className: 'dropzone' })}>
            <input {...getInputProps()} />
            {imagen ? (
              <img src={imagen} alt='Uploaded' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : files.length ? (
              img
            ) : (
              <div className='flex items-center flex-col'>
                <br />
                <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                  <i className='tabler-camera-plus' />
                </Avatar>
                <Typography variant='caption' color='textSecondary'>
                  Haz clic o arrastra una imagen aquí
                </Typography>
              </div>
            )}
          </StyledBox>
        </Grid>
        <Grid item xs={9} >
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
              <Typography>Latitud</Typography>
              <Controller
                name='latitud'
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    {...(errors.latitud && {
                      error: true,
                      helperText: 'This field is required.'
                    })}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4} lg={4}>
              <Typography>Longitud</Typography>
              <Controller
                name='longitud'
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    {...(errors.longitud && {
                      error: true,
                      helperText: 'This field is required.'
                    })}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4} lg={4}>
              <Typography>Pais</Typography>
              {loadingPais ? <CircularProgress></CircularProgress> : <Controller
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
                        <Grid container >
                          <Grid xs={2}>
                            <div>
                              {getAvatar({ avatar: option.bandera })}
                            </div>

                          </Grid>
                          <Grid xs={8}>
                            <div className='flex flex-col align-center'>
                              <Typography className='font-medium' color='text.primary'>
                                {option.nombre}
                              </Typography>

                            </div>

                          </Grid>
                        </Grid>

                      </MenuItem>
                    ))}
                  </CustomTextField>
                )}
              />}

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
                    disabled={!isdisable ? (paisid == 0 ? true : false) : false}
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

              <FiltroTipoPlan size='' ValorData={ValorData} valordefecto={String(prospeInfo?.typePlan)} />

            </Grid>
            <Grid item xs={12} sm={6} md={4} lg={4}>
              <Typography>Tipo de Empresa (Marketplace)</Typography>
              <CustomTextField
                select
                fullWidth
                value={tipoMarketplace}
                onChange={(e) => setTipoMarketplace(e.target.value)}
              >
                <MenuItem value="">Seleccionar...</MenuItem>
                <MenuItem value="Ninguna">Ninguna</MenuItem>
                <MenuItem value="Mall">Mall</MenuItem>
                <MenuItem value="Holding">Holding</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4}>
              <Typography>Cantidad de Sucursales</Typography>
              <Controller
                name='SucursalesAmount'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    type='text'
                    {...field}
                    value={formatNumberInput(field.value)}
                    onChange={(e) => field.onChange(parseNumberInput(e.target.value))}
                    fullWidth
                    {...(errors.SucursalesAmount && {
                      error: true,
                      helperText: 'This field is required.'
                    })}
                  />
                )}
              />

            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4}>
              <Typography>Transacciones Diarias por Sucursales</Typography>
              <Controller
                name='daily_transactions'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    type='text'
                    {...field}
                    value={formatNumberInput(field.value)}
                    onChange={(e) => field.onChange(parseNumberInput(e.target.value))}
                    fullWidth
                    {...(errors.daily_transactions && {
                      error: true,
                      helperText: 'This field is required.'
                    })}
                  />
                )}
              />

            </Grid>

            <Grid item xs={12} sm={4} md={4} lg={4}>
              <Typography>Latitud</Typography>
              <Controller
                name='latitud'
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    {...(errors.latitud && {
                      error: true,
                      helperText: 'This field is required.'
                    })}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4}>
              <Typography>Longitud</Typography>
              <Controller
                name='longitud'
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    {...(errors.longitud && {
                      error: true,
                      helperText: 'This field is required.'
                    })}
                  />
                )}
              />
            </Grid>
            {
              (valor.sellerId === '4'|| valor.sellerId === '281' ) && (
                <><Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography>Vendedor Asignado</Typography>
                  <CustomSelectVendedores label="" supervisor={0} onSellerSelect={handleSellerSelect} selectedSeller={String(prospeInfo?.sellerId) || String(SupV)} />
                  {/* <CustomSelectSellers supervisor={0} onSellerSelect={handleSellerSelect}
                    sellerIprop={SupV}
                  /> */}
                </Grid>
                </>
              )
            }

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

                rules={{ required: true, onBlur: (e) => OnblurEmail(e.target.value) }}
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
    </form >
  )
}

export default ProspectoForm
