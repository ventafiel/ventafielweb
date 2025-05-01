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
import { isObject } from '@mui/x-data-grid/internals';

const CrearNuevoActivo = ({ onBack }: { onBack: () => void }) => {
  // Estados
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
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [alert, setAlert] = useState<{
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  } | null>(null);

  // Limpiar alertas después de 5 segundos
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Función para subir archivo
  const UploadFile = async (files: File[]): Promise<string | null> => {
    if (files.length !== 1) {
      setAlert({ message: 'Por favor sube exactamente una imagen', severity: 'warning' });
      return null;
    }

    const file = files[0];
    const formulario = new FormData();
    formulario.append('file', file);

    try {
      const resp = await fetch('/api/Empresa', {
        body: formulario,
        method: 'POST',
      });

      if (!resp.ok) {
        throw new Error('Error al subir la imagen');
      }

      const res = await resp.json();
      const { url } = res;
      return url;
    } catch (error) {
      setAlert({ message: 'Error al subir la imagen', severity: 'error' });
      return null;
    }
  };

  // Función para crear activo
  const CrearActivo = async () => {
    // Validaciones
    if (!nombre) {
      setAlert({ message: 'El nombre del activo es obligatorio', severity: 'warning' });
      return;
    }
    if (!categoriaName) {
      setAlert({ message: 'Por favor selecciona una categoría', severity: 'warning' });
      console.log('Error: categoriaName está vacío. Estado actual:', { categoriaName, categoriaActivoId });
      return;
    }
    if (!categoriaActivoId) {
      setAlert({ message: 'El ID de la categoría es obligatorio', severity: 'warning' });
      return;
    }
    if (precio <= 0) {
      setAlert({ message: 'El precio debe ser mayor que cero', severity: 'warning' });
      return;
    }

    // Depuración
    console.log('Enviando activo con:', {
      nombre,
      categoriaName,
      categoriaActivoId,
      precio,
    });

    const activo = {
      empresaId: 8,
      nombre,
      codigoSerial,
      referenciaPlaca,
      descripcion,
      precio,
      modalidadRenta,
      minimoRenta,
      categoriaActivoId,
      categoriaName,
      imagenUrl: imageUrl || 'TEMPORAL',
      InStock: inStock,
      Impuesto: precioIncluyeImpuesto,
      monto_deposito: montoDeposito,
    };

    try {
      const resp = await CreateActivo(activo);
      if (isObject(resp)) {
        setAlert({ message: 'Activo creado correctamente', severity: 'success' });

        // Subir imagen si existe
        if (imageFiles.length > 0) {
          const uploadedUrl = await UploadFile(imageFiles);
          if (uploadedUrl) {
            await SaveImage({
              imageUrl: uploadedUrl,
              activoId: resp.id,
            });
          }
        }

        setTimeout(onBack, 2000);
      } else {
        setAlert({ message: 'Error al crear el activo', severity: 'error' });
      }
    } catch (error) {
      console.error('Error en CrearActivo:', error);
      setAlert({ message: 'Ha ocurrido un error al crear el activo', severity: 'error' });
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
            <Button variant="tonal" color="primary" onClick={CrearActivo}>
              Guardar Activo
            </Button>
            <Button variant="contained" color="primary">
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
                onImageUrl={(url) => setImageUrl(url)}
                onImageUploaded={(files) => setImageFiles(files)}
              />
            </Grid>
            <Grid item xs={12}>
              <Politicas onPoliticasChange={(value) => console.log(value)} />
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
              <Organizacion
                onCategoriaChange={(value) => {
                  console.log('onCategoriaChange:', value);
                  setCategoriaActivoId(value);
                }}
                onCategoriaName={(value) => {
                  console.log('onCategoriaName:', value);
                  setCategoriaName(value);
                }}
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

export default CrearNuevoActivo;