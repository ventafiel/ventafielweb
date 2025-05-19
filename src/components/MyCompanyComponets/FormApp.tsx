'use client'

import CustomTextField from '@/@core/components/mui/TextField'
import { Button, Card, CardContent, CardHeader, Grid, MenuItem, Typography, Alert, Snackbar, CircularProgress } from '@mui/material'
import classNames from 'classnames'
import { useEffect, useState } from 'react'
import { GetFormularios, InsertForm, UpdateForm } from '@/libs/MiEmpresaApi/FormularioApp'

type FormType = {
  formUser: {
    nombre: string
    correoElectronicoContacto: string
    paginaWeb: string
    categoria: string
    politicaPrivacidad: string
    descripcionBreve: string
    descripcionCompleta: string
    linkAppStore: string
    empresaid: number
  }[]
}

function FormApp() {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // Estado para controlar notificaciones
  const [alert, setAlert] = useState<{ 
    open: boolean, 
    message: string, 
    severity: 'success' | 'error' | 'info' | 'warning' 
  }>({
    open: false,
    message: '',
    severity: 'info'
  });
  
  // Estado para mostrar loader durante la carga/guardado
  const [loading, setLoading] = useState<boolean>(false);

  const [data] = useState({
    nombre: '',
    correoElectronicoContacto: '',
    paginaWeb: '',
    categoria: '',
    politicaPrivacidad: '',
    descripcionBreve: '',
    descripcionCompleta: '',
    linkAppStore: '',
    empresaid: valor.empresaId
  })

  const initialgeneraldata: FormType = {
    formUser: [
      {
        nombre: data.nombre,
        correoElectronicoContacto: data.correoElectronicoContacto,
        paginaWeb: data.paginaWeb,
        categoria: data.categoria,
        politicaPrivacidad: data.politicaPrivacidad,
        descripcionBreve: data.descripcionBreve,
        descripcionCompleta: data.descripcionCompleta,
        linkAppStore: data.linkAppStore,
        empresaid: data.empresaid
      }
    ]
  }

  const [dataForm, setDataForm] = useState<FormType>(initialgeneraldata);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);

  // Cargar datos iniciales
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        const result = await GetFormularios(valor.empresaId);

        if (result && typeof result === 'object') {
          setDataForm(prevState => ({
            ...prevState,
            formUser: result
          }));
          setIsDataLoaded(true);
        }
      } catch (error) {
        console.error("Error al cargar los datos:", error);
        setAlert({
          open: true,
          message: 'Error al cargar la información de la aplicación',
          severity: 'error'
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [valor.empresaId]);

  useEffect(() => {
    console.log(dataForm);
  }, [dataForm]);

  const handleInputChange = (field: keyof FormType['formUser'][0], value: any) => {
    setDataForm(prevState => ({
      formUser: [
        {
          ...prevState.formUser[0],
          [field]: value
        }
      ]
    }))
  }

  // Cerrar alerta
  const handleCloseAlert = () => {
    setAlert({...alert, open: false});
  };

  const GuardarFormulario = async () => {
    setLoading(true);

    try {
      let formData = dataForm.formUser[0];
      
      type ApiResponse = { error?: string } | undefined;

      let result: ApiResponse;

      // Validación básica
      if (!formData.nombre) {
        throw new Error("El nombre de la aplicación es obligatorio");
      }
      
      if (!formData.correoElectronicoContacto) {
        throw new Error("El correo electrónico de contacto es obligatorio");
      }

      if (isDataLoaded && formData.nombre.length > 0 && formData.empresaid > 0) {
        // Actualizar formulario existente
        result = await UpdateForm(formData) as ApiResponse;
        
        // Verificamos si la respuesta contiene un error
        if (result && result.error) {
          throw new Error(result.error);
        }
        
        console.log('Datos actualizados:', result);
        setAlert({
          open: true,
          message: 'Información actualizada correctamente',
          severity: 'success'
        });
      } else {
        // Insertar nuevo formulario
        formData = { ...formData, empresaid: valor.empresaId };
        result = await InsertForm(formData) as ApiResponse;
        
        // Verificamos si la respuesta contiene un error
        if (result && result.error) {
          throw new Error(result.error);
        }
        
        console.log('Datos insertados:', result);
        setAlert({
          open: true,
          message: 'Información guardada correctamente',
          severity: 'success'
        });
        
        // Actualizar estado para indicar que tenemos datos cargados
        setIsDataLoaded(true);
      }
    } catch (error) {
      console.error('Error al guardar el formulario:', error);
      setAlert({
        open: true,
        message: `Error al guardar la información: ${typeof error === 'object' && error !== null && 'message' in error ? (error as any).message : 'Error desconocido'}`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Snackbar 
        open={alert.open} 
        autoHideDuration={6000} 
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseAlert} 
          severity={alert.severity} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {alert.message}
        </Alert>
      </Snackbar>
      
      <Grid className='step-8'>
        <Card>
          <CardHeader title='Información General para la App' />
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={{ xs: 2, md: 3 }}>
              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label="Nombre de la aplicación"
                  name='NameApp'
                  variant='outlined'
                  value={ dataForm.formUser.length > 0 ? dataForm.formUser[0].nombre : ''}
                  onChange={e => handleInputChange('nombre', String(e.target.value))}
                  required
                />
              </Grid>

              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label="Correo Electrónico de Contacto"
                  name='Email'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].correoElectronicoContacto : ''}
                  onChange={e => handleInputChange('correoElectronicoContacto', String(e.target.value))}
                  required
                />
              </Grid>
              <Grid item xs={2.4}>
                <CustomTextField
                  select
                  fullWidth
                  label="Categoría"
                  name='Address'
                  variant='outlined'
                  SelectProps={{ displayEmpty: true }}
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].categoria : ''}
                  onChange={e => handleInputChange('categoria', String(e.target.value))}
                >
                  <MenuItem key='Negocio' value='Negocio'>
                    Negocios
                  </MenuItem>
                  <MenuItem key='Juegos' value='Juegos'>
                    Juegos
                  </MenuItem>
                  <MenuItem key='Educacion' value='Educacion'>
                    Educacion
                  </MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label="Página Web (opcional)"
                  name='pageweb'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].paginaWeb : ''}
                  onChange={e => handleInputChange('paginaWeb', String(e.target.value))}
                />
              </Grid>
              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label="Enlace Política de privacidad"
                  name='privacypolitic'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].politicaPrivacidad : ''}
                  onChange={e => handleInputChange('politicaPrivacidad', String(e.target.value))}
                />
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  label="Descripción Breve"
                  name='descriptbreve'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].descripcionBreve : ''}
                  onChange={e => handleInputChange('descripcionBreve', String(e.target.value))}
                />
                <p>(80 caracteres)</p>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  label="Link de App"
                  name='linkAppStore'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].linkAppStore : ''}
                  onChange={e => handleInputChange('linkAppStore', String(e.target.value))}
                />
                <p>(80 caracteres)</p>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  rows={10}
                  multiline
                  label="Descripción Completa"
                  name='descriptcompl'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].descripcionCompleta : ''}
                  onChange={e => handleInputChange('descripcionCompleta', String(e.target.value))}
                />
                <p> (Hasta 4000 caracteres) </p>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
        <br />
        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'right', gap: 3 }}>
          <Button
            size='large'
            variant='contained'
            className={classNames('min-is-[200px]')}
            onClick={GuardarFormulario}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </Grid>
      </Grid>
    </>
  )
}

export default FormApp