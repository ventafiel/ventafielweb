'use client'

import { useEffect, useState } from 'react'
import { Button, Card, CardContent, CardHeader, Grid, MenuItem, Alert, Snackbar, CircularProgress } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import classNames from 'classnames'
import { GetFormularios, InsertForm, UpdateForm } from '@/libs/MiEmpresaApi/FormularioApp'
import { CATEGORIES } from '@/libs/categorieDataAPP/categoriesData'

type FormType = {
  formUser: {
    nombre: string
    correoElectronicoContacto: string
    paginaWeb: string
    categoria: string
    politicaPrivacidad: string
    descripcionBreve: string
    descripcionCompleta: string
    linkAppStore: string,
    linkAppleStore: string,
    empresaid: number
  }[]
}

function FormApp() {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // Estado para controlar notificaciones
  const [alert, setAlert] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({
    open: false,
    message: '',
    severity: 'info'
  })

  // Estado para mostrar loader durante la carga/guardado
  const [loading, setLoading] = useState<boolean>(false)

  // Estado inicial corregido
  const [dataForm, setDataForm] = useState<FormType>({
    formUser: [
      {
        nombre: '',
        correoElectronicoContacto: '',
        paginaWeb: '',
        categoria: '',
        politicaPrivacidad: '',
        descripcionBreve: '',
        descripcionCompleta: '',
        linkAppStore: '',
        linkAppleStore: '',
        empresaid: valor.empresaId
      }
    ]
  })

  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false)

  // Cargar datos iniciales
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      try {
        const result = await GetFormularios(valor.empresaId)

        if (result && typeof result === 'object') {
          setDataForm({
            formUser: Array.isArray(result) ? result : [result]
          })
          setIsDataLoaded(true)
        }
      } catch (error) {
        setAlert({
          open: true,
          message: 'Error al cargar la información de la aplicación',
          severity: 'error'
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [valor.empresaId])

  // Función corregida para manejar cambios en los inputs
  const handleInputChange = (field: keyof FormType['formUser'][0], value: string) => {
    setDataForm(prevState => {
      const currentForm = prevState.formUser[0] || {
        nombre: '',
        correoElectronicoContacto: '',
        paginaWeb: '',
        categoria: '',
        politicaPrivacidad: '',
        descripcionBreve: '',
        descripcionCompleta: '',
        linkAppStore: '',
        linkAppleStore: '',
        empresaid: valor.empresaId
      }

      return {
        formUser: [
          {
            ...currentForm,
            [field]: value
          }
        ]
      }
    })
  }

  // Cerrar alerta
  const handleCloseAlert = () => {
    setAlert(prev => ({ ...prev, open: false }))
  }

  const GuardarFormulario = async () => {
    setLoading(true)

    try {
      let formData = dataForm.formUser[0]

      type ApiResponse = { error?: string } | undefined

      let result: ApiResponse

      // Validación básica
      if (!formData.nombre) {
        throw new Error('El nombre de la aplicación es obligatorio')
      }

      if (!formData.correoElectronicoContacto) {
        throw new Error('El correo electrónico de contacto es obligatorio')
      }

      if (isDataLoaded && formData.nombre.length > 0 && formData.empresaid > 0) {
        // Actualizar formulario existente
        result = (await UpdateForm(formData)) as ApiResponse

        if (result && result.error) {
          throw new Error(result.error)
        }

        setAlert({
          open: true,
          message: 'Información actualizada correctamente',
          severity: 'success'
        })
      } else {
        // Insertar nuevo formulario
        formData = { ...formData, empresaid: valor.empresaId }
        result = (await InsertForm(formData)) as ApiResponse

        if (result && result.error) {
          throw new Error(result.error)
        }

        setAlert({
          open: true,
          message: 'Información guardada correctamente',
          severity: 'success'
        })

        setIsDataLoaded(true)
      }
    } catch (error) {
      setAlert({
        open: true,
        message: `Error al guardar la información: ${typeof error === 'object' && error !== null && 'message' in error ? (error as any).message : 'Error desconocido'}`,
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  // Función auxiliar para obtener el valor del campo
  const getFieldValue = (field: keyof FormType['formUser'][0]): string => {
    return dataForm.formUser.length > 0 && dataForm.formUser[0] ? String(dataForm.formUser[0][field] ?? '') : ''
  }

  return (
    <>
      <Snackbar
        open={alert.open}
        autoHideDuration={6000}
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseAlert} severity={alert.severity} variant='filled' sx={{ width: '100%' }}>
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
                  label='Nombre de la aplicación'
                  name='NameApp'
                  variant='outlined'
                  value={getFieldValue('nombre')}
                  onChange={e => handleInputChange('nombre', e.target.value)}
                  required
                />
              </Grid>

              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label='Correo Electrónico de Contacto'
                  name='Email'
                  variant='outlined'
                  value={getFieldValue('correoElectronicoContacto')}
                  onChange={e => handleInputChange('correoElectronicoContacto', e.target.value)}
                  required
                />
              </Grid>

              <Grid item xs={2.4}>
                <CustomTextField
                  select
                  fullWidth
                  label='Categoría'
                  name='categoria'
                  variant='outlined'
                  SelectProps={{ displayEmpty: true }}
                  value={getFieldValue('categoria')}
                  onChange={e => handleInputChange('categoria', e.target.value)}
                >
                  {CATEGORIES.map(category => (
                    <MenuItem key={category.key} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>

              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label='Página Web (opcional)'
                  name='pageweb'
                  variant='outlined'
                  value={getFieldValue('paginaWeb')}
                  onChange={e => handleInputChange('paginaWeb', e.target.value)}
                />
              </Grid>

              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label='Enlace Política de privacidad'
                  name='privacypolitic'
                  variant='outlined'
                  value={getFieldValue('politicaPrivacidad')}
                  onChange={e => handleInputChange('politicaPrivacidad', e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  label='Descripción Breve'
                  name='descriptbreve'
                  variant='outlined'
                  value={getFieldValue('descripcionBreve')}
                  onChange={e => handleInputChange('descripcionBreve', e.target.value)}
                />
                <p>(80 caracteres)</p>
              </Grid>

              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  label='Link de App Play Store'
                  name='linkAppStore'
                  variant='outlined'
                  value={getFieldValue('linkAppStore')}
                  onChange={e => handleInputChange('linkAppStore', e.target.value)}
                />
                <p>(80 caracteres)</p>
              </Grid>

              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  label='Link de App Apple Store'
                  name='linkAppleStore'
                  variant='outlined'
                  value={getFieldValue('linkAppleStore')}
                  onChange={e => handleInputChange('linkAppleStore', e.target.value)}
                />
                <p>(80 caracteres)</p>
              </Grid>

              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  rows={10}
                  multiline
                  label='Descripción Completa'
                  name='descriptcompl'
                  variant='outlined'
                  value={getFieldValue('descripcionCompleta')}
                  onChange={e => handleInputChange('descripcionCompleta', e.target.value)}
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
            startIcon={loading ? <CircularProgress size={20} color='inherit' /> : null}
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </Grid>
      </Grid>
    </>
  )
}

export default FormApp
