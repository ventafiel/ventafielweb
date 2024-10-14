// DialogCrearOportunidad.tsx
'use client';
import React from 'react';
import Typography from '@mui/material/Typography';
import CustomTextField from '@core/components/mui/TextField';
import { Grid, IconButton, Button } from '@mui/material';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogCloseButton from '@components/utils/DialogCloseButton';
import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes';

type PropCreate = {
  open: boolean;
  onClose: () => void;
  onCloseUpdate: () => void;
  type: number;
  data?: ProspectosTableTypes;
};

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  const handleCloseUpdate = async () => {
    onCloseUpdate();
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog
      onClose={handleClose}
      aria-labelledby='customized-dialog-title'
      open={open}
      sx={{
        '& .MuiDialog-paper': {
          overflow: 'visible',
          width: '50%', // Ajusta el ancho según necesites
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
          Generar Link de Venta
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
          <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
            <Grid item xs={12} sm={8} md={4} lg={4}>
              <Typography>Nombre</Typography>
              <CustomTextField name='nombre' value={data?.fullName || ''} fullWidth />
            </Grid>

            <Grid item xs={12} sm={8} md={4} lg={4}>
              <Typography>Correo Electrónico</Typography>
              <CustomTextField name='correo' value={data?.email || ''} fullWidth />
            </Grid>

            <Grid item xs={12} sm={8} md={4} lg={4}>
              <Typography>Telefono</Typography>
              <CustomTextField name='telefono' value={data?.phoneNumber || ''} fullWidth />
            </Grid>

            <Grid item xs={11.2}>
              <Typography>Link de Venta</Typography>
              <CustomTextField name='linkVenta' value='' fullWidth />
            </Grid>

            <Grid item xs={0.8}>
              <IconButton className='mt-5'>
                <i className='tabler-copy text-[28px]'></i>
              </IconButton>
            </Grid>
          </Grid>

          <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
            <Grid item container className='flex justify-between mt-6'>
              <div>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Cancelar
                </Button>
              </div>
              <div>
                <Button variant='contained' onClick={handleCloseUpdate} className='is-full sm:is-auto'>
                  <i className='tabler-brand-whatsapp text-[24px]' />
                  Enviar por Whatsapp
                </Button>
                <Button variant='contained' onClick={handleCloseUpdate} className='is-full sm:is-auto ml-2'>
                  <i className='tabler-mail text-[24px]' />
                  Enviar por Correo
                </Button>
              </div>
            </Grid>
          </Grid>
        </CardContent>
      </DialogContent>
    </Dialog>
  );
};

export default DialogCrearOportunidad;
