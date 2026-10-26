
'use client'

import { Button, Dialog, DialogContent, IconButton, styled, Typography, Grid } from '@mui/material';
import React, { useEffect } from 'react'
import CloseIcon from '@mui/icons-material/Close';

// import { ThemeColor } from '@/@core/types';



// React Imports
// import { useState } from 'react'

// MUI Imports
// import Card from '@mui/material/Card'
// import CardHeader from '@mui/material/CardHeader'
// import CardContent from '@mui/material/CardContent'
// import Radio from '@mui/material/Radio'
// import RadioGroup from '@mui/material/RadioGroup'
// import FormControlLabel from '@mui/material/FormControlLabel'
// import Checkbox from '@mui/material/Checkbox'
// import FormLabel from '@mui/material/FormLabel'
// import FormHelperText from '@mui/material/FormHelperText'
// import MenuItem from '@mui/material/MenuItem'
// import FormControl from '@mui/material/FormControl'
// import InputAdornment from '@mui/material/InputAdornment'

// Third-party Imports
import { toast } from 'react-toastify'
import { useForm, Controller } from 'react-hook-form'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
// import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import SettingsStatusSelector from '../Complaints/Filters/SettingsStatusSelector';
import { insertReasonsForComplaints, updateReasonsForComplaints } from '@/libs/Ecommerce/ComplaintsRequests';
import type { ReasonForComplaint } from './SettingsType';

// import { status } from '../../../../types/apps/Shopping/ProductosTypes';


const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));


interface Props {
  openDialog: boolean,
  SetDialogClose: (isOpen: boolean) => void,
  action: string,
  UpdateComplaintSettingsTable: () => void,
  EditingData?: ReasonForComplaint
}

type FormValues = {
  reason: string
  status: number
  description: string
}

export default function ComplaintsSttingsForm({ openDialog, SetDialogClose, action, UpdateComplaintSettingsTable, EditingData }: Props) {

  // States
  // const [isPasswordShown, setIsPasswordShown] = useState(false)
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // Hooks
  const {
    control,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      reason: '',
      status: 0,
      description: '',
    }
  })

  
  useEffect(() => {
    if (action === 'EDITAR' && EditingData) {
      reset({
        reason: EditingData?.reasonType,
        status: Number(EditingData?.isActive),
        description: EditingData?.description
      })
    }
  }, [action, EditingData, reset])

  // const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const onSubmit = (data: FormValues) => {
    let params = {};

    switch (action) {
      case 'CREAR': {
        params = {
          empresaId: valor.empresaId,
          motive: data.reason,
          description: data.description,
          status: Boolean(data.status)
        }
        insertReasonsForComplaints(params)
          .then(() => {

            UpdateComplaintSettingsTable();
            handleClose();
            toast.success('Form Submitted')
          })
          .catch((error) => {
            toast.error(error)
          })

        break;
      }

      case 'EDITAR': {
        params = {
          reasonId: EditingData?.id,
          empresaId: EditingData?.empresaId,
          motive: data.reason,
          description: data.description,
          status: Boolean(data.status)
        }

        updateReasonsForComplaints(params)
        .then(() => {

            UpdateComplaintSettingsTable();
            handleClose();
            toast.success('Form Submitted')
          })
          .catch((error) => {
            toast.error(error)
          })
        break;
      }

      default: {

        break;
      }
    }
  }


  // Functions
  const handleClose = () => {
    // setOpen(false);
    reset()
    SetDialogClose(false);
  };

  // const handleFormSubmit = () => {

  // }

  return (
    <BootstrapDialog
      onClose={handleClose}
      aria-labelledby="customized-dialog-title"
      open={openDialog}

      fullWidth
    >
      {/* <Grid>
    
          </Grid> */}
      {/* <Stack direction="row" spacing={1} className='flex justify-center items-center'>
        <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title" className='flex justify-center'>
          Motivo de Queja
        </DialogTitle>
      </Stack> */}
      <IconButton
        aria-label="close"
        onClick={handleClose}
        sx={(theme) => ({
          position: 'absolute',
          right: 8,
          top: 8,
          color: theme.palette.grey[500],
        })}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent dividers>
        <div className='m-10'>

          <Typography variant="h1" fontSize={20} color="initial" className='flex justify-center'>Motivo de Queja</Typography>
          <form onSubmit={handleSubmit(onSubmit)} className='mt-5'>
            <Grid container spacing={6}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name='reason'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='Nombre de Categoria'
                      placeholder='Pedido incompleta'
                      {...(errors.reason && { error: true, helperText: 'This field is required.' })}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name='status'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <SettingsStatusSelector SetReasonSettingsStatus={field.onChange} ReasonSettingsStatus={Number(field.value)} ReasonSettingsLabel='Estado' showOptionAll={false} />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name='description'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      minRows={1}
                      fullWidth
                      multiline
                      label='Descripción corta'
                      {...(errors.description && { error: true, helperText: 'This field is required.' })}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} className='flex gap-4 justify-center mt-5'>
                {
                  action === 'CREAR' && (
                    <Button variant='contained' type='submit'>
                      Guardar
                    </Button>

                  )
                }
                {
                  action === 'EDITAR' && (
                    <Button variant='contained' type='submit'>
                      Editar
                    </Button>

                  )
                }
                <Button variant='tonal' color='secondary' type='reset' onClick={handleClose}>
                  Cancelar
                </Button>
              </Grid>
            </Grid>
          </form>
        </div>
      </DialogContent>

    </BootstrapDialog>
  )
}
