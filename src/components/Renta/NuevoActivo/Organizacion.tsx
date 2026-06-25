'use client';

// React Imports
import { useEffect, useState } from 'react';

// MUI Imports
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';

// import IconButton from '@mui/material/IconButton';
// import AddIcon from '@mui/icons-material/Add';
import { MenuItem, Typography } from '@mui/material';

// Components Imports
import CustomTextField from '@core/components/mui/TextField';

// API Imports
import { GetAllActivoCategoriaByEmpresaId } from '@/libs/Renta/Activo';

interface Props {
  initialCategoriaId?: number;
  initialCategoriaName?: string;
  onCategoriaChange: (value: number) => void;
  onCategoriaName: (value: string) => void;
  readOnly?: boolean;
}

interface Categoria {
  id: number;
  empresaId: number;
  nombre?: string;
  description?: string;
}

const Organizacion = ({
  initialCategoriaId = 0,
  initialCategoriaName = '',
  onCategoriaChange,
  onCategoriaName,
  readOnly = false
}: Props) => {
  const [categoriaId, setCategoriaId] = useState<number>(initialCategoriaId); // ID de la categoría seleccionada
  const [categorias, setCategorias] = useState<Categoria[]>([]); // Lista de categorías
  const Values = JSON.parse(localStorage.getItem('Values')!);

  // Obtener categorías de la API
  const getCategorias = async () => {
    try {
      const res = await GetAllActivoCategoriaByEmpresaId({ empresaId: Values.empresaId });
      const fetchedCategorias = res as Categoria[];

      setCategorias(fetchedCategorias);

      // Establecer la primera categoría como predeterminada si existe
      if (initialCategoriaId) {
        setCategoriaId(initialCategoriaId);
        onCategoriaChange(initialCategoriaId);
        onCategoriaName(initialCategoriaName);

        return;
      }

      if (initialCategoriaName) {
        const matchedCategoria = fetchedCategorias.find((cat) => cat.nombre === initialCategoriaName);

        if (matchedCategoria) {
          setCategoriaId(matchedCategoria.id);
          onCategoriaChange(matchedCategoria.id);
          onCategoriaName(matchedCategoria.nombre || '');
        }

        return;
      }

      if (fetchedCategorias.length > 0) {
        const firstCategoria = fetchedCategorias[0];

        setCategoriaId(firstCategoria.id);
        onCategoriaChange(firstCategoria.id);
        onCategoriaName(firstCategoria.nombre || '');
        console.log('Categoría inicial:', { id: firstCategoria.id, nombre: firstCategoria.nombre });

        return;
      }

      setCategoriaId(0);
      onCategoriaChange(0);
      onCategoriaName('');
      console.log('No hay categorías disponibles');
    } catch (error) {
      console.error('Error al obtener categorías:', error);
    }
  };

  // Cargar categorías al montar el componente
  useEffect(() => {
    getCategorias();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (initialCategoriaId) {
      setCategoriaId(initialCategoriaId);
      onCategoriaChange(initialCategoriaId);
      onCategoriaName(initialCategoriaName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategoriaId, initialCategoriaName]);

  // Manejar cambio de categoría
  const handleCategoriaChange = (newCategoriaId: number) => {
    setCategoriaId(newCategoriaId);
    onCategoriaChange(newCategoriaId);

    // Buscar la categoría seleccionada por ID
    const selectedCategoria = categorias.find((cat) => cat.id === newCategoriaId);
    const nombre = selectedCategoria?.nombre || '';

    onCategoriaName(nombre);
    console.log('Categoría seleccionada:', { id: newCategoriaId, nombre });
  };

  return (
    <Card>
      <CardHeader title="Organización" titleTypographyProps={{ fontSize: 16 }} />
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={12}>
            <Typography variant="h6" fontSize={14}>
              Categoría
            </Typography>
          </Grid>
          <Grid item xs={10} sm={10} display="flex" alignItems="center">
            <CustomTextField
              fullWidth
              select
              placeholder="Selecciona una categoría"
              value={categoriaId}
              onChange={(e) => handleCategoriaChange(Number(e.target.value))}
              disabled={readOnly}
            >
              <MenuItem value={0}>Selecciona una categoría</MenuItem>
              {categorias.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.nombre || 'Sin nombre'}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          {/* <Grid item xs={2} sm={2} display="flex" justifyContent="center" alignItems="center"> */}
            {/* <IconButton */}
              {/* sx={{
                backgroundColor: '#E3E7FF',
                color: '#6371F7',
                '&:hover': { backgroundColor: '#D0D8FF' },
                borderRadius: 1,
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              disabled={readOnly} */}
            {/* > */}
              {/* <AddIcon /> */}
            {/* </IconButton> */}
          </Grid>
        {/* </Grid> */}

      </CardContent>
    </Card>
  );
};

export default Organizacion;
