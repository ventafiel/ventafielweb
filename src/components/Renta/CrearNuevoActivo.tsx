'use client'
import { Alert, Box, Button, CardHeader, Grid } from '@mui/material'
import React, { useState } from 'react'
import ActivoInfo from './NuevoActivo/ActivoInfo'
import Precio from './NuevoActivo/Precio'
import SubirImagen from './NuevoActivo/SubirImagen'
import Politicas from './NuevoActivo/Politicas'
import InfoRenta from './NuevoActivo/InfoRenta'
import Organizacion from './NuevoActivo/Organizacion'
import { CreateActivo } from '@/libs/Renta/Activo'

const CrearNuevoActivo = ({ onBack }: { onBack: () => void }) => {
  const [nombre, setNombre] = useState('')
  const [codigoSerial, setCodigoSerial] = useState('')
  const [referenciaPlaca, setReferenciaPlaca] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precio, setPrecio] = useState(0)
  const [modalidadRenta, setModalidadRenta] = useState('')
  const [minimoRenta, setMinimoRenta] = useState(0)
  const [categoriaActivoId, setCategoriaActivoId] = useState(0)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  setTimeout(() => {
    if (alert) setAlert(null)
  }, 5000)

  const CrearActivoHandler = async () => {
    const activo = {
      empresaId: JSON.parse(localStorage.getItem('Values') || '{}').empresaId || 8,
      nombre: nombre,
      codigoSerial: codigoSerial,
      referenciaPlaca: referenciaPlaca,
      descripcion: descripcion,
      precio: precio || 2,
      modalidadRenta: modalidadRenta,
      minimoRenta: minimoRenta || 2,
      categoriaActivoId: categoriaActivoId || 2,
      categoriaName: '',
      imagenUrl: imageUrl || '',
    }

    await CreateActivo(activo)
      .then((resp) => {
        String(resp).includes('error')
          ? setAlert({ message: resp, severity: 'error' })
          : setAlert({ message: 'Activo creado correctamente', severity: 'success' })

        if (!String(resp).includes('error')) {
          setTimeout(onBack, 2000) // Regresa después de éxito a Lista de Activos
        }
      })
      .catch(() => {
        setAlert({ message: 'Ha ocurrido un error', severity: 'error' })
      })
  }

  return (
    <>
      {alert && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999, padding: '10px', display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
          <Alert style={{ pointerEvents: 'auto' }} variant="filled" severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Grid container spacing={4} alignItems="center" justifyContent="space-between">
        <Grid item xs={12} sm={6}>
          <CardHeader titleTypographyProps={{ variant: 'h6', fontSize: 22 }} title="Añadir Nuevo Activo" subheader="Orders placed across your store" />
        </Grid>
        <Grid item>
          <Box display="flex" gap={2}>
            <Button variant="tonal" color="secondary" onClick={onBack}>
              Descartar
            </Button>
            <Button variant="tonal" color="primary" onClick={CrearActivoHandler}>
              Guardar Activo
            </Button>
            <Button variant="contained" color="primary" onClick={CrearActivoHandler}>
              Publicar Activo
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <ActivoInfo onNameChange={setNombre} onSerialChange={setCodigoSerial} onReferenceChange={setReferenciaPlaca} onDescriptionChange={setDescripcion} />
            </Grid>
            <Grid item xs={12}>
              <SubirImagen onImageUrl={setImageUrl} onImageUploaded={setImageFiles} />
            </Grid>
            <Grid item xs={12}>
              <Politicas onPoliticasChange={(value) => console.log(value)} />
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Precio onPrecioChange={setPrecio} onMontoDepositoChange={(value) => console.log(value)} onPrecioIncluyeImpuestoChange={(value) => console.log(value)} onInStockChange={(value) => console.log(value)} />
            </Grid>
            <Grid item xs={12}>
              <InfoRenta onModalidadRentaChange={setModalidadRenta} onTiempoMinimoRentaChange={setMinimoRenta} />
            </Grid>
            <Grid item xs={12}>
              <Organizacion onCategoriaChange={setCategoriaActivoId} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}

export default CrearNuevoActivo
