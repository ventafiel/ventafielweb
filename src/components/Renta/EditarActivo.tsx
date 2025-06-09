'use client';

import {Box, Button, CardHeader, Grid } from '@mui/material';
import React, { useState, useEffect } from 'react';
import ActivoInfo from './NuevoActivo/ActivoInfo';
import Precio from './NuevoActivo/Precio';

// import SubirImagen from './NuevoActivo/SubirImagen';
import Politicas from './NuevoActivo/Politicas';
import InfoRenta from './NuevoActivo/InfoRenta';
import Organizacion from './NuevoActivo/Organizacion';
import SubirImagen from './NuevoActivo/SubirImagen';


interface Categoria {
  id: number
  empresaId: number
  nombre: string
  estado: string
  descripcion: string
  avatar?: string
}

export type Activo = {
  id: number
  numero: string
  nombre: string
  categoria: string
  precio: string
  estado: string
  descripcion: string
  avatar?: string
}



const EditarActivo = ({
    onClose,
    onSubmit,
    categorias,
    activo,
}: {
    onClose: () => void
    onSubmit: (params: any) => Promise<void>
  categorias: Categoria[]
  activo: Activo | null
}) => {
  const [formData, setFormData] = useState({
    id: activo?.id || 0,
    nombre: activo?.nombre || '',
    codigoSerial: activo?.numero || '',
    referenciaPlaca: '',
    descripcion: activo?.descripcion || '',
    precio: Number(activo?.precio?.replace('$', '').replace(/,/g, '')) || 0,
    modalidadRenta: activo?.estado === 'Activo' ? 'Disponible' : 'No Disponible',
    minimoRenta: 0,
    categoriaActivoId: 0,
    categoriaName: activo?.categoria || '',
    imagenUrl: activo?.avatar || '',
    montoDeposito: 0,
    inStock: false,
    imageFiles: [],
})

useEffect(() => {
    if (activo) {
      setFormData({
        id: activo.id,
        nombre: activo.nombre,
        codigoSerial: activo.numero,
        referenciaPlaca: '',
        descripcion: activo.descripcion || '',
        precio: Number(activo.precio?.replace('$', '').replace(/,/g, '')) || 0,
        modalidadRenta: activo.estado === 'Activo' ? 'Disponible' : 'No Disponible',
        minimoRenta: 0,
        categoriaActivoId: 0,
        categoriaName: activo.categoria || '',
        imagenUrl: activo.avatar || '',
        montoDeposito: 0,
        inStock: false,
        imageFiles: [],
    })
}
}, [activo])


  const handleSubmit = () => {
    setIsSubmitting(true)
    onSubmit(formData)
  }

  const [isSubmitting, setIsSubmitting] = useState(false);
    const [, setImageUrl] = useState<string | null>(null);
    const [, setImageFiles] = useState<File[]>([]);


  
  const handleClose = () => {
    setFormData({
      id: 0,
      nombre: '',
      codigoSerial: '',
      referenciaPlaca: '',
      descripcion: '',
      precio: 0,
      modalidadRenta: 'Disponible',
      minimoRenta: 0,
      categoriaActivoId: 0,
      categoriaName: '',
      imagenUrl: '',
      montoDeposito: 0,
      inStock: false,
      imageFiles: [],
    })
    onClose()
  }


  return (
    <>

      <Grid container spacing={4} alignItems="center" justifyContent="space-between">
        <Grid item xs={12} sm={6}>
          <CardHeader
            titleTypographyProps={{ variant: 'h6', fontSize: 22 }}
            title="Editar Activo"
            subheader="Orders placed across your store"
          />
        </Grid>
        <Grid item>
          <Box display="flex" gap={2}>
            <Button variant="tonal" color="secondary" onClick={handleClose}>
              Descartar
            </Button>
            <Button variant="tonal" color="primary" onClick={handleSubmit} disabled={isSubmitting}>
              Actualizar Activo
            </Button>
            {/* <Button variant="contained" color="primary" onClick={handleSubmit} disabled={isSubmitting}>
              Publicar Activo
            </Button> */}
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Grid container spacing={4}>
            <Grid item xs={12}>

              {/* <CustomTextField 
              label="Nombre" 
              name="nombre" 
              value={formData.nombre} 
              onChange={(e) => updateFormData('nombre', e.target.value)} 
              fullWidth sx={{ mt: 2 }} required /> */}
                
              <ActivoInfo

                initialName={formData.nombre}
                initialSerial={formData.codigoSerial}
                initialReference={formData.referenciaPlaca}
                initialDescription={formData.descripcion}

                onNameChange={(value) => { formData.nombre = value }}
                onSerialChange={(value) => { formData.codigoSerial = value }}
                onReferenceChange={(value) => { formData.referenciaPlaca = value }}
                onDescriptionChange={(value) => { formData.descripcion = value }}
              />
            </Grid>
            <Grid item xs={12}>
              <SubirImagen
                onImageUrl={(value) => setImageUrl(value)}
                onImageUploaded={(files) => setImageFiles(files)}
              />
            </Grid>
            <Grid item xs={12}>
              <Politicas onPoliticasChange={() => {}} />
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Precio
                onPrecioChange={(value) => formData.precio = value}
                onMontoDepositoChange={(value) => formData.montoDeposito = value}
                onPrecioIncluyeImpuestoChange={(value) => value}
                onInStockChange={(value) => formData.inStock = value}
              />
            </Grid>
            <Grid item xs={12}>
              <InfoRenta
                onModalidadRentaChange={(value) => formData.modalidadRenta = value}
                onTiempoMinimoRentaChange={(value) => formData.minimoRenta = value}
              />
            </Grid>
            <Grid item xs={12}>
              <Organizacion
                onCategoriaChange={(newCategoriaId) => {
                const selectedCategoria = categorias.find((cat) => cat.id === newCategoriaId);

                setFormData((prev) => ({
                ...prev,
                categoriaActivoId: newCategoriaId,
                categoriaName: selectedCategoria ? selectedCategoria.nombre : '',
                }));

            }}
            onCategoriaName={(newCategoriaName) => {
                setFormData((prev) => ({
                ...prev,
                categoriaName: newCategoriaName,
                }));
            }}
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

export default EditarActivo;


