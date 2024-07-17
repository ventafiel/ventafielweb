'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import { Card, CardContent, CardHeader, Grid } from '@mui/material'
import classNames from 'classnames'

function ContactosMyCompany() {
  return (
    <>
      <Grid container spacing={{ xs: 1, md: 6 }}>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Principal' className='pbe-0' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Nombre'
                    name='contactname'
                    variant='outlined'
                    placeholder='Nombre'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='RNC/ID'
                    name='ID'
                    variant='outlined'
                    placeholder='ID'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={12}>
                  <CustomTextField
                    fullWidth
                    label='Direccion'
                    name='Address'
                    variant='outlined'
                    placeholder='Address'
                    className={classNames('min-is-[1000px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    select
                    label='Pais/Región'
                    name='Country'
                    variant='outlined'
                    placeholder='United States'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    label='Ciudad'
                    name='City'
                    variant='outlined'
                    placeholder='City'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    label='Estado'
                    name='state'
                    variant='outlined'
                    placeholder='State'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Telefono'
                    name='phone'
                    variant='outlined'
                    placeholder='Telefono'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Correo'
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Facturas y Pagos ' className='pbe-0' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Nombre'
                    name='contactname'
                    variant='outlined'
                    placeholder='Nombre'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='RNC/ID'
                    name='ID'
                    variant='outlined'
                    placeholder='ID'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={12}>
                  <CustomTextField
                    fullWidth
                    label='Direccion'
                    name='Address'
                    variant='outlined'
                    placeholder='Address'
                    className={classNames('min-is-[1000px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    select
                    label='Pais/Región'
                    name='Country'
                    variant='outlined'
                    placeholder='United States'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    label='Ciudad'
                    name='City'
                    variant='outlined'
                    placeholder='City'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    label='Estado'
                    name='state'
                    variant='outlined'
                    placeholder='State'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Telefono'
                    name='phone'
                    variant='outlined'
                    placeholder='Telefono'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Correo'
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Administrador del Sistema' className='pbe-0' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Nombre'
                    name='contactname'
                    variant='outlined'
                    placeholder='Nombre'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='RNC/ID'
                    name='ID'
                    variant='outlined'
                    placeholder='ID'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={12}>
                  <CustomTextField
                    fullWidth
                    label='Direccion'
                    name='Address'
                    variant='outlined'
                    placeholder='Address'
                    className={classNames('min-is-[1000px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    select
                    label='Pais/Región'
                    name='Country'
                    variant='outlined'
                    placeholder='United States'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    label='Ciudad'
                    name='City'
                    variant='outlined'
                    placeholder='City'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4}>
                  <CustomTextField
                    fullWidth
                    label='Estado'
                    name='state'
                    variant='outlined'
                    placeholder='State'
                    className={classNames('min-is-[300px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Telefono'
                    name='phone'
                    variant='outlined'
                    placeholder='Telefono'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Correo'
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    className={classNames('min-is-[500px]')}
                  ></CustomTextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}

export default ContactosMyCompany
