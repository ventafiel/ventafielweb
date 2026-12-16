'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import { Alert, MenuItem, Box, Typography, Grid } from '@mui/material'

// Component Imports
import DialogCloseButton from '@/components/Reservaciones/Configuracion/DialogCloseButton'
import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'

// Style Imports
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ServiciosTypes } from '@/types/apps/Reservaciones/serviciosTypes'
import { CreateServices, GetSucursales, UpdateServices } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { useAtom } from 'jotai'
import { serviciosActualizar } from './atom'
import { normalizeReservacionesSucursalOptions } from '../Localidades/sucursalContext'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'


type UnidadTiempo = | 'Años' | 'Meses' | 'Semanas' | 'dias' | 'horas' | 'minutos'


type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: ServiciosTypes
  title?: string
}


const DialogCrearServicio = ({ open, setOpen, data, title }: RoleDialogProps) => {
  const params = useParams();

  // Usar el setter para poder resetear a false después de disparar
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
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sucursales, setSucursales] = useState<any[]>([])
  const [selectedSucursal, setSelectedSucursal] = useState<number>(Number(infoUSer?.sucursalId ?? infoUSer?.SucursalId ?? infoUSer?.empresaId ?? 0))

  useEffect(() => {
    if (open) {
      if (data) {
        const dataForEdit = {
          editar: '',
          Id: data.Id || 0,
          Empresaid: infoUSer.empresaId,
          Nombre: data.Nombre || '',
          Descripcion: data.Descripcion || '',
          Duracion: data.Duracion || 0,
          Unidad: data.Unidad || '',
          FechaCreacion: data.FechaCreacion || '',
          Precio: data.Precio || 0
        };

        setFormData(dataForEdit);
        setSelectedSucursal(Number((data as any)?.SucursalId ?? infoUSer?.sucursalId ?? infoUSer?.SucursalId ?? infoUSer?.empresaId ?? 0));

        if (data.imagenUrl) {
          setImagePreview(data.imagenUrl);
        } else if (data.productImages && data.productImages.length > 0) {
          setImagePreview(data.productImages[0]);
        }
      } else {
        setFormData({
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
        setSelectedSucursal(Number(infoUSer?.sucursalId ?? infoUSer?.SucursalId ?? infoUSer?.empresaId ?? 0));
        setImagePreview(null);
        setSelectedImages([]);
      }
    }
  }, [open, data, infoUSer.empresaId, infoUSer.sucursalId, infoUSer.SucursalId]);

  useEffect(() => {
    let mounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: infoUSer.empresaId })

        if (!mounted) return

        setSucursales(
          normalizeReservacionesSucursalOptions(response, {
            empresaId: Number(infoUSer.empresaId),
            rnc: infoUSer.rnc,
            nombre: infoUSer.empresaName ?? infoUSer.empresa ?? infoUSer.nombreEmpresa ?? 'Sucursal principal'
          })
        )
      } catch {
        if (!mounted) return

        setSucursales([])
      }
    }

    void loadSucursales()

    return () => {
      mounted = false
    }
  }, [infoUSer.empresaId, infoUSer.rnc, infoUSer.empresaName, infoUSer.empresa, infoUSer.nombreEmpresa])

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      setSelectedImages([file]);

      const reader = new FileReader();

      reader.onload = () => {
        setImagePreview(reader.result as string);
      };

      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    multiple: false
  });

  const handlerSubmite = async () => {
    const datosAEnviar: ServiciosTypes = {
      ...formData,
      Unidad: formData.Unidad,
    };

    try {
      if (selectedImages.length > 0) {
        const uploadedUrl = await UploadFile(selectedImages)

        if (uploadedUrl) {
          datosAEnviar.imagenUrl = uploadedUrl as string
        }
      }

      ;(datosAEnviar as any).EmpresaId = infoUSer.empresaId
      ;(datosAEnviar as any).SucursalId = selectedSucursal > 0 ? selectedSucursal : Number(infoUSer.empresaId)

      if (initialData.Id > 0) {
        await UpdateServices(datosAEnviar as any);

        //  Disparar refresh SOLO una vez con true.
        //    La tabla se encarga de resetearlo a false al terminar de cargar,
        //    lo que evita el loop de llamadas infinitas al endpoint.
        setRefresh(true);
        setOpen(false);
        setAlert({ message: TraduccionPages(params).Reseervaciones.Swal.reservacionActualizada, severity: 'success' });
      } else {
        await CreateServices(datosAEnviar as any).then((res) => {
          if (String(res).includes('correctamente')) {
            setAlert({ message: res, severity: 'success' });

            //  Igual que arriba — dispara una sola vez.
            //    La tabla resetea el átomo a false después de refrescar.
            setRefresh(true);
            setFormData(getInitialData());
            setSelectedImages([]);
            setImagePreview(null);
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

  const UploadFile = async (files: File[]) => {
    if (files.length > 0 && files.length === 1) {
      const file = files[0]

      const formulario = new FormData()

      formulario.append('file', file)

      const resp = await fetch(imageUploadRoutes.Empresa, {
        body: formulario,
        method: 'POST'
      })

      const res = await resp.json()
      const { url } = res

      return url
    }
  }

  const handleClose = () => {
    setOpen(false);
    setSelectedImages([]);
    setImagePreview(null);
    setFormData(getInitialData());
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
        maxWidth='lg'
        scroll='body'
        open={open}
        onClose={handleClose}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
          <i className='tabler-x' />
        </DialogCloseButton>
        <DialogTitle variant='h4' className='flex flex-col gap-2 text-center sm:pbs-16 sm:pbe-6 sm:pli-16'>
          {title || (data
            ? TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.editarServicio
            : TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.botonCrear)}
        </DialogTitle>
        <form onSubmit={e => e.preventDefault()}>
          <DialogContent className='overflow-visible flex flex-col gap-6 pbs-0 sm:pli-16'>
            <Grid container spacing={6}>
              {/* Columna izquierda - Formulario */}
              <Grid item xs={12} md={7}>
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={6}>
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
                  <Grid item xs={12} sm={3}>
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.tiempo}
                      variant='outlined'
                      fullWidth
                      placeholder={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.tiempoPlaceholder}
                      value={formatNumberInput(formData?.Duracion)}
                      onChange={(e) => {
                        const value = parseNumberInput(e.target.value);

                        if (value >= 0) {
                          setFormData({ ...formData, Duracion: value });
                        }
                      }}
                      type="text"
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <CustomTextField
                      select
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.Unidad}
                      variant="outlined"
                      fullWidth
                      value={formData?.Unidad}
                      onChange={(e) => setFormData({ ...formData, Unidad: e.target.value as UnidadTiempo })}
                    >
                      <MenuItem value="año">{TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.ano}</MenuItem>
                      <MenuItem value="Meses">{TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.meses}</MenuItem>
                      <MenuItem value="semanas">{TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.semanas}</MenuItem>
                      <MenuItem value="dias">{TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.dias}</MenuItem>
                      <MenuItem value="horas">{TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.horas}</MenuItem>
                      <MenuItem value="minutos">{TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.minutos}</MenuItem>
                    </CustomTextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.precio}
                      variant='outlined'
                      fullWidth
                      placeholder='$500'
                      value={formatNumberInput(formData.Precio)}
                      onChange={e => setFormData({ ...formData, Precio: parseNumberInput(e.target.value) })}
                      type="text"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomTextField
                      select
                      label={TraduccionPages(params)?.Reseervaciones?.ConfiguracionLocalidades?.sucursal ?? 'Sucursal'}
                      variant='outlined'
                      fullWidth
                      value={selectedSucursal}
                      onChange={e => setSelectedSucursal(Number(e.target.value))}
                    >
                      {sucursales.length === 0 ? (
                        <MenuItem value={Number(infoUSer.empresaId)}>
                          {infoUSer.empresaName ?? infoUSer.empresa ?? infoUSer.nombreEmpresa ?? 'Sucursal principal'}
                        </MenuItem>
                      ) : (
                        sucursales.map((sucursal: any) => (
                          <MenuItem key={sucursal.empresaId} value={Number(sucursal.empresaId)}>
                            {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
                          </MenuItem>
                        ))
                      )}
                    </CustomTextField>
                  </Grid>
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
              </Grid>

              {/* Columna derecha - Upload de imagen */}
              <Grid item xs={12} md={5}>
                <Box className="flex flex-col items-center gap-4">
                  <Typography variant="h6" className="text-center">
                  </Typography>

                  <Box
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors min-h-[255px] w-full flex flex-col items-center justify-center ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                      }`}
                  >
                    <input {...getInputProps()} />

                    {imagePreview ? (
                      <Box className="relative">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-w-full max-h-32 object-contain rounded"
                        />
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={(e) => {
                            e.stopPropagation();
                            setImagePreview(null);
                            setSelectedImages([]);
                          }}
                          className="mt-2"
                        >
                          {TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.remover}
                        </Button>
                      </Box>
                    ) : (
                      <Box className="flex flex-col items-center gap-2">
                        <Box className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                          <i className="tabler-upload text-gray-400 text-xl" />
                        </Box>
                        <Typography variant="body2" className="text-gray-600">
                          {isDragActive
                            ? TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.sueltaImagen
                            : TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.arrastraImagen}
                        </Typography>
                        <Button variant="outlined" size="small">
                          {TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.buscarArchivo}
                        </Button>
                      </Box>
                    )}
                  </Box>
                </Box>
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
