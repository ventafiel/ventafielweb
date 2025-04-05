'use client'
import { Box, Button, CardHeader, Grid } from '@mui/material'
import React from 'react'
import ActivoInfo from './NuevoActivo/ActivoInfo'
import Precio from './NuevoActivo/Precio'
import SubirImagen from './NuevoActivo/SubirImagen'
import Politicas from './NuevoActivo/Politicas'
import InfoRenta from './NuevoActivo/InfoRenta'
import Organizacion from './NuevoActivo/Organizacion'

const CrearNuevoActivo = () => {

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
      <Grid container spacing={4} alignItems="center" justifyContent="space-between">
        <Grid item xs={12} sm={6}>
          <CardHeader
            titleTypographyProps={{ variant: 'h6', fontSize: 22 }}
            title="Añadir Nuevo Activo"
            subheader="Orders placed across your store"
          />
        </Grid>
        <Grid item>
          <Box display="flex" gap={2}>
            <Button variant="tonal" color="secondary">Descartar</Button>
            <Button variant="tonal" color="primary">Guardar Activo</Button>
            <Button variant="contained" color="primary">Publicar Activo</Button>
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <ActivoInfo
                onNameChange={(value) => console.log(value)}
                onSerialChange={(value) => console.log(value)}
                onReferenceChange={(value) => console.log(value)}
                onDescriptionChange={(value) => console.log(value)}
              /></Grid>
            <Grid item xs={12}>
              <SubirImagen
                onImageUrl={(url) => console.log(url)}
                onImageUploaded={(files) => console.log(files)}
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
                onPrecioChange={(value) => console.log(value)}
                onMontoDepositoChange={(value) => console.log(value)}
                onPrecioIncluyeImpuestoChange={(value) => console.log(value)}
                onInStockChange={(value) => console.log(value)}
              />
            </Grid>
            <Grid item xs={12}>
              <InfoRenta
                onModalidadRentaChange={(value) => console.log(value)}
                onTiempoMinimoRentaChange={(value) => console.log(value)}
              />

            </Grid>
            <Grid item xs={12}>
              <Organizacion onCategoriaChange={(value) => console.log(value)} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}

export default CrearNuevoActivo;
