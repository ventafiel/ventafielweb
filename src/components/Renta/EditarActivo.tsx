'use client';

import { Box, Button, CardHeader, Grid } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import React, { useState, useEffect, useCallback } from 'react';
import ActivoInfo from './NuevoActivo/ActivoInfo';
import Precio from './NuevoActivo/Precio';
import Politicas from './NuevoActivo/Politicas';
import InfoRenta from './NuevoActivo/InfoRenta';
import Organizacion from './NuevoActivo/Organizacion';
import SubirImagen from './NuevoActivo/SubirImagen';
import type { Activo, Categoria } from '@/libs/Renta/RentaConfiguraciones';

interface EditarActivoProps {
  onClose: () => void
  onSubmit: (params: any) => Promise<void>
  categorias: Categoria[]
  activo: Activo | null
  readOnly?: boolean
}

type EditarActivoFormData = {
  id: number
  nombre: string
  codigoSerial: string
  referenciaPlaca: string
  descripcion: string
  precio: number
  modalidadRenta: string
  minimoRenta: number
  categoriaActivoId: number
  categoriaName: string
  imagenUrl: string
  imageUrls: string[]
  montoDeposito: number
  politicas: string
  inStock: boolean
  imageFiles: File[]
}

const normalizeModalidadRenta = (value: string | undefined) => {
  const normalizedValue = String(value || '').trim().toUpperCase()

  if (normalizedValue === 'D') return 'D'
  if (normalizedValue === 'DH' || normalizedValue === 'HD') return 'DH'

  return 'H'
}

const EditarActivo = ({ onClose, onSubmit, categorias, activo, readOnly = false }: EditarActivoProps) => {
  const [formData, setFormData] = useState<EditarActivoFormData>({
    id: activo?.id || 0,
    nombre: activo?.nombre || '',
    codigoSerial: activo?.codigoSerial || activo?.numero || '',
    referenciaPlaca: activo?.referenciaPlaca || '',
    descripcion: activo?.descripcion || '',
    precio: Number(activo?.precio?.replace('$', '').replace(/,/g, '')) || 0,
    modalidadRenta: normalizeModalidadRenta(activo?.modalidadRenta),
    minimoRenta: activo?.minimoRenta || 0,
    categoriaActivoId: activo?.categoriaActivoId || 0,
    categoriaName: activo?.categoria || '',
    imagenUrl: activo?.imagenUrl || activo?.avatar || '',
    imageUrls: activo?.imageUrls || [],
    montoDeposito: activo?.montoDeposito || 0,
    politicas: activo?.politicas || '',
    inStock: activo?.inStock || false,
    imageFiles: [],
  })

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cuando se abre Ver/Editar, se cargan los datos completos del activo seleccionado.
  useEffect(() => {
    if (activo) {
      setFormData({
        id: activo.id,
        nombre: activo.nombre,
        codigoSerial: activo.codigoSerial || activo.numero,
        referenciaPlaca: activo.referenciaPlaca || '',
        descripcion: activo.descripcion || '',
        precio: Number(activo.precio?.replace('$', '').replace(/,/g, '')) || 0,
        modalidadRenta: normalizeModalidadRenta(activo.modalidadRenta),
        minimoRenta: activo.minimoRenta || 0,
        categoriaActivoId: activo.categoriaActivoId || 0,
        categoriaName: activo.categoria || '',
        imagenUrl: activo.imagenUrl || activo.avatar || '',
        imageUrls: activo.imageUrls || [],
        montoDeposito: activo.montoDeposito || 0,
        politicas: activo.politicas || '',
        inStock: activo.inStock || false,
        imageFiles: [],
      })
    }
  }, [activo])

  const handleSubmit = () => {
    setIsSubmitting(true)
    onSubmit(formData)
  }

  const updateFormField = useCallback(<K extends keyof EditarActivoFormData>(field: K, value: EditarActivoFormData[K]) => {
    setFormData((prev) => (prev[field] === value ? prev : { ...prev, [field]: value }))
  }, [])

  const handleNameChange = useCallback((value: string) => {
    updateFormField('nombre', value)
  }, [updateFormField])

  const handleSerialChange = useCallback((value: string) => {
    updateFormField('codigoSerial', value)
  }, [updateFormField])

  const handleReferenceChange = useCallback((value: string) => {
    updateFormField('referenciaPlaca', value)
  }, [updateFormField])

  const handleDescriptionChange = useCallback((value: string) => {
    updateFormField('descripcion', value)
  }, [updateFormField])

  const handlePrecioChange = useCallback((value: number) => {
    updateFormField('precio', value)
  }, [updateFormField])

  const handleMontoDepositoChange = useCallback((value: number) => {
    updateFormField('montoDeposito', value)
  }, [updateFormField])

  const handlePoliticasChange = useCallback((value: string) => {
    updateFormField('politicas', value)
  }, [updateFormField])

  const handleInStockChange = useCallback((value: boolean) => {
    updateFormField('inStock', value)
  }, [updateFormField])

  const handleModalidadRentaChange = useCallback((value: string) => {
    updateFormField('modalidadRenta', value)
  }, [updateFormField])

  const handleTiempoMinimoRentaChange = useCallback((value: number) => {
    updateFormField('minimoRenta', value)
  }, [updateFormField])

  const handleImageUrlChange = useCallback((value: string | null) => {
    updateFormField('imagenUrl', value || '')
  }, [updateFormField])

  const handleImageUploaded = useCallback((files: File[]) => {
    updateFormField('imageFiles', files)
  }, [updateFormField])

  const handleImageUrlsChange = useCallback((urls: string[]) => {
    updateFormField('imageUrls', urls)
  }, [updateFormField])

  const handleClose = () => {
    setFormData({
      id: 0,
      nombre: '',
      codigoSerial: '',
      referenciaPlaca: '',
      descripcion: '',
      precio: 0,
      modalidadRenta: 'H',
      minimoRenta: 0,
      categoriaActivoId: 0,
      categoriaName: '',
      imagenUrl: '',
      imageUrls: [],
      montoDeposito: 0,
      politicas: '',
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

        {readOnly ? (
          <Grid item>
            <Button
              variant="tonal"color="primary"startIcon={<ArrowBackIcon />}onClick={handleClose}>
              Volver atrás
            </Button>
          </Grid>
        ) : (
          <Grid item>
            <Box display="flex" gap={2}>
              <Button variant="tonal" color="primary" onClick={handleClose}>
                Volver atrás
              </Button>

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
                onNameChange={handleNameChange}
                onSerialChange={handleSerialChange}
                onReferenceChange={handleReferenceChange}
                onDescriptionChange={handleDescriptionChange}
                readOnly={readOnly}
              />
            </Grid>
            <Grid item xs={12}>
              <SubirImagen
                initialImageUrl={formData.imagenUrl}
                initialImageUrls={formData.imageUrls}
                onImageUrl={handleImageUrlChange}
                onImageUploaded={handleImageUploaded}
                onImageUrlsChange={handleImageUrlsChange}
                readOnly={readOnly}
              />
            </Grid>
            <Grid item xs={12}>
              <Politicas
                initialPoliticas={formData.politicas}
                onPoliticasChange={handlePoliticasChange}
                readOnly={readOnly}
              />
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
                onPrecioChange={handlePrecioChange}
                onMontoDepositoChange={handleMontoDepositoChange}
                onPrecioIncluyeImpuestoChange={(value) => value}
                onInStockChange={handleInStockChange}
                readOnly={readOnly}
              />
            </Grid>
            <Grid item xs={12}>
              <InfoRenta
                initialModalidadRenta={formData.modalidadRenta}
                initialTiempoMinimoRenta={formData.minimoRenta}
                onModalidadRentaChange={handleModalidadRentaChange}
                onTiempoMinimoRentaChange={handleTiempoMinimoRentaChange}
                readOnly={readOnly}
              />
            </Grid>
            <Grid item xs={12}>
              <Organizacion
                initialCategoriaId={formData.categoriaActivoId}
                initialCategoriaName={formData.categoriaName}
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


