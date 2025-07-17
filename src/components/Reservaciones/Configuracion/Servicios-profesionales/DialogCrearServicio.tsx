'use client'

// React Imports

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import { Alert, MenuItem } from '@mui/material';

// Component Imports
import DialogCloseButton from '@/components/Reservaciones/Configuracion/DialogCloseButton'
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import { Grid } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ServiciosTypes } from '@/types/apps/Reservaciones/serviciosTypes'
import { useState } from 'react'
import { CreateServices, UpdateServices } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { useAtom } from 'jotai'
import { serviciosActualizar } from './atom'


type UnidadTiempo = | 'Años' | 'Meses' | 'Semanas' | 'dias' | 'horas' | 'minutos'


type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: ServiciosTypes
}


const DialogCrearServicio = ({ open, setOpen, data }: RoleDialogProps) => {
  const params = useParams();
  const [, setRefresh] = useAtom(serviciosActualizar)



  const infoUSer = JSON.parse(localStorage.getItem('Values')!);

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' } | null>(null);

  // States
  const initialData: ServiciosTypes = {
    editar: '',
    Id: data?.Id || 0,
    Empresaid: infoUSer.empresaId,
    Nombre: data?.Nombre || '',
    Descripcion: data?.Descripcion || '',
    Duracion: data?.Duracion || 0,
    Unidad: data?.Unidad || '',
    FechaCreacion: data?.FechaCreacion || '',
    Precio: data?.Precio || 0
  };

  const getInitialData = () => ({
    editar: '',
    Id: 0,
    Empresaid: infoUSer.empresaId,
    Nombre: '',
    Descripcion: '',
    Duracion: 0,
    Unidad: '',
    FechaCreacion: '',
    Precio: 0
  });

  const [formData, setFormData] = useState<ServiciosTypes>(getInitialData());

  const handlerSubmite = async () => {
    const datosAEnviar = {
      ...formData,
      Unidad: formData.Unidad,
    };

    try {
      if (initialData.Id > 0) {
        await UpdateServices(datosAEnviar);
        setRefresh(true)
        setOpen(false);
        setAlert({ message: 'Servicio actualizado correctamente', severity: 'success' });
      } else {
        await CreateServices(datosAEnviar).then((res) => {
          if (String(res).includes('correctamente')) {
            setAlert({ message: res, severity: 'success' });
            setRefresh(true)
            setFormData(getInitialData()); // Limpia el formulario después de crear
            setOpen(false);
          } else {
            setAlert({ message: res, severity: 'error' });
          }
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  setTimeout(() => {
    if (alert) {
      setAlert(null);
    }
  }, 3000);

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant="filled" severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Dialog
        fullWidth
        maxWidth='md'
        scroll='body'
        open={open}
        onClose={handleClose}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
          <i className='tabler-x' />
        </DialogCloseButton>
        <DialogTitle variant='h4' className='flex flex-col gap-2 text-center sm:pbs-16 sm:pbe-6 sm:pli-16'>
          {data
            ? TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.botonModificar
            : TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.botonCrear}
        </DialogTitle>
        <form onSubmit={e => e.preventDefault()}>
          <DialogContent className='overflow-visible flex flex-col gap-6 pbs-0 sm:pli-16'>
            <Grid container spacing={12}>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.nombreDelServicio}
                  variant='outlined'
                  fullWidth
                  placeholder={
                    TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.nombreDelServicioPlaceholder
                  }
                  value={formData.Nombre}
                  onChange={e => setFormData({ ...formData, Nombre: e.target.value })}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.tiempo}
                  variant='outlined'
                  fullWidth
                  placeholder={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.tiempoPlaceholder}
                  value={formData?.Duracion}
                  onChange={(e) => {
                    const value = Number(e.target.value);

                    if (value >= 0) {
                      setFormData({ ...formData, Duracion: value });  // para que no se pueda poner un valor negativo
                    }
                  }}
                  type="number"
                  inputProps={{ min: 0 }}
                />
              </Grid>

              <Grid item xs={4}>
                <CustomTextField
                  select
                  label="Unidad"
                  variant="outlined"
                  fullWidth
                  value={formData?.Unidad}
                  onChange={(e) => setFormData({ ...formData, Unidad: e.target.value as UnidadTiempo })}
                >
                  <MenuItem value="año">Año</MenuItem>
                  <MenuItem value="Meses">Meses</MenuItem>
                  <MenuItem value="semanas">Semanas</MenuItem>
                  <MenuItem value="dias">Dias</MenuItem>
                  <MenuItem value="horas">Horas</MenuItem>
                  <MenuItem value="minutos">Minutos</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.precio}
                  variant='outlined'
                  fullWidth
                  placeholder='$500'
                  value={formData.Precio}
                  onChange={e => setFormData({ ...formData, Precio: Number(e.target.value) })}
                />
              </Grid>
            </Grid>
            <Grid container spacing={12}>
              <Grid item xs={12}>
                <CustomTextField
                  label={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.descripcion}
                  variant='outlined'
                  multiline
                  rows={4}
                  fullWidth
                  placeholder={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.descripcionPlaceholder}
                  value={formData.Descripcion}
                  onChange={e => setFormData({ ...formData, Descripcion: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions className='justify-center pbs-0 sm:pbe-16 sm:pli-16'>
            <Button variant='tonal' type='reset' color='secondary' onClick={handleClose}>
              {TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.botonCancelar}
            </Button>
            <Button variant='contained' type='submit' onClick={handlerSubmite}>
              {TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.botonGuardar}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

export default DialogCrearServicio
