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
            <Grid item xs={12}><ActivoInfo /></Grid>
            <Grid item xs={12}><SubirImagen /></Grid>
            <Grid item xs={12}><Politicas /></Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={4}>
            <Grid item xs={12}><Precio /></Grid>
            <Grid item xs={12}><InfoRenta /></Grid>
            <Grid item xs={12}><Organizacion /></Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}

export default CrearNuevoActivo;
