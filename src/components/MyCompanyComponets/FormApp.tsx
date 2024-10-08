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
    linkAppStore: string
    empresaid: number
  }[]
}

function FormApp() {
  // const [status, setStatus] = useState<DropCategoria['categoria']>('')
  const valor = JSON.parse(localStorage.getItem('Values')!)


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
        linkAppStore: data.linkAppStore,
        empresaid: data.empresaid
      }
    ]
  }

  const [dataForm, setDataForm] = useState<FormType>(initialgeneraldata)

  useEffect(() => {
     GetFormularios(valor.empresaId).then((result)=>{
      if (result && typeof result === 'object') {
        setDataForm(prevState => ({
          ...prevState,
          formUser: result
        }));
      }
    })
  

  // console.log(DataRequest)

    // if (DataRequest && typeof DataRequest === 'object') {
    //   setDataForm(prevState => ({ ...prevState, ...DataRequest }))
    // }
  }, [])

  
  useEffect(() => {

    console.log(dataForm)
    }, [dataForm])
  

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

  // const handleInputChange = (field: keyof any, value: any) => {
  //   setDataForm(prevState => ({
  //     ...prevState,
  //     formUser: prevState.formUser.map(item => ({
  //       ...item,
  //       [field]: value
  //     })) as [any]
  //   }))
  // }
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
      let formData = dataForm.formUser[0]
      console.log(dataForm.formUser[0])

      if (formData.nombre.length > 0 && formData.empresaid > 0) {
        await UpdateForm(formData)
        console.log('Datos actualizados:', formData)
      } else {
        formData = { ...formData, empresaid: valor.empresaId }

        console.log('Este es el valor de formDAta', formData)
        await InsertForm(formData)
        console.log('Datos insertados:', formData)
      }
    } catch (error) {
      console.error('Error al guardar el formulario:', error)
    }

    // location.reload()
  }

  return (
    <>
      <Grid className='step-8'>
        <Card>
          <CardHeader title='Información General para la App' />
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={{ xs: 2, md: 3 }}>
              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label={<Typography color={'black'}>Nombre de la aplicación</Typography>}
                  name='NameApp'
                  variant='outlined'
                  value={ dataForm.formUser.length > 0 ? dataForm.formUser[0].nombre : ''}
                  onChange={e => handleInputChange('nombre', String(e.target.value))}

                  //className={'is-[650px]'}
                ></CustomTextField>
              </Grid>

              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label={<Typography color={'black'}>Correo Electrónico de Contacto</Typography>}
                  name='Email'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].correoElectronicoContacto : ''}
                  onChange={e => handleInputChange('correoElectronicoContacto', String(e.target.value))}
                ></CustomTextField>
              </Grid>
              <Grid item xs={2.4}>
                <CustomTextField
                  select
                  fullWidth
                  label={<Typography color={'black'}>Categoría</Typography>}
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
                  label={<Typography color={'black'}>Página Web (opcional)</Typography>}
                  name='pageweb'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].paginaWeb : ''}
                  onChange={e => handleInputChange('paginaWeb', String(e.target.value))}
                ></CustomTextField>
              </Grid>
              <Grid item xs={2.4}>
                <CustomTextField
                  fullWidth
                  label={<Typography color={'black'}>Enlace Política de privacidad</Typography>}
                  name='privacypolitic'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].politicaPrivacidad : ''}
                  onChange={e => handleInputChange('politicaPrivacidad', String(e.target.value))}
                ></CustomTextField>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  label={<Typography color={'black'}>Descripción Breve</Typography>}
                  name='descriptbreve'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].descripcionBreve : ''}
                  onChange={e => handleInputChange('descripcionBreve', String(e.target.value))}
                ></CustomTextField>
                <p>(80 caracteres)</p>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  label={<Typography color={'black'}>Link de  App.</Typography>}
                  name='descriptbreve'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].linkAppStore : ''}
                  onChange={e => handleInputChange('linkAppStore', String(e.target.value))}
                ></CustomTextField>
                <p>(80 caracteres)</p>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  rows={10}
                  multiline
                  label={<Typography color={'black'}>Descripción Completa</Typography>}
                  name='descriptcompl'
                  variant='outlined'
                  value={dataForm.formUser.length > 0 ? dataForm.formUser[0].descripcionCompleta : ''}
                  onChange={e => handleInputChange('descripcionCompleta', String(e.target.value))}
                ></CustomTextField>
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
