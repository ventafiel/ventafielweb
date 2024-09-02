'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import { Avatar, Box, Divider, Grid, MenuItem, styled } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useDropzone } from 'react-dropzone'
import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes'
import { EditProspecto, GetSellers } from '@/libs/CRMApi/ProspectosRequestApi'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'

type FormDataType = {
  id?: number
  salesPersonName?: string
  companyName: string
  vatRegistrationNumber: string
  address: string
  city: string
  firstName: string
  middleName: string
  surName: string
  phoneNumber: string
  email: string
  sellerId: number
  salesPersonCode: string
  fullName: string
  isEnabled: boolean
  contactAddress?: string
  contactCode?: string
  companyId?: string
  type?: number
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

const DialogEditVendedor = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    onClose()
  }

  const [files, setFiles] = useState<File[]>([])
  const [vendedores, setVendedores] = useState<Array<FormDataType>>([])

  const initialData: FormDataType = {
    salesPersonName: '',
    companyName: '',
    vatRegistrationNumber: '',
    address: '',
    city: '',
    firstName: '',
    middleName: '',
    surName: '',
    phoneNumber: '',
    email: '',
    sellerId: 0,
    salesPersonCode: '',
    fullName: '',
    isEnabled: false,
    type: 0
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

  useEffect(() => {
    if (data) {
      setFormData({
        id: data.id,
        salesPersonName: data.salesPersonName || '',
        companyName: data.companyName || '',
        vatRegistrationNumber: data.vatRegistrationNumber || '',
        address: data.contactAddress || '',
        city: data.city || '',
        firstName: data.firstName || '',
        middleName: data.middleName || '',
        surName: data.surName || '',
        phoneNumber: data.phoneNumber || '',
        email: data.email || '',
        sellerId: data.sellerId || 0,
        salesPersonCode: data.salesPersonCode || '',
        fullName: data.fullName || '',
        isEnabled: data.isEnabled || false,
        contactCode: data.contactCode || '',
        companyId: data.companyId || '',
        type: data.type || 0
      })
    }
  }, [data])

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const params = {
      id: formData.id,
      companyName: formData.companyName,
      vatRegistrationNumber: formData.vatRegistrationNumber,
      address: formData.address,
      city: formData.city,
      firstName: formData.firstName,
      middleName: formData.middleName,
      surName: formData.surName,
      phoneNumber: formData.phoneNumber,
      email: formData.email,
      sellerId: formData.sellerId,
      salesPersonCode: formData.salesPersonCode,
      salesPersonName: formData.salesPersonName,
      contactCode: formData.contactCode,
      companyId: formData.companyId,
      type: formData.type
    }

    EditProspecto(params)
    onCloseUpdate()
    setFormData(initialData)
    //updateTable()
  }

  useEffect(() => {
    GetSellers(valor.companycode).then(response => {
      if (Array.isArray(response)) {
        setVendedores(response)
      }
    })
  }, [open])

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
            Modificar Vendedor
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
            <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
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
                      <Typography>Nombre</Typography>
                      <CustomTextField
                        name='companyName'
                        value={formData.companyName}
                        onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Correo Electrónico</Typography>
                      <CustomTextField
                        name='rnc'
                        value={formData.vatRegistrationNumber}
                        onChange={e => setFormData({ ...formData, vatRegistrationNumber: e.target.value })}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Telefono</Typography>
                      <CustomTextField
                        name='rnc'
                        value={formData.vatRegistrationNumber}
                        onChange={e => setFormData({ ...formData, vatRegistrationNumber: e.target.value })}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Cedula/NIC/ID</Typography>
                      <CustomTextField
                        name='rnc'
                        value={formData.vatRegistrationNumber}
                        onChange={e => setFormData({ ...formData, vatRegistrationNumber: e.target.value })}
                        fullWidth
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Sexo</Typography>
                      <CustomTextField
                        select
                        name='tipo'
                        value={formData.type}
                        onChange={e => setFormData({ ...formData, type: Number(e.target.value) })}
                        fullWidth
                      >
                        <MenuItem value={1}>1</MenuItem>
                        <MenuItem value={2}>2</MenuItem>
                      </CustomTextField>
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Fecha de Nacimiento</Typography>
                      <CustomTextField
                        name='rnc'
                        value={formData.vatRegistrationNumber}
                        onChange={e => setFormData({ ...formData, vatRegistrationNumber: e.target.value })}
                        fullWidth
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Pais</Typography>
                      <CustomTextField
                        select
                        name='tipo'
                        value={formData.type}
                        onChange={e => setFormData({ ...formData, type: Number(e.target.value) })}
                        fullWidth
                      >
                        <MenuItem value={1}>1</MenuItem>
                        <MenuItem value={2}>2</MenuItem>
                      </CustomTextField>
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Estado</Typography>
                      <CustomTextField
                        name='rnc'
                        value={formData.vatRegistrationNumber}
                        onChange={e => setFormData({ ...formData, vatRegistrationNumber: e.target.value })}
                        fullWidth
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Ciudad</Typography>
                      <CustomTextField
                        name='Adress'
                        value={formData.address}
                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                        fullWidth
                      ></CustomTextField>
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

export default DialogEditVendedor
