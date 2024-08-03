'use client'

import CustomTextField from '@/@core/components/mui/TextField'

// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { Button, Card, CardContent, CardHeader, Grid, MenuItem, Typography } from '@mui/material'
import classNames from 'classnames'
import { useEffect, useState } from 'react'
import { GetFormularios, InsertForm, UpdateForm } from '@/libs/MiEmpresaApi/FormularioApp'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'

// type DropCategoria = {
//   Negocios: string
//   categoria: string
//   Juegos: string
//   Educacion: string
//   data?:FormType
// }
type FormType = {
  formUser: {
    nombre: string
    correoElectronicoContacto: string
    paginaWeb: string
    categoria: string
    politicaPrivacidad: string
    descripcionBreve: string
    descripcionCompleta: string
    empresaid: number
  }[]
}

function FormApp() {
  // const [status, setStatus] = useState<DropCategoria['categoria']>('')
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = UseFidelizacionHook(GetFormularios, valor.empresaId)

  const [data] = useState({
    nombre: '',
    correoElectronicoContacto: '',
    paginaWeb: '',
    categoria: '',
    politicaPrivacidad: '',
    descripcionBreve: '',
    descripcionCompleta: '',
    empresaid: 8
  })

  // useEffect(() => {
  //   if (dataform.data && typeof dataform.data === 'object') {
  //     setData(prevState => ({ ...prevState, ...dataform.data }))
  //   }
  // }, [dataform.data])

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
        empresaid: data.empresaid
      }
    ]
  }

  const [dataForm, setDataForm] = useState<FormType>(initialgeneraldata)

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setDataForm(prevState => ({ ...prevState, ...DataRequest.data }))
    }
  }, [DataRequest.data])

  // useEffect(() => {
  //   GetFormularios(valor.EmpresaId)
  //     .then(result => {
  //       setDataForm(result)
  //     })
  //     .catch(error => {
  //       console.error('Error fetching forms:', error)
  //     })
  // }, [dataForm])

  // const [value] = useState<FormType>(initialgeneraldata)

  const handleInputChange = (field: keyof any, value: any) => {
    setDataForm(prevState => ({
      ...prevState,
      formUser: prevState.formUser.map(item => ({
        ...item,
        [field]: value
      })) as [any]
    }))
  }

  // const GuardarFormulario = async (params: any) => {
  //   if (dataForm.formUser[0].nombre.length > 0) {
  //     await UpdateForm(params)
  //     console.log('params', params)
  //   } else {
  //     await InsertForm(params)
  //   }
  // }

  const GuardarFormulario = async () => {
    try {
      const formData = dataForm.formUser[0]

      if (formData.nombre.length > 0) {
        await UpdateForm(formData)
        console.log('Datos actualizados:', formData)
      } else {
        await InsertForm(formData)
        console.log('Datos insertados:', formData)
      }
    } catch (error) {
      console.error('Error al guardar el formulario:', error)
    }
  }

  return (
    <>
      <Grid>
        <Card>
          <CardHeader title='Información General para la App' />
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={{ xs: 2, md: 3 }}>
              <Grid item xs={4}>
                <CustomTextField
                  fullWidth
                  label={<Typography color={'black'}>Nombre de la aplicación</Typography>}
                  name='NameApp'
                  variant='outlined'
                  placeholder='Nombre'
                  value={dataForm.formUser.map(x => x.nombre)}
                  onChange={e => handleInputChange('nombre', String(e.target.value))}

                  //className={'is-[650px]'}
                ></CustomTextField>
                <p>El nombre que aparecerá en Google Play y App Store.</p>
              </Grid>

              <Grid item xs={4}>
                <CustomTextField
                  fullWidth
                  label={<Typography color={'black'}>Correo Electrónico de Contacto</Typography>}
                  name='Email'
                  variant='outlined'
                  placeholder='Email'
                  value={dataForm.formUser.map(x => x.correoElectronicoContacto)}
                  onChange={e => handleInputChange('correoElectronicoContacto', String(e.target.value))}
                ></CustomTextField>
                <p>Un correo electrónico donde los usuarios puedan contactar para soporte.</p>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  select
                  fullWidth
                  label={<Typography color={'black'}>Categoría</Typography>}
                  name='Address'
                  variant='outlined'
                  SelectProps={{ displayEmpty: true }}
                  placeholder='Categoria'
                  value={dataForm.formUser.map(x => x.categoria)}
                  onChange={e => handleInputChange('categoria', String(e.target.value))}
                >
                  <MenuItem value='' disabled>
                    <em>Categoria</em>
                  </MenuItem>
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
                <p>La categoría a la que pertenece la aplicación (e.g. Juegos, Educación, Negocios, etc.).</p>
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  label={<Typography color={'black'}>Página Web (opcional)</Typography>}
                  name='pageweb'
                  variant='outlined'
                  placeholder='www.com'
                  value={dataForm.formUser.map(x => x.paginaWeb)}
                  onChange={e => handleInputChange('paginaWeb', String(e.target.value))}
                ></CustomTextField>
                <p>Un enlace a la página web oficial de la aplicación.</p>
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  label={<Typography color={'black'}>Política de privacidad</Typography>}
                  name='privacypolitic'
                  variant='outlined'
                  placeholder='www.com'
                  value={dataForm.formUser.map(x => x.politicaPrivacidad)}
                  onChange={e => handleInputChange('politicaPrivacidad', String(e.target.value))}
                ></CustomTextField>

                <p>Un enlace a la política de privacidad de la aplicación.</p>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  rows={3}
                  multiline
                  label={<Typography color={'black'}>Descripción Breve</Typography>}
                  name='descriptbreve'
                  variant='outlined'
                  placeholder='Descripción...'
                  value={dataForm.formUser.map(x => x.descripcionBreve)}
                  onChange={e => handleInputChange('descripcionBreve', String(e.target.value))}
                ></CustomTextField>

                <p>Un resumen breve de lo que hace la aplicación (80 caracteres)</p>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  rows={10}
                  multiline
                  label={<Typography color={'black'}>Descripción Completa</Typography>}
                  name='descriptcompl'
                  variant='outlined'
                  placeholder='Descripción...'
                  value={dataForm.formUser.map(x => x.descripcionCompleta)}
                  onChange={e => handleInputChange('descripcionCompleta', String(e.target.value))}
                ></CustomTextField>
                <p>
                  Una descripción detallada de las características y funcionalidades de la aplicación (hasta 4000
                  caracteres)
                </p>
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
            onClick={() => GuardarFormulario()}
          >
            Guardar
          </Button>
        </Grid>
      </Grid>
    </>
  )
}

export default FormApp
