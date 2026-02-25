'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'

// import CustomTextField from '@core/components/mui/TextField'

// import { Avatar, Box, Divider, Grid, MenuItem, styled } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'

// import Button from '@mui/material/Button'

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'

// import { useDropzone } from 'react-dropzone'
import type { ProspectoResponse } from '@/types/apps/CRM/ProspectosTableTypes'
import { EditProspecto } from '@/libs/CRMApi/ProspectosRequestApi'

// import FiltroTipoPlan from './FiltroTipoPlan'
import ProspectoForm from './components/prospectoForms'
import Swal from 'sweetalert2'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'

type FormDataType = {
  nombre?: string
  companyName: string
  vatRegistrationNumber: string
  address: string
  pais: string
  prospectPhoto?: string

  // city: string
  CountryId: number
  CityId: number

  SucursalesAmount: number
  paisid: number
  ciudadid: number

  id?: number
  salesPersonName?: string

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
  typePlan?: string
  TypePlan?: string
  transacciones_diarias?: number
  daily_transactions?: number
  PictureDirectory?: string
}

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  data?: ProspectoResponse
}

// type FileProp = {
//   name: string
//   type: string
//   size: number
// }

// const StyledBox = styled(Box)(() => ({
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'center',
//   width: '219px', // Ajusta el tamaño según tus necesidades
//   height: '219px', // Ajusta el tamaño según tus necesidades
//   borderRadius: '50%', // Hace que el área sea circular
//   border: '2px  #ccc',
//   overflow: 'hidden',
//   backgroundColor: '#EEEDF0',
//   position: 'relative',
//   '& input': {
//     display: 'none'
//   },
//   '& img': {
//     width: '100%',
//     height: '100%',
//     objectFit: 'cover'
//   }
// }))

const DialogEditProspecto = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {

  const handlerClose = () => {
    onClose()
  }




  // const [files, setFiles] = useState<File[]>([])

  //const [vendedores, setVendedores] = useState<Array<FormDataType>>([])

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
    type: 0,
    typePlan: '',
    TypePlan: '',
    nombre: '',
    pais: '',
    CountryId: 0,
    CityId: 0,
    SucursalesAmount: 0,
    daily_transactions: 0,
    paisid: 0,
    ciudadid: 0

  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

  useEffect(() => {
    if (data) {

      setFormData({
        id: data.id,
        salesPersonName: data.sellerName || '',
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
        type: data.type || 0,
        typePlan: data.typePlan,
        daily_transactions: data.transacciones_diarias || 0,
        CountryId: data.countryId || 0,
        CityId: data.cityId || 0,
        SucursalesAmount: data.sucursalesAmount || 0,
        pais: data.pais || '',
        ciudadid: data.cityId || 0,
        paisid: data.countryId || 0,
        transacciones_diarias: data.transacciones_diarias || 0,
        prospectPhoto: data.pictureDirectory || ''

      })
    }
  }, [data])

  // const { getRootProps, getInputProps } = useDropzone({
  //   multiple: false,
  //   accept: {
  //     'image/*': ['.png', '.jpg', '.jpeg', '.gif']
  //   },
  //   onDrop: (acceptedFiles: File[]) => {
  //     setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
  //   }
  // })

  // const img = files.map((file: FileProp) => (
  //   <img key={file.name} alt={file.name} className='single-file-image' src={URL.createObjectURL(file as any)} />
  // ))

  const handlerSubmit = async (e: FormDataType) => {
    //e.preventDefault()

    const params: ProspectoResponse = {
      ...data,
      id: e.id,
      companyName: e.companyName,
      vatRegistrationNumber: e.vatRegistrationNumber,
      contactAddress: e.address,
      city: e.city,
      firstName: e.firstName,
      middleName: e.middleName,
      surName: e.surName,
      phoneNumber: e.phoneNumber,
      email: e.email,
      sellerId: e.sellerId,
      salesPersonCode: String(e.sellerId),
      sellerName: e.salesPersonName,
      contactCode: e.contactCode,
      companyId: 'TB',
      type: e.type,
      typePlan: e.typePlan,
      transacciones_diarias: e.transacciones_diarias,
      countryId: e.CountryId,
      cityId: e.CityId,
      sucursalesAmount: e.SucursalesAmount,
      pictureDirectory: e.PictureDirectory
    }

    EditProspecto(params).then(() => {
      handlerClose()

      Swal.fire({
        icon: 'success',
        title: 'Prospecto',
        preConfirm: () => onCloseUpdate(),
        text: 'Prospecto editado con exito'
      })

    })
      .catch((error) => {

        Swal.fire({
          icon: 'error',
          title: 'Prospecto',
          text: 'Ocurrio un error al editar Prospecto ' + '\n' + error
        })
      })
    setFormData(initialData)

  }

  /* useEffect(() => {
    GetSellers(valor.sellerId).then(resp => {
      if (Array.isArray(response)) {
        setVendedores(response)
      }
    })
  }, [open]) */

  // const ValorData = (datos: String) => {

  //   setFormData({ ...formData, typePlan: String(datos) })

  // }

  useEffect(() => {

  }, [formData.typePlan])

  return (
    <>
      <Dialog
        onClose={handlerClose}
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
            Editar Prospecto
          </Typography>
          <DialogCloseButton
            onClick={handlerClose}
            disableRipple
            sx={{ position: 'absolute', top: '5px', right: '5px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent>
            <ProspectoForm
              handlerCloseUpdate={onCloseUpdate}
              handleClose={handlerClose}
              handlerUpdateOrInsert={handlerSubmit}
              prospeInfo={formData}
            />
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogEditProspecto
