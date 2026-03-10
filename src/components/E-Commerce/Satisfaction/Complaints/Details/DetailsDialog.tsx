import {  Dialog,  DialogContent, IconButton, styled, Typography, Grid, Chip, Stack, Avatar, Divider } from '@mui/material';
import React, { useEffect, useState } from 'react'
import CloseIcon from '@mui/icons-material/Close';
import { type ThemeColor } from '@/@core/types';
import CustomTextField from '@/@core/components/mui/TextField';

// import Image from 'next/image';
import type { Complaint } from '../ComplaintsTypes';
import type { ComplaintsDetail } from './DetailsType';
import { GetComplaintDetails } from '@/libs/Ecommerce/ComplaintsRequests';


const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

type InvoiceStatusObj = {
  [key: number]: {
    label: String,
    icon: string
    color: ThemeColor
  }
}

const invoiceStatusObj: InvoiceStatusObj = {

  1: { label: 'Nuevo', color: 'info', icon: 'tabler-arrow-down' },
  2: { label: 'En Proceso', color: 'warning', icon: 'tabler-send-2' },
  3: { label: 'Resuelto', color: 'success', icon: 'tabler-check' }
}


interface Props {
  openDialog: boolean,
  SetDialogClose: (isOpen: boolean) => void,
  DataToview: Complaint
}

const DetailsDialog = ({ openDialog, SetDialogClose, DataToview }: Props) => {
  // States
  // const [open, setOpen] = useState(false);
  const [detailData, setDetailData] = useState<ComplaintsDetail>({} as ComplaintsDetail);
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // Hooks
  useEffect(() => {
    if (openDialog) {
      GetDetails();
    }
  }, [openDialog])

  // Functions

  const GetDetails = async () => {
    const params = {
      complaintId: DataToview.id,
      empresaid: valor.empresaId
    }

    const DetailsData: ComplaintsDetail = await GetComplaintDetails(params);

    setDetailData(DetailsData);
  }

  const handleClose = () => {
    // setOpen(false);
    SetDialogClose(false);
  };

  return (
    <BootstrapDialog
      onClose={handleClose}
      aria-labelledby="customized-dialog-title"
      open={openDialog}
      maxWidth={'md'}
      fullWidth
    >
      {/* <Grid>

      </Grid> */}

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
      <DialogContent dividers className='p-10'>
        {/* header */}
        <Stack
          direction="row"
          spacing={1}
          className='justify-center items-center mb-6'
        >
          <Typography variant="h6" fontWeight={600} className="text-lg leading-tight">
            Detalle de Reclamación
          </Typography>
          <Chip
            label={DataToview.statusName}
            color={DataToview.statusId !== undefined ? invoiceStatusObj[DataToview.statusId].color : 'default'}
            size='small'
            variant='tonal'
            Skin='light'

          // icon={<i className={invoiceStatusObj[0].icon} />}
          />
        </Stack>

        <Grid container spacing={6}>
          {/* left column */}
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              {/* customer info */}
              {/* customer info */}
              <Stack>
                <Stack direction='row' spacing={2} alignItems='center'>
                  <Avatar
                    alt={DataToview.nombre}
                    src={DataToview.usuarioImagerUrl}
                    sx={{ width: 30, height: 30 }}
                  />
                  <Stack spacing={0.5}>
                    <Typography fontWeight={500} className="text-base leading-tight">{DataToview.nombre}</Typography>
                    <Typography variant='caption' color='text.secondary' className="text-sm leading-snug">
                      {DataToview.correo}
                    </Typography>
                  </Stack>
                  <Stack spacing={3} className='text-right'>
                    <Grid item xs={12} className='text-right'>
                      <Grid item xs={2}>
                        <Typography fontWeight={500} className="text-sm leading-tight">Tel: </Typography>
                      </Grid>
                      <Grid item xs={10}>
                        <Typography variant='caption' color='text.secondary' sx={{ ml: 'auto' }}>
                          {detailData.telefono ? detailData.telefono : 'N/A'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Stack>
                </Stack>
              </Stack>

              {/* order info */}
              <Stack spacing={1}>
                <Typography fontWeight={500} color='text.primary' className="text-base leading-tight m-5">
                  Información de Orden
                </Typography>
                <Grid container alignItems='center' spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant='body2' color='text.secondary' className="text-sm leading-snug">
                      Sucursal
                    </Typography>
                  </Grid>
                  <Grid item xs={6} className='text-right'>
                    <Typography variant='body2' className="text-sm leading-snug">{detailData.empresa}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant='body2' color='text.secondary' className="text-sm leading-snug">
                      Orden
                    </Typography>
                  </Grid>
                  <Grid item xs={6} className='text-right'>
                    <Typography variant='body2' className="text-sm leading-snug">{DataToview.orderId}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant='body2' color='text.secondary' className="text-sm leading-snug">
                      Fecha
                    </Typography>
                  </Grid>
                  <Grid item xs={6} className='text-right'>
                    <Typography variant='body2' className="text-sm leading-snug">{detailData.fecha}</Typography>
                  </Grid>
                </Grid>
                <Divider />
              </Stack>

              {/* articles */}
              <Stack spacing={1}>
                <Typography fontWeight={500} color='text.primary' className="text-base leading-tight m-5">
                  Artículos
                </Typography>

                {

                  detailData.productos?.map((detail, index) => (
                    <Grid container key={index}>
                      <Grid item xs={8}>
                        <Typography variant='body2' className="text-sm leading-snug">{detail.qty} x {detail.producto}</Typography>
                      </Grid>
                      <Grid item xs={4} className='text-right'>
                        <Typography variant='body2' className="text-sm leading-snug">{detail.monto}</Typography>
                      </Grid>
                    </Grid>
                  ))
                }
                
              

                {/* <Grid container>
                  <Grid item xs={8}>
                    <Typography variant='body2' className="text-sm leading-snug">1x Blondie con Nutella</Typography>
                  </Grid>
                  <Grid item xs={4} className='text-right'>
                    <Typography variant='body2' className="text-sm leading-snug">RD$55.98</Typography>
                  </Grid>
                </Grid> */}
                <Grid container>
                  <Grid item xs={8}>
                    <Typography fontWeight={600} className='mt-1 text-base leading-tight'>
                      Total pagado:
                    </Typography>
                  </Grid>
                  <Grid item xs={4} className='text-right'>
                    <Typography fontWeight={600} className='mt-1 text-base leading-tight'>
                      {detailData.subtotal}
                    </Typography>
                  </Grid>

                </Grid>
              </Stack>
            </Stack>
          </Grid>

          {/* right column */}
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <CustomTextField
                fullWidth
                label='Motivo Principal'
                placeholder='Pedido incompleto'
                value={DataToview.reasonType}
              />

              <CustomTextField
                fullWidth
                multiline
                minRows={4}
                label='Descripción del Problema'
                value={DataToview.description}
              />

              <Stack direction='row' spacing={2}>
                <img
                  src={DataToview.imageurl}
                  alt='evidence'
                  width={120}
                  height={120}
                  className='rounded'
                />
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>
      {/* <DialogActions>
        <Button autoFocus onClick={handleClose}>
          Cerrar
        </Button>
      </DialogActions> */}
    </BootstrapDialog>
  )
}

export default DetailsDialog
