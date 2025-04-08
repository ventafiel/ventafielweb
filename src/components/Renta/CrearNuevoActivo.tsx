'use client'
import { Alert, Box, Button, CardHeader, Grid } from '@mui/material'
import React, { useState } from 'react'
import ActivoInfo from './NuevoActivo/ActivoInfo'
import Precio from './NuevoActivo/Precio'
import SubirImagen from './NuevoActivo/SubirImagen'
import Politicas from './NuevoActivo/Politicas'
import InfoRenta from './NuevoActivo/InfoRenta'
import Organizacion from './NuevoActivo/Organizacion'
import { CreateActivo, SaveImage } from '@/libs/Renta/Activo'
import { isObject } from '@mui/x-data-grid/internals'

const CrearNuevoActivo = ({ onBack }: { onBack: () => void }) => {
  const [nombre, setNombre] = useState('');
  const [codigoSerial, setCodigoSerial] = useState('');
  const [referenciaPlaca, setReferenciaPlaca] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaName, setCategoriaName] = useState('');
  const [precio, setPrecio] = useState(0);
  const [modalidadRenta, setModalidadRenta] = useState('');
  const [minimoRenta, setMinimoRenta] = useState(0);
  const [montoDeposito, setMontoDeposito] = useState(0);
  const [categoriaActivoId, setCategoriaActivoId] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [precioIncluyeImpuesto, setPrecioIncluyeImpuesto] = useState(false);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  setTimeout(() => {
    if (alert) {
      setAlert(null)
    }
  }, 5000)


  const CrearActivo = async () => {

    const activo = {
      empresaId: 8,
      nombre: nombre,
      codigoSerial: codigoSerial,
      referenciaPlaca: referenciaPlaca,
      descripcion: descripcion,
      precio: precio,
      modalidadRenta: modalidadRenta,
      minimoRenta: minimoRenta,
      categoriaActivoId: categoriaActivoId,
      categoriaName: categoriaName,
      imagenUrl: (imageUrl) ? imageUrl : 'TEMPORAL',
      InStock: inStock,
      Impuesto: precioIncluyeImpuesto,
      monto_deposito: montoDeposito
    };

    const getURL = async () => {
      const res = await UploadFile(imageFiles);

      return res
    }

    await CreateActivo(activo).then(async (resp) => {
      if (String(isObject(resp))) {
        setAlert({ message: 'Activo creado correctamente', severity: 'success' })

        await SaveImage({
          imageUrl: await getURL(),
          activoId: resp.id
        })
        setTimeout(onBack, 2000)

      } else {
        setAlert({ message: 'Ha ocurrido un error', severity: 'error' })
      }

    }).catch(() => {
      setAlert({ message: 'Ha ocurrido un error', severity: 'error' })
    })
  };

  const UploadFile = async (files: File[]) => {
    if (files.length > 0 && files.length == 1) {
      const file = files[0]

      const formulario = new FormData()

      formulario.append('file', file)

      const resp = await fetch('/api/Empresa', {
        body: formulario,
        method: 'POST'
      })

      const res = await resp.json()

      const { url } = res

      return url
    } else {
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
      <Grid container spacing={4} alignItems='center' justifyContent='space-between'>
        <Grid item xs={12} sm={6}>
          <CardHeader
            titleTypographyProps={{ variant: 'h6', fontSize: 22 }}
            title='Añadir Nuevo Activo'
            subheader='Orders placed across your store'
          />
        </Grid>
        <Grid item>
          <Box display='flex' gap={2}>
            <Button variant="tonal" color="secondary" onClick={onBack}>Descartar</Button>
            <Button variant='tonal' color='primary' onClick={() => { CrearActivo() }}>Guardar Activo</Button>
            <Button variant='contained' color='primary'>Publicar Activo</Button>
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <ActivoInfo
                onNameChange={(value) => setNombre(value)}
                onSerialChange={(value) => setCodigoSerial(value)}
                onReferenceChange={(value) => setReferenciaPlaca(value)}
                onDescriptionChange={(value) => setDescripcion(value)}
              /></Grid>
            <Grid item xs={12}>
              <SubirImagen
                onImageUrl={(url) => setImageUrl(url)}
                onImageUploaded={(files) => setImageFiles(files)}
              />
            </Grid>
            <Grid item xs={12}>
              <Politicas
                onPoliticasChange={(value) => console.log(value)}
              />
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Precio
                onPrecioChange={(value) => setPrecio(value)}
                onMontoDepositoChange={(value) => setMontoDeposito(value)}
                onPrecioIncluyeImpuestoChange={(value) => setPrecioIncluyeImpuesto(value)}
                onInStockChange={(value) => setInStock(value)}
              />
            </Grid>
            <Grid item xs={12}>
              <InfoRenta
                onModalidadRentaChange={(value) => setModalidadRenta(value)}
                onTiempoMinimoRentaChange={(value) => setMinimoRenta(value)}
              />

            </Grid>
            <Grid item xs={12}>
              <Organizacion onCategoriaChange={(value) => setCategoriaActivoId(value)} onCategoriaName={(value) => setCategoriaName(value)} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}

export default CrearNuevoActivo;
