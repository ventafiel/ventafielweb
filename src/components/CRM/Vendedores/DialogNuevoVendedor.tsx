'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import { Avatar, Box, FormControlLabel, Grid, MenuItem, styled, Switch } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useDropzone } from 'react-dropzone'
import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes'

import { Controller, useForm } from 'react-hook-form'
import { GetCiudad, GetPais, InsertVendedor } from '@/libs/CRMApi/VendedoresRequest'
import type { Ciudad, Pais, VendedoresModel } from '@/types/apps/CRM/VendedoresTableTypes'
import Swal from 'sweetalert2'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { updateVendedor } from '@/components/Tutorial/atom'
import { useAtom } from 'jotai'
import { UseLogin } from '@/store/loginStore'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import './vendorStyles.css'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'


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

const DialogNuevoVendedor = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [files, setFiles] = useState<File[]>([])
  const [pais, setPais] = useState<Array<Pais>>([])
  const [ciudad, setCiudad] = useState<Array<Ciudad>>([])
  const [paisid, setPaisId] = useState(0)
  const [puedeCrear, setPuedeCrear] = useState(false)
  const [, setImage] = useState<string | null>(null)
  const [, setUpdate] = useAtom(updateVendedor)
  const [IsValidEmail, SetIsValidEmail] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [identificacionGuions, setIdentificacionGuions] = useState<boolean>(false)
  const [identificacionLongitud, setIdentificacionLongitud] = useState<boolean>(true)


  const handleClose = () => {
    setFiles([])
    onClose()
  }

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

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))

      const file = acceptedFiles[0]
      const reader = new FileReader()

      reader.onload = () => {
        setImage(reader.result as string)
      }

      reader.readAsDataURL(file)
    }
  })

  const img = files.map((file: FileProp) => (
    <img key={file.name} alt={file.name} className='single-file-image' src={URL.createObjectURL(file as any)} />
  ))

  const UploadFile = async () => {
    if (files.length > 0 && files.length === 1) {
      const file = files[0]

      const formulario = new FormData()

      formulario.append('file', file)

      try {
        const resp = await fetch(imageUploadRoutes.Empresa, {
          body: formulario,
          method: 'POST'
        })

        if (!resp.ok) {
          throw new Error(`HTTP error! Status: ${resp.status}`)
        }

        const res = await resp.json()


        const { url } = res

        if (url) {

          return url

        } else {
          console.error('URL not found in the response')
        }
      } catch (error) {
        console.error('Error uploading file:', error)
      }
    }

    return null;
  }



  const {
    control,
    reset,
    handleSubmit,
    trigger,

    formState: { errors }
  } = useForm<VendedoresModel>({
    defaultValues: {
      firstName: '',
      lastName: '',
      birthDate: null,
      username: '',
      password: '',
      email: '',
      salesPersonCode: '',
      supportSellerCode: 0,
      paisid: null,
      ciudadid: null,
      cantidadVendedores: 0,
      puedeCrearVendedor: false,
      employee: {
        accountType: 0,
        address: '', /// REQUERED
        approaches: '',
        bankAccount: '',
        bloodType: null, /// REQUERED
        cVtUrl: '',
        calculatedSalary: 0,
        civilStatus: 0, /// REQUERED
        codEmployeer: '',
        commentSupervisor: '',
        companySelected: '',
        conductUrl: '',
        contractUrl: '',
        createdAt: '',
        dateOfBirth: null, /// REQUERED
        deparmentId: null, /// Requered
        depurateDate: null,
        direcctionID: null, /// REQUERED
        documentNumber: '', /// REQUERED
        documentUrl: '',
        email: '', /// REQUERED
        extension: '',
        fleet: '',
        formPayment: 0,
        isContractor: false, /// REQUERED
        isForeigner: false, /// REQUERED
        lastName: '', /// REQUERED
        lastSalary: '',
        license: '',
        mapsUrl: '',
        medicalAnalysisUrl: '',
        motiveForDeletion: '',
        name: '', /// REQUERED
        no_Pase: '',
        noteRRHH: '',
        payrollType: 0,
        phoneNumber: '', /// REQUERED
        positionID: null, /// Requered
        profession: '',
        qtyChildren: '',
        requirements: '',
        salary: 0,
        secondLastName: '',
        secondName: '',
        sex: 0, /// REQUERED
        cellType: 0,
        startDate: null, /// REQUERED
        status: '', /// Requered
        superVisorID: null, /// requered
        turn: 0, /// Turno
        imageUrl: '',
        pertainingCompany: '', /// requered
        urlimagen: '/static/images/avatar-2.jpg'
      },

    },
  })

  // Si cierra el dialogo se limpian los input, PUEDEN COMENTAR SI ESTAN EN TEST
  useEffect(() => {
    if (!open) {
      reset()
      setFiles([])
      setPaisId(0)
      setCiudad([])
      SetIsValidEmail(false)
      setIdentificacionGuions(false)
      setIdentificacionLongitud(true)
    }
  }, [open, reset])

  const onSubmit = async (data: VendedoresModel) => {
    const isValid = await trigger()

    if (isValid) {

      try {
        setLoading(true)

        const urlFotoVendedor = await UploadFile()

        const params = {
          ...data,
          firstName: data.employee.name,
          lastName: data.employee.lastName,
          birthDate: new Date(),
          username: data.employee.email,
          password: data.password,
          email: data.employee.email,
          salesPersonCode: '',
          supportSellerCode: valor.sellerId,
          paisid: data.paisid,
          ciudadid: data.ciudadid,
          cantidadVendedores: data.cantidadVendedores,
          puedeCrearVendedor: data.puedeCrearVendedor,
          employee: {
            accountType: data.employee.accountType,
            address: data.employee.address, // REQUERED
            approaches: data.employee.approaches,
            bankAccount: data.employee.bankAccount,
            bloodType: data.employee.bloodType, // REQUERED
            cVtUrl: data.employee.cVtUrl,
            calculatedSalary: data.employee.calculatedSalary,
            civilStatus: data.employee.civilStatus, // REQUERED
            codEmployeer: data.employee.codEmployeer,
            commentSupervisor: data.employee.commentSupervisor,
            companySelected: 'TB',
            conductUrl: data.employee.conductUrl,
            contractUrl: data.employee.contractUrl,
            createdAt: data.employee.createdAt,
            dateOfBirth: new Date(), // REQUERED
            deparmentId: data.employee.deparmentId, // Requered
            depurateDate: data.employee.depurateDate,
            direcctionID: data.employee.direcctionID, // REQUERED
            documentNumber: data.employee.documentNumber, // REQUERED
            documentUrl: data.employee.documentUrl,
            email: data.employee.email, // REQUERED
            extension: data.employee.extension,
            fleet: data.employee.fleet,
            formPayment: data.employee.formPayment,
            isContractor: data.employee.isContractor,
            isForeigner: data.employee.isForeigner, // REQUERED
            lastName: data.employee.lastName, // REQUERED
            lastSalary: data.employee.lastSalary,
            license: data.employee.license,
            mapsUrl: data.employee.mapsUrl,
            medicalAnalysisUrl: data.employee.medicalAnalysisUrl,
            motiveForDeletion: data.employee.motiveForDeletion,
            name: data.employee.name, // REQUERED
            no_Pase: data.employee.no_Pase,
            noteRRHH: data.employee.noteRRHH,
            payrollType: data.employee.payrollType,
            phoneNumber: data.employee.phoneNumber, // REQUERED
            positionID: data.employee.positionID, // Requered
            profession: data.employee.profession,
            qtyChildren: data.employee.qtyChildren,
            requirements: data.employee.requirements,
            salary: data.employee.salary,
            secondLastName: data.employee.secondLastName,
            secondName: data.employee.secondName,
            sex: data.employee.sex, // REQUERED
            cellType: data.employee.cellType,
            startDate: new Date(), // REQUERED
            status: data.employee.status, // Requered
            superVisorID: Number(valor.sellerId), // Requered
            turn: data.employee.turn, // Turno
            imageUrl: urlFotoVendedor ? urlFotoVendedor : '',
            pertainingCompany: 'TB', // Requered
            urlimagen: urlFotoVendedor ? urlFotoVendedor : ''
          }
        }

        const response = await InsertVendedor(params)

        if (String(response) === 'true') {
          await Swal.fire({
            icon: 'success',
            title: 'Vendedor',
            text: 'Vendedor creado con éxito',
            customClass: {
              container: 'my-swal'
            }
          })

          setUpdate(prev => !prev)
          onCloseUpdate()
          setFiles([])
          reset()
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Vendedor',
            text: `Error from server: ${response}`,
            customClass: {
              container: 'my-swal'
            }
          })
        }

      } catch (error) {
        console.error(error)

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Ocurrió un error inesperado'
        })
      } finally {
        setLoading(false)
      }
    }
  }

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={20} />
  }

  function validarCorreo(correo: string): boolean {
    // Expresión regular básica para validar correos electrónicos
    const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    return patronCorreo.test(correo);
  }


  const VendorExist = UseLogin(state => state.VerifyEmial)

  const ValidaCorreo = async (correo: string) => {

    if (validarCorreo(correo) === false) {
      SetIsValidEmail(false)
      Swal.fire({
        icon: 'error',
        title: 'Error de correo',
        text: 'El correo digitado no es valido'
        , customClass: {
          container: 'my-swal'
        }
      })

      return;
    }


    if (correo === '') {
      SetIsValidEmail(true)

      return
    }

    const Request = await VendorExist(correo)

    if (Request === 'NoVendor') {
      SetIsValidEmail(true)
    } else {
      SetIsValidEmail(false)
      Swal.fire({
        icon: 'error',
        title: 'Error de correo',
        text: 'El correo digitado ya esta siendo ocupado por otro vendedor, Favor de digitar otro correo'
        , customClass: {
          container: 'my-swal'
        }
      })
    }

    //SetIsValidEmail(false)
  }

  const identificacionContainsGuions = (value: string) => {
    if (value.includes('-')) {
      setIdentificacionGuions(true)
      Swal.fire({
        icon: 'error',
        title: 'Error de Identificacion',
        text: 'El campo no debe contener guiones',
        customClass: {
          container: 'my-swal'
        }
      })
    } else {
      setIdentificacionGuions(false)
    }

    return;
  }

  const identificacionLongitudValida = (value: string) => {
    if (value.length < 6 || value.length > 11) {
      setIdentificacionLongitud(true)
      Swal.fire({
        icon: 'error',
        title: 'Error de Identificacion',
        text: 'La identificación debe tener 11 caracteres',
        customClass: {
          container: 'my-swal'
        }
      })
    } else {
      setIdentificacionLongitud(false)
    }

    return;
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
            width: '85%',
            maxWidth: 'none',
            maxHeight: 'none'
          }
        }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Nuevo Vendedor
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
                  <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Primer Nombre</Typography>
                      <Controller
                        name='employee.name'
                        control={control}
                        rules={{
                          required: 'Este campo es obligatorio.',
                          validate: value => {
                            if (!value.trim()) {
                              return 'El nombre no puede estar vacío.'
                            }

                            if (/\s/.test(value)) {
                              return 'El nombre no debe contener espacios.'
                            }

                            return true
                          }
                        }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.employee?.name && { error: true, helperText: errors.employee?.name.message })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Primer Apellido</Typography>
                      <Controller
                        name='employee.lastName'
                        control={control}
                        rules={{
                          required: 'Este campo es obligatorio.',
                          validate: value => {
                            if (!value.trim()) {
                              return 'El Apellido no puede estar vacío.'
                            }

                            if (/\s/.test(value)) {
                              return 'El apellido no debe contener espacios.'
                            }

                            return true
                          }
                        }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.employee?.lastName && {
                              error: true,
                              helperText: errors.employee?.lastName.message
                            })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Identificacion</Typography>
                      <Controller
                        name='employee.documentNumber'
                        control={control}
                        rules={{ required: true, onBlur: (e) => {identificacionContainsGuions(e.target.value);
                                                                identificacionLongitudValida(e.target.value) }}}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.employee?.documentNumber && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Correo Electrónico</Typography>
                      <Controller
                        name='employee.email'
                        control={control}
                        rules={{ required: true, onBlur: (e) => ValidaCorreo(e.target.value) }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.employee?.email && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Celular</Typography>
                      <Controller
                        name='employee.phoneNumber'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.employee?.phoneNumber && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Tipo de SmartPhone</Typography>
                      <Controller
                        name='employee.cellType'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.cellType && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            <MenuItem value={0}>Android</MenuItem>
                            <MenuItem value={1}>IOS</MenuItem>
                            <MenuItem value={2}>Ambos</MenuItem>
                          </CustomTextField>
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Direccion</Typography>
                      <Controller
                        name='employee.address'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            {...(errors.employee?.address && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid>
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Fecha de Nacimiento</Typography>
                      <Controller
                        name='employee.dateOfBirth'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            type='date'
                            fullWidth
                            InputLabelProps={{
                              shrink: true
                            }}
                            {...(errors.employee?.dateOfBirth && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Fecha de ingreso</Typography>
                      <Controller
                        name='employee.startDate'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            type='date'
                            fullWidth
                            InputLabelProps={{
                              shrink: true
                            }}
                            {...(errors.employee?.startDate && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          />
                        )}
                      />
                    </Grid> */}

                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Tipo de Sangre</Typography>
                      <Controller
                        name='employee.bloodType'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.bloodType && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            <MenuItem value={0}>O-</MenuItem>
                            <MenuItem value={1}>O+</MenuItem>
                            <MenuItem value={2}>A-</MenuItem>
                            <MenuItem value={3}>A+</MenuItem>
                            <MenuItem value={4}>B-</MenuItem>
                            <MenuItem value={5}>B+</MenuItem>
                            <MenuItem value={6}>AB-</MenuItem>
                            <MenuItem value={7}>AB+</MenuItem>
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Estado civil</Typography>
                      <Controller
                        name='employee.civilStatus'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.civilStatus && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            <MenuItem value={0}>Soltero/a</MenuItem>
                            <MenuItem value={1}>Casado/a</MenuItem>
                            <MenuItem value={3}>Divorciado/a</MenuItem>
                            <MenuItem value={4}>Viudo/a</MenuItem>
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}

                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Empresa a la que pertenece</Typography>
                      <Controller
                        name='employee.pertainingCompany'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.pertainingCompany && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            <MenuItem value='TB'>Tennos Business</MenuItem>
                            <MenuItem value='RB'>Rabbey Technology</MenuItem>
                            <MenuItem value='MTR'>MagyTrack</MenuItem>
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}
                    <Grid item xs={12} sm={8} md={4} lg={4}>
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
                                <div className='flex justify-start'>
                                  <div className='pr-2'>
                                    {getAvatar({ avatar: option.bandera })}
                                  </div>
                                  <div>
                                    {option.nombre}
                                  </div>
                                </div>
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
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
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Sexo</Typography>
                      <Controller
                        name='employee.sex'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.sex && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            <MenuItem value={0}>Masculino</MenuItem>
                            <MenuItem value={1}>Femenino</MenuItem>
                          </CustomTextField>
                        )}
                      />
                    </Grid>
                    {
                      valor.sellerId === '4' && (
                        <>
                          <Grid item xs={12} sm={8} md={4} lg={4}>
                            <Typography>Puede crear mas vendedores?</Typography>
                            <Controller
                              name='puedeCrearVendedor'
                              control={control}
                              rules={{ required: false }}
                              render={({ field }) => (
                                <FormControlLabel
                                  control={
                                    <Switch
                                      {...field}
                                      checked={field.value || false}
                                      onChange={e => {
                                        field.onChange(e.target.checked)
                                        setPuedeCrear(prev => !prev)
                                        reset(formValues => ({
                                          ...formValues,
                                          cantidadVendedores: 0
                                        }))
                                      }}
                                      color='primary'
                                    />
                                  }
                                  label={field.value ? 'Sí' : 'No'}
                                />
                              )}
                            />
                            {errors.puedeCrearVendedor && <Typography color='error'>This field is required.</Typography>}
                          </Grid>
                          <Grid item xs={12} sm={8} md={4} lg={4}>
                            <Typography>Cantidad de vendedores</Typography>
                            <Controller
                              name='cantidadVendedores'
                              control={control}
                              rules={{
                                required: puedeCrear ? true : false,
                                validate: value => {
                                  if (puedeCrear && value === 0) {
                                    return 'La cantidad de vendedores debe ser al menos 1.'
                                  }

                                  return true
                                }
                              }}
                              render={({ field }) => (
                                <CustomTextField
                                  {...field}
                                  fullWidth
                                  type='text'
                                  value={formatNumberInput(field.value)}
                                  onChange={(e) => field.onChange(parseNumberInput(e.target.value))}
                                  disabled={puedeCrear ? false : true}
                                  error={!!errors.cantidadVendedores}
                                  helperText={errors.cantidadVendedores ? errors.cantidadVendedores.message : ''}
                                />
                              )}
                            />
                          </Grid>
                        </>
                      )
                    }
                  </Grid>
                </Grid>
                <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center' className='mt-6'>
                  <Grid item>
                    <Button onClick={handleClose} variant='tonal' color='secondary'>
                      Cancelar
                    </Button>
                  </Grid>

                  <Grid item>

                    <Button variant='contained' type='submit' className='is-full sm:is-auto'
                      disabled={
                        IsValidEmail === false ||
                        loading === true ||
                        identificacionGuions === true ||
                        identificacionLongitud === true
                      }>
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

export default DialogNuevoVendedor
