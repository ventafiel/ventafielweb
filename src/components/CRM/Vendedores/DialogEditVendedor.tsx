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

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useDropzone } from 'react-dropzone'

import { Controller, useForm } from 'react-hook-form'
import { GetEmpleadoByID } from '@/libs/CRMApi/VendedoresRequest'
import { EditVendedor } from '@/libs/CRMApi/VendedoresRequest'
import type { Employee, VendedoresModel, VendedoresTableTypes } from '@/types/apps/CRM/VendedoresTableTypes'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  dataProp?: VendedoresTableTypes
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

const DialogEditVendedor = ({ open, onClose, onCloseUpdate, dataProp }: PropCreate) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [editData, setEditData] = useState<Employee>()

  useEffect(() => {
    if (open == true) {
      GetEmpleadoByID(dataProp?.empleadoid).then(response => {
        setEditData(response)
      })
    }
  }, [open])

  const handleClose = () => {
    onClose()
  }

  const [files, setFiles] = useState<File[]>([])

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
        urlimagen: '/static/images/avatar-2.jpg',
        id: 0
      }
    }
  })

  useEffect(() => {
    if (open && editData) {
      reset({
        firstName: '',
        lastName: '',
        birthDate: null,
        username: '',
        password: '',
        email: '',
        salesPersonCode: '',
        supportSellerCode: 0,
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
        supportSellerCode: valor.sellerId,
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
          imageUrl: data.employee.imageUrl,
          pertainingCompany: data.employee.pertainingCompany, // Requered
          urlimagen: data.employee.urlimagen,
          UserID: data.employee.UserID,
          Id: data.employee.id
        }
      }

      EditVendedor(params)
      onCloseUpdate()
      reset()
    }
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
                    {dataProp?.foto ? (
                      <img src={String(dataProp.foto)} alt='Uploaded' />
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
                      <Typography>Contacto</Typography>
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
                    <Grid item xs={12} sm={8} md={4} lg={4}>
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
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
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
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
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
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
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

                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Gerencia</Typography>
                      <Controller
                        name='employee.direcctionID'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.direcctionID && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            {gerencia?.map(option => (
                              <MenuItem key={option.id} value={option.id}>
                                {option.name}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Cargo</Typography>
                      <Controller
                        name='employee.positionID'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.positionID && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            {cargo?.map(option => (
                              <MenuItem key={option.id} value={option.id}>
                                {option.name}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Departamento</Typography>
                      <Controller
                        name='employee.deparmentId'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.deparmentId && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            {departamento?.map(option => (
                              <MenuItem key={option.id} value={option.id}>
                                {option.name}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Supervisor</Typography>
                      <Controller
                        name='employee.superVisorID'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.superVisorID && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            {supervisor?.map(option => (
                              <MenuItem key={option.id} value={option.id}>
                                {option.fullName}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}
                    {/* <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Estatus</Typography>
                      <Controller
                        name='employee.status'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.status && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            <MenuItem value='ACT'>ACTIVO</MenuItem>
                            <MenuItem value='INA'>INACTIVO</MenuItem>
                          </CustomTextField>
                        )}
                      />
                    </Grid> */}
                    <Grid item xs={12} sm={8} md={4} lg={4}>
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
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Turno</Typography>
                      <Controller
                        name='employee.turn'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            select
                            {...(errors.employee?.turn && {
                              error: true,
                              helperText: 'This field is required.'
                            })}
                          >
                            <MenuItem value='0'>TURNO 1</MenuItem>
                            <MenuItem value='1'>TURNO 2</MenuItem>
                            <MenuItem value='2'>TURNO 3</MenuItem>
                            <MenuItem value='3'>TURNO 4</MenuItem>
                          </CustomTextField>
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={2} lg={2}>
                      <Typography>Es Extranjero?</Typography>
                      <Controller
                        name='employee.isForeigner'
                        control={control}
                        rules={{ required: false }}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={field.value || false} // Asegura que siempre sea booleano
                                onChange={e => field.onChange(e.target.checked)} // Cambia el valor de `true` o `false`
                                color='primary'
                              />
                            }
                            label={field.value ? 'Sí' : 'No'} // Etiqueta de acuerdo al valor del switch
                          />
                        )}
                      />
                      {errors.employee?.isForeigner && <Typography color='error'>This field is required.</Typography>}
                    </Grid>
                    {/* <Grid item xs={12} sm={8} md={2} lg={2}>
                      <Typography>Es Contratista?</Typography>
                      <Controller
                        name='employee.isContractor'
                        control={control}
                        rules={{ required: false }}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={field.value || false} // Asegura que siempre sea booleano
                                onChange={e => field.onChange(e.target.checked)} // Cambia el valor de `true` o `false`
                                color='primary'
                              />
                            }
                            label={field.value ? 'Sí' : 'No'} // Etiqueta de acuerdo al valor del switch
                          />
                        )}
                      />
                      {errors.employee?.isContractor && <Typography color='error'>This field is required.</Typography>}
                    </Grid> */}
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
