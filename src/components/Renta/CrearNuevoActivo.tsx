'use client';
import { Alert, Box, Button, CardHeader, Grid } from '@mui/material';
import React, { useState, useEffect } from 'react';
import ActivoInfo from './NuevoActivo/ActivoInfo';
import Precio from './NuevoActivo/Precio';
import SubirImagen from './NuevoActivo/SubirImagen';
import Politicas from './NuevoActivo/Politicas';
import InfoRenta from './NuevoActivo/InfoRenta';
import Organizacion from './NuevoActivo/Organizacion';
import { CreateActivo, SaveImage } from '@/libs/Renta/Activo';
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

const CrearNuevoActivo = ({ onBack }: { onBack: () => void }) => {
  // Estados
  const [nombre, setNombre] = useState('');
  const [codigoSerial, setCodigoSerial] = useState('');
  const [referenciaPlaca, setReferenciaPlaca] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaName, setCategoriaName] = useState('');
  const [precio, setPrecio] = useState(0);
  const [modalidadRenta, setModalidadRenta] = useState('H');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [minimoRenta, setMinimoRenta] = useState(0);
  const [montoDeposito, setMontoDeposito] = useState(0);
  const [politicas, setPoliticas] = useState('');
  const [categoriaActivoId, setCategoriaActivoId] = useState(0);
  const [inStock, setInStock] = useState(true);
  const [precioIncluyeImpuesto, setPrecioIncluyeImpuesto] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [alert, setAlert] = useState<{
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  } | null>(null);

  // Obtener empresaId desde localStorage
  const Values = JSON.parse(localStorage.getItem('Values') || '{}');
  const empresaId = Values.empresaId;

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);

      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Función para subir archivo
  const UploadFile = async (file: File): Promise<string | null> => {
    const formulario = new FormData();

    formulario.append('file', file);

    try {
      const resp = await fetch(imageUploadRoutes.Empresa, {
        body: formulario,
        method: 'POST',
      });

      if (!resp.ok) {
        throw new Error(`Error al subir la imagen: ${resp.statusText}`);
      }

      const res = await resp.json();
      const { url } = res;

      return url;
    } catch (error) {
      setAlert({ message: 'Error al subir la imagen', severity: 'error' });

      return null;
    }
  };

  const getFileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}:${file.type}`;

  // Función para crear activo
  const CrearActivoHandler = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

  try {
      // Validaciones
      if (!nombre) {
        setAlert({ message: 'El nombre del activo es obligatorio', severity: 'warning' });
        
        return;
      }

      if (!categoriaActivoId) {
        setAlert({ message: 'Por favor selecciona una categoría', severity: 'warning' });

        return;
      }

      if (precio <= 0) {
        setAlert({ message: 'El precio debe ser mayor que cero', severity: 'warning' });

        return;
      }

      const uniqueImageFiles = imageFiles.filter((file, index, files) =>
        files.findIndex(candidate => getFileKey(candidate) === getFileKey(file)) === index
      );

      const uploadedImageUrls = uniqueImageFiles.length > 0
        ? await Promise.all(uniqueImageFiles.map(UploadFile))
        : [];

      const failedUpload = uploadedImageUrls.some(url => !url);
      const validUploadedUrls = uploadedImageUrls.filter((url): url is string => Boolean(url));
      const finalImageUrl = validUploadedUrls[0] || imageUrl || '';

      if (failedUpload) {
        setAlert({ message: 'No se pudieron subir todas las imágenes', severity: 'error' });

        return;
      }

      const activo = {
        empresaId,
        nombre,
        codigoSerial,
        referenciaPlaca,
        descripcion,
        precio: precio || 2,

        // ModalidadRenta conserva el estado legacy; ModalidadDeDisponibilidad guarda H/D/DH.
        modalidadRenta: 'Disponible',
        ModalidadRenta: 'Disponible',
        modalidadDeDisponibilidad: modalidadRenta,
        ModalidadDeDisponibilidad: modalidadRenta,
        modalidad_de_disponibilidad: modalidadRenta,
        disponibilidad_renta: modalidadRenta,
        Disponibilidad_Renta: modalidadRenta,
        disponibilidadRenta: modalidadRenta,
        DisponibilidadRenta: modalidadRenta,
        minimoRenta: minimoRenta || 2,
        categoriaActivoId: categoriaActivoId || 2,
        categoriaName: categoriaName || '',
        imagenUrl: finalImageUrl || '',
        inStock,
        InStock: inStock,
        Impuesto: precioIncluyeImpuesto,
        MontoDeposito: montoDeposito,
        PoliticaRenta: politicas,
      };

      const resp = await CreateActivo(activo);

      if (String(resp).includes('error')) {
        setAlert({ message: String(resp), severity: 'error' });

        return;
      }

      const activoId = Number(
        resp?.id ??
        resp?.Id ??
        resp?.activoId ??
        resp?.ActivoId ??
        resp?.data?.id ??
        (typeof resp === 'number' || typeof resp === 'string' ? resp : 0)
      );

      if (validUploadedUrls.length > 0 && activoId <= 0) {
        throw new Error('El servidor no devolvió el ID del activo para asociar las imágenes');
      }

      await Promise.all(
        validUploadedUrls.slice(1).map(url => SaveImage({ activoId, imageUrl: url }))
      );

      setAlert({ message: 'Activo creado correctamente', severity: 'success' });
      setTimeout(onBack, 2000);
    } catch (error) {
      setAlert({ message: 'Ha ocurrido un error al crear el activo', severity: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <Button variant="tonal" color="secondary" onClick={onBack}>
              Descartar
            </Button>
            {/* <Button variant="tonal" color="primary" onClick={CrearActivoHandler} disabled={isSubmitting}>
              Guardar Activo
            </Button> */}
            <Button variant="contained" color="primary" onClick={CrearActivoHandler} disabled={isSubmitting}>
              Publicar Activo
            </Button>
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
              />
            </Grid>
            <Grid item xs={12}>
              <SubirImagen
                initialImageUrl={imageUrl || ''}
                onImageUrl={(value) => setImageUrl(value)}
                onImageUploaded={(files) => setImageFiles(files)}
              />
            </Grid>
            <Grid item xs={12}>
              <Politicas onPoliticasChange={(value) => setPoliticas(value)} />
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Precio
                initialInStock={inStock}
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
              <Organizacion
                onCategoriaChange={(value) => setCategoriaActivoId(value)}
                onCategoriaName={(value) => setCategoriaName(value)}
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

export default CrearNuevoActivo;
