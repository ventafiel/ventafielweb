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
import type {Activo, Categoria} from '@/libs/Renta/RentaConfiguraciones';

interface EditarActivoProps {
  onClose: () => void
  onSubmit: (params: any) => Promise<void>
  categorias: Categoria[]
  activo: Activo | null
  readOnly?: boolean
}

const EditarActivo = ({ onClose, onSubmit, categorias, activo, readOnly = false }: EditarActivoProps) => {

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
            title={readOnly ? 'Detalle del Activo' : 'Editar Activo'}
            subheader={readOnly ? '' : 'Orders placed across your store'}
          />
        </Grid>
        
        <Grid item>
            <Button variant="tonal" color="primary" onClick={handleClose}>
              Volver
            </Button>
        </Grid>

        {!readOnly && (
          <Grid item>
            <Box display="flex" gap={2}>
              <Button variant="tonal" color="secondary" onClick={handleClose}>
                Descartar
              </Button>
              <Button variant="tonal" color="primary" onClick={handleSubmit} disabled={isSubmitting}>
                Actualizar Activo
              </Button>

            </Box>
          </Grid>
        )}
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
                
              <ActivoInfo
                initialName={formData.nombre}
                initialSerial={formData.codigoSerial}
                initialReference={formData.referenciaPlaca}
                initialDescription={formData.descripcion}
                onNameChange={(value) => { formData.nombre = value }}
                onSerialChange={(value) => { formData.codigoSerial = value }}
                onReferenceChange={(value) => { formData.referenciaPlaca = value }}
                onDescriptionChange={(value) => { formData.descripcion = value }}
                readOnly={readOnly}
              />
            </Grid>
            <Grid item xs={12}>
              <SubirImagen
                onImageUrl={(value) => setImageUrl(value)}
                onImageUploaded={(files) => setImageFiles(files)}
                readOnly={readOnly}
              />
            </Grid>
            <Grid item xs={12}>
              <Politicas onPoliticasChange={() => {}} readOnly={readOnly} />
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Precio
                initialPrecio={formData.precio}
                initialMontoDeposito={formData.montoDeposito}
                initialPrecioIncluyeImpuesto={false}
                initialInStock={formData.inStock}
                onPrecioChange={(value) => formData.precio = value}
                onMontoDepositoChange={(value) => formData.montoDeposito = value}
                onPrecioIncluyeImpuestoChange={(value) => value}
                onInStockChange={(value) => formData.inStock = value}
                readOnly={readOnly}
              />
            </Grid>
            <Grid item xs={12}>
              <InfoRenta
                onModalidadRentaChange={(value) => formData.modalidadRenta = value}
                onTiempoMinimoRentaChange={(value) => formData.minimoRenta = value}
                readOnly={readOnly}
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
                readOnly={readOnly}
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

export default EditarActivo;


