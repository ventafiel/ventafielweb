'use client'

import CustomTextField from '@/@core/components/mui/TextField'
import { Card, CardContent, CardHeader, Grid, MenuItem, Typography } from '@mui/material'
import { useState } from 'react'

type DropCategoria = {
  categoria: string
  Juegos: string
  Educacion: string
  Negocios: string
}

function FormApp() {
  const [status, setStatus] = useState<DropCategoria['categoria']>('')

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
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <MenuItem value=''>Category</MenuItem>
                  <MenuItem value='Juegos'>Juegos</MenuItem>
                  <MenuItem value='Educacion'>Educacion</MenuItem>
                  <MenuItem value='Negocios'>Negocios</MenuItem>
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
                ></CustomTextField>
                <p>
                  Una descripción detallada de las características y funcionalidades de la aplicación (hasta 4000
                  caracteres)
                </p>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </>
  )
}

export default FormApp
