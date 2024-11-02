'use client'
import Typography from '@mui/material/Typography'

// import { useEffect, useState } from 'react'
// import CustomTextField from '@core/components/mui/TextField'

// import { Avatar, Box, Divider, Grid, styled } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'

// import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'

// import { useDropzone } from 'react-dropzone'
//import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes'
import { InsertProspecto/*, GetVendedorById */ } from '@/libs/CRMApi/ProspectosRequestApi'

// import { Controller, useForm } from 'react-hook-form'
// import FiltroTipoPlan from './FiltroTipoPlan'
import ProspectoForm from './components/prospectoForms'
import Swal from 'sweetalert2'


type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number

  //data?: ProspectosTableTypes
}



const DialogNuevoProspecto = ({ open, onClose, onCloseUpdate/*, data*/ }: PropCreate) => {



  const handlerClose = () => {
    onClose()
  }


  // const [vendedores, setVendedores] = useState<Array<FormDataType>>([])

  // //const [value, setValue] = useState<FormDataType>()

  // // States



  // useEffect(() => {
  //   GetVendedorById(valor.sellerId).then(response => {
  //     setVendedores([response])
  //   })
  // }, [valor.sellerId])


  const handlerSubmit = async (_newProspecto: any) => {
    InsertProspecto(_newProspecto).then(() => {
      Swal.fire({
        icon: 'success',
        title: 'Prospecto',
        preConfirm: () => onCloseUpdate(),
        text: 'Prospecto creado con exito'
      })

    })
      .catch((error) => {

        Swal.fire({
          icon: 'error',
          title: 'Prospecto',
          text: 'Ocurrio un error al editar Prospecto ' + '\n' + error
        })
      })

  }


  const handleClose = () => {
    onClose()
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
              prospeInfo={{}}
            />
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogNuevoProspecto
