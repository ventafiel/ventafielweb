'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import { Avatar, FormControlLabel, Grid, IconButton, MenuItem, Switch } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useDropzone } from 'react-dropzone'
import classnames from 'classnames'

import { Controller, useForm } from 'react-hook-form'
import { GetCiudad, GetEmpleadoByID, GetPais, EditVendedor } from '@/libs/CRMApi/VendedoresRequest'
import CustomAvatar from '@/@core/components/mui/Avatar'

import type {
  Ciudad,
  Employee,
  Pais,
  VendedoresModel,
  VendedoresTableTypes
} from '@/types/apps/CRM/VendedoresTableTypes'
import { updateVendedor } from '@/components/Tutorial/atom'
import { useAtom } from 'jotai'
import CustomSelectSellers from '../CustomSelectSellers'
import { makeStyles } from '@mui/styles'
import { GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'


type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  dataProp?: VendedoresTableTypes
}


const useStyles = makeStyles({
  avatar: {
    width: 150,
    height: 150
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: '50%'
  }
})

const DialogEditVendedor = ({ open, onClose, onCloseUpdate, dataProp }: PropCreate) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [editData, setEditData] = useState<Employee>()
  const [pais, setPais] = useState<Array<Pais>>([])
  const [ciudad, setCiudad] = useState<Array<Ciudad>>([])
  const [paisid, setPaisId] = useState(0)
  const [puedeCrear, setPuedeCrear] = useState(false)
  const [, setUpdate] = useAtom(updateVendedor)
  const [SupV, setSupVe] = useState('0');
  const [image, setImage] = useState<string | null>(null)
  const [, setFiles] = useState<File[]>([])
  const [newFoto, setNewFoto] = useState<string>("")


  const classes = useStyles()

  const getUserId = async (): Promise<number> => {
    try {
      const resp = await GetUserIDBySeller(dataProp?.sellerId);


      return Number(resp);
    } catch (error) {
      console.error('Error fetching user ID:', error);

      return 0;
    }
  }

  useEffect(() => {
    setPaisId(Number(dataProp?.paisid))
    setPuedeCrear(Boolean(dataProp?.puedeCrearVendedor))
  }, [dataProp])

  useEffect(() => {
    if (open == true && dataProp?.sellerId != 0) {
      getUserId().then((e) => {
        GetEmpleadoByID(e).then(response => {
          setEditData(response)
        })
      })
    }
  }, [open, dataProp?.sellerId])

  useEffect(() => {
    if (open == true) {
      GetPais().then(response => {
        setPais(response)
      })
    }
  }, [open])

  useEffect(() => {
    if (open == true) {
      GetCiudad(paisid).then(response => {
        setCiudad(response)
      })
    }
  }, [paisid, open])

  const handleClose = () => {
    onClose()
  }


  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
      const file = acceptedFiles[0]

      UploadFile(file)

      const reader = new FileReader()

      reader.onload = () => {
        setImage(reader.result as string)
      }

      reader.readAsDataURL(file)



    }
  })

  const UploadFile = async (paramFile: File) => {
    const file = paramFile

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

      console.log('API response:', res)

      const { url } = res

      if (url) {

        setImage(url)
        setNewFoto(url)

      } else {
        console.error('URL not found in the response')
      }
    } catch (error) {
      console.error('Error uploading file:', error)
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
      paisid: dataProp?.paisid ?? 0,
      ciudadid: dataProp?.ciudadid ?? 0,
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
        startDate: null, /// REQUERED
        status: '', /// Requered
        superVisorID: null, /// requered
        turn: 0, /// Turno
        imageUrl: '',
        pertainingCompany: '', /// requered
        urlimagen: '',
        id: 0
      }
    }
  })

  useEffect(() => {
    if (open && editData) {



      setSupVe(String(dataProp?.superViserSellerId))
      reset({
        firstName: '',
        lastName: '',
        birthDate: null,
        username: '',
        password: '',
        email: '',
        salesPersonCode: '',
        supportSellerCode: 0,
        paisid: dataProp?.paisid ?? 0,
        ciudadid: dataProp?.ciudadid ?? 0,
        cantidadVendedores: dataProp?.cantidadVendedores,
        puedeCrearVendedor: dataProp?.puedeCrearVendedor,
        employee: {
          accountType: editData?.accountType ?? 0,
          address: editData?.address ?? '',
          approaches: editData?.approaches ?? '',
          bankAccount: editData?.bankAccount ?? '',
          bloodType: editData?.bloodType ?? 0,
          cVtUrl: editData?.cVtUrl ?? '',
          calculatedSalary: editData?.calculatedSalary ?? 0,
          civilStatus: editData?.civilStatus ?? '',
          codEmployeer: editData?.codEmployeer ?? '',
          commentSupervisor: editData?.commentSupervisor ?? '',
          companySelected: editData?.companySelected ?? '',
          conductUrl: editData?.conductUrl ?? '',
          contractUrl: editData?.contractUrl ?? '',
          createdAt: editData?.createdAt ?? new Date(),
          dateOfBirth: editData?.dateOfBirth ?? new Date(),
          deparmentId: editData?.deparmentId ?? 0,
          depurateDate: editData?.depurateDate ?? null,
          direcctionID: editData?.direcctionID ?? 0,
          documentNumber: editData?.documentNumber ?? '',
          documentUrl: editData?.documentUrl ?? '',
          email: editData?.email ?? '',
          extension: editData?.extension ?? '',
          fleet: editData?.fleet ?? '',
          formPayment: editData?.formPayment ?? '',
          isContractor: editData?.isContractor ?? false,
          isForeigner: editData?.isForeigner ?? false,
          lastName: editData?.lastName ?? '',
          lastSalary: editData?.lastSalary ?? 0,
          license: editData?.license ?? '',
          mapsUrl: editData?.mapsUrl ?? '',
          medicalAnalysisUrl: editData?.medicalAnalysisUrl ?? '',
          motiveForDeletion: editData?.motiveForDeletion ?? '',
          name: editData?.name ?? '',
          no_Pase: editData?.no_Pase ?? '',
          noteRRHH: editData?.noteRRHH ?? '',
          payrollType: editData?.payrollType ?? '',
          phoneNumber: editData?.phoneNumber ?? '',
          positionID: editData?.positionID ?? 0,
          profession: editData?.profession ?? '',
          qtyChildren: editData?.qtyChildren ?? 0,
          requirements: editData?.requirements ?? '',
          salary: editData?.salary ?? 0,
          secondLastName: editData?.secondLastName ?? '',
          secondName: editData?.secondName ?? '',
          sex: editData?.sex ?? '',
          startDate: editData?.startDate ?? new Date(),
          status: editData?.status ?? '',
          superVisorID: editData?.superVisorID ?? 0,
          turn: editData?.turn ?? '',
          imageUrl: editData?.imageUrl ?? '',
          pertainingCompany: editData?.pertainingCompany ?? '',
          urlimagen: editData?.urlimagen ?? '',
          UserID: dataProp?.empleadoid ?? 0,
          id: editData?.id ?? 0
        }
      })
    }
  }, [open, editData, reset])

  const onSubmit = async (data: VendedoresModel) => {
    const isValid = await trigger()

    if (isValid) {

      const foto = newFoto

      const params = {
        ...data,
        employeeid: dataProp?.empleadoid ?? 0,
        usuarioid: dataProp?.usuarioid ?? 0,
        firstName: data.employee.name,
        lastName: data.employee.lastName,
        birthDate: new Date(data.employee.dateOfBirth ?? '2024-10-03T04:00:00.000Z'),
        username: data.employee.name.charAt(0) + data.employee.lastName,
        password: data.password,
        email: data.employee.email,
        salesPersonCode: '',
        supportSellerCode: Number(SupV),
        paisid: data?.paisid ?? 0,
        ciudadid: data?.ciudadid ?? 0,
        cantidadVendedores: data?.cantidadVendedores ?? 0,
        puedeCrearVendedor: data?.puedeCrearVendedor ?? false,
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
          companySelected: data.employee.pertainingCompany,
          conductUrl: data.employee.conductUrl,
          contractUrl: data.employee.contractUrl,
          createdAt: data.employee.createdAt,
          dateOfBirth: new Date(data.employee.dateOfBirth ?? '2024-10-03T04:00:00.000Z'), // REQUERED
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
          startDate: new Date(data.employee.startDate ?? '2024-10-03T04:00:00.000Z'), // REQUERED
          status: data.employee.status, // Requered
          superVisorID: Number(valor.sellerId), // Requered
          turn: data.employee.turn, // Turno
          imageUrl: foto == "" ? data.employee.imageUrl : foto,
          pertainingCompany: data.employee.pertainingCompany, // Requered
          urlimagen: foto == "" ? data.employee.imageUrl : foto,
          UserID: data.employee.UserID,
          Id: data.employee.id
        }
      }

      EditVendedor(params).then(() => {
        setUpdate(prev => !prev)
      })
      onCloseUpdate()
      reset()
      setImage(null)
      setNewFoto("")
    }
  }


  const handleSellerSelect = (selectedSellerId: string) => {
    setSupVe(selectedSellerId);

    // setSeller(selectedSellerId)
  }

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={20} />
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
            Editar Vendedor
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
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <div {...getRootProps()} style={{ display: 'inline-block' }} className='step-23'>
                    <input {...getInputProps()} />
                    <IconButton component='span' sx={{ marginRight: 10 }}>
                      <Avatar variant='circular' className={classes.avatar}>
                        {image ? (
                          <img src={image} alt='Uploaded' className={classes.image} />
                        ) : dataProp?.foto ? (
                          <img src={String(dataProp?.foto)} alt='Uploaded' className={classes.image} />
                        ) : (
                          <i className={classnames('tabler-camera-plus', 'text-[50px]')} />
                        )}
                      </Avatar>
                    </IconButton>
                  </div>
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
                        rules={{ required: true }}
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
                        rules={{ required: true }}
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
                        render={({ field }) => {
                          const formattedDate = field.value ? new Date(field.value).toISOString().split('T')[0] : ''

                          return (
                            <CustomTextField
                              {...field}
                              value={formattedDate}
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
                          )
                        }}
                      />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Fecha de ingreso</Typography>
                      <Controller
                        name='employee.startDate'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => {
                          const formattedDate = field.value ? new Date(field.value).toISOString().split('T')[0] : ''

                          return (
                            <CustomTextField
                              {...field}
                              value={formattedDate}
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
                          )
                        }}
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
                        name='employee.pertainingCompany' ///// esto tengo que revisarlo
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
                    {
                      valor.sellerId === '4' && (
                        <>
                          <Grid container spacing={4}>
                            {/* Custom Select for Supervisor Vendors */}
                            <Grid item xs={12} sm={8} md={2} lg={4} className='ml-2' style={{ marginTop: '16px' }}>
                              <Typography>Supervisor</Typography>
                              <CustomSelectSellers supervisor={0} onSellerSelect={handleSellerSelect}
                                sellerIprop={SupV}

                              />
                            </Grid>

                            {/* Switch for "Puede crear más vendedores?" */}
                            <Grid item xs={12} sm={8} md={2} lg={2} style={{ marginTop: '16px' }}>
                              <Typography>Puede crear más vendedores?</Typography>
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
                                          field.onChange(e.target.checked);
                                          setPuedeCrear(prev => !prev);
                                          reset(formValues => ({
                                            ...formValues,
                                            cantidadVendedores: 0
                                          }));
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

                            {/* Input for "Cantidad de vendedores" */}
                            <Grid item xs={12} sm={8} md={2} lg={2} style={{ marginTop: '16px' }}>
                              <Typography>Cantidad de vendedores</Typography>
                              <Controller
                                name='cantidadVendedores'
                                control={control}
                                rules={{
                                  required: puedeCrear ? true : false,
                                  validate: value => {
                                    if (puedeCrear && value === 0) {

                                      return 'La cantidad de vendedores debe ser al menos 1.';

                                    }


                                    return true;
                                  }
                                }}
                                render={({ field }) => (
                                  <CustomTextField
                                    {...field}
                                    fullWidth
                                    type='text'
                                    value={formatNumberInput(field.value)}
                                    onChange={(e) => field.onChange(parseNumberInput(e.target.value))}
                                    disabled={!puedeCrear}
                                    error={!!errors.cantidadVendedores}
                                    helperText={errors.cantidadVendedores ? errors.cantidadVendedores.message : ''}
                                  />
                                )}
                              />
                            </Grid>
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

export default DialogEditVendedor
