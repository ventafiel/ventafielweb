'use client'

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Typography, Box, Divider } from '@mui/material'
import { useState, useEffect } from 'react'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { useDropzone } from 'react-dropzone'
import CustomTextField from '@/@core/components/mui/TextField'
import { getAllStates, getAllCities, getAllCountries } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { CreateReferido } from '@/libs/MisReferidosApi/ReferidosRequest'
import Alert from '@mui/material/Alert'

interface Props {
  open: boolean;
  onClose: () => void;
  Refrescardata: () => void;
  usuarioId: number;
  empresaid: number;
}

const tiposEmpresa = [
  'Ferretería',
  'Farmacia',
  'Supermercado',
  'Tienda de Ropa',
  'Restaurante',
  'Otro'
]

export const DialogCrearReferido: React.FC<Props> = ({ open, onClose, Refrescardata }) => {

  // Empresa
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [telefono, setTelefono] = useState('')
  const [rnc, setRnc] = useState('')
  const [pais, setPais] = useState('')
  const [estado, setEstado] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [tipo, setTipo] = useState('')
  const params = JSON.parse(localStorage.getItem('Values')!)
  const empresaid = params.empresaId


  // Contacto principal
  const [nombreContacto, setNombreContacto] = useState('')
  const [telefonoContacto, setTelefonoContacto] = useState('')
  const [correoContacto, setCorreoContacto] = useState('')

  // Imagen
  const [image, setImage] = useState<string | null>(null)

  // Selects dependientes
  const [paises, setPaises] = useState<any[]>([])
  const [estadoOptions, setEstadoOptions] = useState<any[]>([])
  const [ciudadOptions, setCiudadOptions] = useState<any[]>([])

  // CARGA LOS PAISES AL MONTAR
  useEffect(() => {
    getAllCountries().then(setPaises)
  }, [])

  // CARGA LOS ESTADOS CUANDO CAMBIA EL PAIS
  useEffect(() => {
    if (pais) {
      getAllStates(pais)
        .then(result => {
          setEstadoOptions(result)
          setEstado('')
          setCiudad('')
          setCiudadOptions([])
        })
        .catch(() => {
          setEstadoOptions([])
          setEstado('')
          setCiudad('')
          setCiudadOptions([])
        })
    } else {
      setEstadoOptions([])
      setEstado('')
      setCiudad('')
      setCiudadOptions([])
    }
  }, [pais])

  // CARGA LAS CIUDADES CUANDO CAMBIA EL ESTADO
  useEffect(() => {
    if (estado) {
      getAllCities(estado)
        .then(result => {
          setCiudadOptions(result)
          setCiudad('')
        })
        .catch(() => {
          setCiudadOptions([])
          setCiudad('')
        })
    } else {
      setCiudadOptions([])
      setCiudad('')
    }
  }, [estado])

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif'] },
    onDrop: (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      const reader = new FileReader()
      
      reader.onload = () => setImage(reader.result as string)
      reader.readAsDataURL(file)
    }
  })

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  useEffect(() => {
    if (alert) {
      const timeout = setTimeout(() => setAlert(null), 5000)
      
      return () => clearTimeout(timeout)
    }
  }, [alert])

  const handleSave = async () => {
    const data = {
      nombre,
      correo,
      telefono,
      empresaid,

      // rnc,
      // pais,
      // estado,
      // ciudad,
      // tipo,
      // nombreContacto,
      // telefonoContacto,
      // correoContacto,
      // imagen: image 
      //TODO: hay que adaptarlo al modulo referimiento o crearlo 
      // template: "string",
      // completado: 0,
      // usuarioId: 0,
      // codigo: "string",
      // empresa: "string",
      // password: "string",
      // urlApp: "string"
    }

    try {
      const response = await CreateReferido(data)

      if (response && response.status === 200) {
        setAlert({ message: 'Creado correctamente', severity: 'success' })
      } else {
        setAlert({ message: 'Error al crear', severity: 'error' })
      }

      Refrescardata()

      onClose()
    } catch (error) {
      setAlert({ message: 'Error al crear referido', severity: 'error' })
      console.error('Error al crear referido:', error)
    }
  }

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
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}

      <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle align="center">Nuevo Referido</DialogTitle>
      <DialogContent>
        <Grid container spacing={3}>
          {/* Imagen/avatar */}
          <Grid item xs={12} sm={3} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Box {...getRootProps()} sx={{ cursor: 'pointer' }}>
              <input {...getInputProps()} />
              <CustomAvatar size={160} src={image || undefined}>
                {!image && <i className="tabler-camera-plus" style={{ fontSize: 40, color: '#aaa' }} />}
              </CustomAvatar>
              
            </Box>
          </Grid>
          {/* Información de la empresa */}
          <Grid item xs={12} sm={9}>

            <Typography variant="subtitle2" mb={1} fontWeight={600}>
              Información de la empresa
            </Typography>
            <Divider sx={{ my: 1, borderBottom: '1px solid lightgray' }} />
            <br />
            <Grid container spacing={2}>
              {/* Fila 1: Nombre, Correo, Teléfono, RNC */}
              <Grid item xs={12} sm={3}>
                <CustomTextField fullWidth label="Nombre" value={nombre} onChange={e => setNombre(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField fullWidth label="Correo Electrónico" value={correo} onChange={e => setCorreo(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField fullWidth label="Teléfono" value={telefono} onChange={e => setTelefono(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField fullWidth label="RNC" value={rnc} onChange={e => setRnc(e.target.value)} />
              </Grid>
              <br />
              <br />
              {/* Fila 2: País, Estado, Ciudad, Tipo */}
              <Grid item xs={12} sm={3}>
                <CustomTextField
                  label={'País'}
                  select
                  fullWidth
                  id='select-country'
                  variant='outlined'
                  value={pais}
                  onChange={e => setPais(e.target.value)}
                  SelectProps={{ displayEmpty: true }}
                >
                  <MenuItem value=''>Seleccione un país</MenuItem>
                  {paises.map(option => (
                    <MenuItem key={option.countryId || option.id} value={option.countryId || option.id}>
                      {option.country || option.nombre}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField
                  label='Estado'
                  select
                  fullWidth
                  variant='outlined'
                  value={estado}
                  onChange={e => setEstado(e.target.value)}
                  SelectProps={{ displayEmpty: true }}
                  disabled={!pais || estadoOptions.length === 0}
                >
                  <MenuItem value=''>Seleccione un estado</MenuItem>
                  {estadoOptions.map(option => (
                    <MenuItem key={option.regionId || option.id} value={option.regionId || option.id}>
                      {option.region || option.nombre}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField
                  label='Ciudad'
                  select
                  fullWidth
                  variant='outlined'
                  value={ciudad}
                  onChange={e => setCiudad(e.target.value)}
                  SelectProps={{ displayEmpty: true }}
                  disabled={!estado || ciudadOptions.length === 0}
                >
                  <MenuItem value=''>Seleccione una ciudad</MenuItem>
                  {ciudadOptions.map(option => (
                    <MenuItem key={option.cityId || option.id} value={option.cityId || option.id}>
                      {option.city || option.nombre}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField select fullWidth label="Tipo" value={tipo} onChange={e => setTipo(e.target.value)}>
                  <MenuItem value="">Tipo</MenuItem>
                  {tiposEmpresa.map(t => (
                    <MenuItem key={t} value={t}>{t}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
            </Grid>
            <br />
            <br />
            {/* Contacto principal */}
          <Grid item xs={12} mt={2}>
            <Typography variant="subtitle2" mb={1} fontWeight={600}>
              Contacto Principal
            </Typography>
            <Divider sx={{ my: 1, borderBottom: '1px solid lightgray' }} />
            <br />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <CustomTextField fullWidth label="Nombre de Contacto" value={nombreContacto} onChange={e => setNombreContacto(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField fullWidth label="Teléfono de Contacto" value={telefonoContacto} onChange={e => setTelefonoContacto(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField fullWidth label="Correo Electrónico de Contacto" value={correoContacto} onChange={e => setCorreoContacto(e.target.value)} />
              </Grid>
            </Grid>
          </Grid>
          </Grid>
          
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
    </>
  )
}

export default DialogCrearReferido