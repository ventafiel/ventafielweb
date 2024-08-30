'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import { Avatar, Box, Checkbox, Divider, FormControlLabel, Grid, MenuItem, styled } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useDropzone } from 'react-dropzone'
import { ClientesInfo } from '@/types/apps/CRM/ClientesTableTypes'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  data?: ClientesInfo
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

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  console.log('Entre')
  const handleCloseUpdate = async () => {
    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
  }

  const [files, setFiles] = useState<File[]>([])

  const initialData: ClientesInfo = {
    name: '',
    clientCode: '',
    address: '',
    city: '',
    sector: '',
    contact: '',
    phoneNumber: '',
    salesPersonName: '',
    salesPersonPhoto: '',
    salesPersonCode: '',
    email: '',
    vatRegistrationNumber: '',
    primaryContactNumber: '',
    primaryContactName: '',
    companyId: '',
    date_Login: null,
    date_Logoff: null,
    currencyCode: '',
    status: null,
    statusId: 0,
    clasification: '',
    customerService: '',
    customerServiceName: '',
    customerServiceImage: '',
    productCount: null,
    contractStatus: 0,
    zone: '',
    contactNo: '',
    attachmentFileName: null,
    attachmentUrl: '',
    paymentDay: '',
    clientType: '',
    activeInPortal: 0,
    inactiveInPortal: 0,
    webPage: null,
    anniversaryDate: null,
    expirationDate: null,
    lista: null,
    employeesQuantity: '0',
    pcQuantity: '0',
    vehiclesQuantity: '0',
    clientQuantity: '0',
    accountReceivable: '',
    accountReceivableCode: '',
    agentPhoto: '',
    statusNavixy: false,
    overdueBillsQty: 0
  }

  const [formData, setFormData] = useState<ClientesInfo>(initialData)

  useEffect(() => {
    if (data) {
      setFormData({
        name: data.name || '',
        clientCode: data.clientCode || '',
        address: data.address || '',
        city: data.city || '',
        sector: data.sector || '',
        contact: data.contact || '',
        phoneNumber: data.phoneNumber || '',
        salesPersonName: data.salesPersonName || '',
        salesPersonPhoto: data.salesPersonPhoto || '',
        salesPersonCode: data.salesPersonCode || '',
        email: data.email || '',
        vatRegistrationNumber: data.vatRegistrationNumber || '',
        primaryContactNumber: data.primaryContactNumber || '',
        primaryContactName: data.primaryContactName || '',
        companyId: data.companyId || '',
        date_Login: data.date_Login || null,
        date_Logoff: data.date_Logoff || null,
        currencyCode: data.currencyCode || '',
        status: data.status || null,
        statusId: data.statusId || 0,
        clasification: data.clasification || '',
        customerService: data.customerService || '',
        customerServiceName: data.customerServiceName || '',
        customerServiceImage: data.customerServiceImage || '',
        productCount: data.productCount || null,
        contractStatus: data.contractStatus || 0,
        zone: data.zone || '',
        contactNo: data.contactNo || '',
        attachmentFileName: data.attachmentFileName || null,
        attachmentUrl: data.attachmentUrl || '',
        paymentDay: data.paymentDay || '',
        clientType: data.clientType || '',
        activeInPortal: data.activeInPortal || 0,
        inactiveInPortal: data.inactiveInPortal || 0,
        webPage: data.webPage || null,
        anniversaryDate: data.anniversaryDate || null,
        expirationDate: data.expirationDate || null,
        lista: data.lista || null,
        employeesQuantity: data.employeesQuantity || '0',
        pcQuantity: data.pcQuantity || '0',
        vehiclesQuantity: data.vehiclesQuantity || '0',
        clientQuantity: data.clientQuantity || '0',
        accountReceivable: data.accountReceivable || '',
        accountReceivableCode: data.accountReceivableCode || '',
        agentPhoto: data.agentPhoto || '',
        statusNavixy: data.statusNavixy || false,
        overdueBillsQty: data.overdueBillsQty || 0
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
            Informacion del Cliente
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
                  {formData.salesPersonPhoto ? (
                    <img src={String(formData.salesPersonPhoto)} alt='Uploaded' />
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
                <Grid container spacing={3} display='flex' justifyContent='start' alignItems='center'>
                  <Grid item xs={12}>
                    <div className='pb-3'>
                      <Typography>Informacion de Cliente</Typography>
                    </div>
                    <Divider className='mb-3' />
                  </Grid>
                  <Grid item xs={12} sm={4} md={3} lg={3}>
                    <Typography>Nombre</Typography>
                    <CustomTextField
                      name='nombre'
                      fullWidth
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Correo Electrónico</Typography>
                    <CustomTextField
                      name='correo'
                      fullWidth
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Telefono</Typography>
                    <CustomTextField
                      name='telefono'
                      fullWidth
                      value={formData.phoneNumber}
                      onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>RNC</Typography>
                    <CustomTextField
                      name='rnc'
                      fullWidth
                      value={formData.vatRegistrationNumber}
                      onChange={e => setFormData({ ...formData, vatRegistrationNumber: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Direccion</Typography>
                    <CustomTextField
                      name='Direccion'
                      fullWidth
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                    ></CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Sector</Typography>
                    <CustomTextField
                      name='estado'
                      fullWidth
                      value={formData.sector}
                      onChange={e => setFormData({ ...formData, sector: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Ciudad</Typography>
                    <CustomTextField
                      name='ciudad'
                      fullWidth
                      value={formData.city}
                      onChange={e => setFormData({ ...formData, city: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Tipo</Typography>
                    <CustomTextField
                      name='tipo'
                      fullWidth
                      value={formData.clientType}
                      onChange={e => setFormData({ ...formData, clientType: e.target.value })}
                    ></CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Plan</Typography>
                    <CustomTextField select name='tipo' value='' fullWidth>
                      <MenuItem value={1}>Gran Empresa</MenuItem>
                    </CustomTextField>
                  </Grid>
                </Grid>

                <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center' className='mt-2'>
                  <Grid item xs={12}>
                    <div className='pb-3'>
                      <Typography>Vendedor</Typography>
                    </div>
                    <Divider className='mb-3' />
                  </Grid>
                  <Grid item xs={12} sm={4} md={4} lg={4}>
                    <Typography>Nombre Del vendedor</Typography>
                    <CustomTextField
                      name='nombreVendedor'
                      fullWidth
                      value={formData.salesPersonName}
                      onChange={e => setFormData({ ...formData, salesPersonName: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Telefono del vendedor</Typography>
                    <CustomTextField name='telefonoVendedor' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Correo Electrónico del vendedor</Typography>
                    <CustomTextField name='correoVendedor' value='' fullWidth />
                  </Grid>
                </Grid>
                <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center' className='mt-2'>
                  <Grid item xs={12}>
                    <div className='pb-3'>
                      <Typography>Productos</Typography>
                    </div>
                    <Divider className='mb-3' />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Fidelización' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Giftcard' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Contenido' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='E-commerce' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Sorteo' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Reservación' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Referimientos' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Linea de Credito' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Tickets' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Comprobantes' control={<Checkbox />} />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearOportunidad
