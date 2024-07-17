'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import { Card, CardContent, CardHeader, Grid } from '@mui/material'
import classNames from 'classnames'
import { useState } from 'react'

function ContactosMyCompany() {
  const [DataContacto, SetDataContacto] = useState({
    id: 0,
    nombre: '',
    correo: '',
    direccion: '',
    cargo: '',
    telofono: '',
    area: '',
    pais: '',
    ciudad: '',
    status: '',
    estado: '',
    telefono: ''
  })

  type AddContactData = {
    nombre?: string
    id?: number
    area?: string
    direccion?: string
    telefono?: string
    status?: string
    pais?: string
    ciudad?: string
    estado?: string
    cargo?: string
  }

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
                    // value={generaldata?.contactname}
                    // onChange={e => setGeneraldata({ ...generaldata, contactname: e.target.value })}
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
                    // value={generaldata?.IdContact}
                    // onChange={e => setGeneraldata({ ...generaldata, IdContact: e.target.value })}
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
                    // value={generaldata?.AddressContact}
                    // onChange={e => setGeneraldata({ ...generaldata, AddressContact: e.target.value })}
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
                    // value={generaldata?.CountryContact}
                    // onChange={e => setGeneraldata({ ...generaldata, CountryContact: e.target.value })}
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
                    // value={generaldata?.CityContact}
                    // onChange={e => setGeneraldata({ ...generaldata, CityContact: e.target.value })}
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
                    // value={generaldata?.stateContact}
                    // onChange={e => setGeneraldata({ ...generaldata, stateContact: e.target.value })}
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
                    // value={generaldata?.phoneContact}
                    // onChange={e => setGeneraldata({ ...generaldata, phoneContact: e.target.value })}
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
                    // value={generaldata?.emailContact}
                    // onChange={e => setGeneraldata({ ...generaldata, emailContact: e.target.value })}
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
                    // value={generaldata?.contactname}
                    // onChange={e => setGeneraldata({ ...generaldata, contactname: e.target.value })}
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
                    // value={generaldata?.IdContact}
                    // onChange={e => setGeneraldata({ ...generaldata, IdContact: e.target.value })}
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
                    // value={generaldata?.AddressContact}
                    // onChange={e => setGeneraldata({ ...generaldata, AddressContact: e.target.value })}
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
                    // value={generaldata?.CountryContact}
                    // onChange={e => setGeneraldata({ ...generaldata, CountryContact: e.target.value })}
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
                    // value={generaldata?.CityContact}
                    // onChange={e => setGeneraldata({ ...generaldata, CityContact: e.target.value })}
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
                    // value={generaldata?.stateContact}
                    // onChange={e => setGeneraldata({ ...generaldata, stateContact: e.target.value })}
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
                    // value={generaldata?.phoneContact}
                    // onChange={e => setGeneraldata({ ...generaldata, phoneContact: e.target.value })}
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
                    // value={generaldata?.emailContact}
                    // onChange={e => setGeneraldata({ ...generaldata, emailContact: e.target.value })}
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
                    // value={generaldata?.contactname}
                    // onChange={e => setGeneraldata({ ...generaldata, contactname: e.target.value })}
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
                    // value={generaldata?.IdContact}
                    // onChange={e => setGeneraldata({ ...generaldata, IdContact: e.target.value })}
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
                    // value={generaldata?.AddressContact}
                    // onChange={e => setGeneraldata({ ...generaldata, AddressContact: e.target.value })}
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
                    // value={generaldata?.CountryContact}
                    // onChange={e => setGeneraldata({ ...generaldata, CountryContact: e.target.value })}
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
                    // value={generaldata?.CityContact}
                    // onChange={e => setGeneraldata({ ...generaldata, CityContact: e.target.value })}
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
                    // value={generaldata?.stateContact}
                    // onChange={e => setGeneraldata({ ...generaldata, stateContact: e.target.value })}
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
                    // value={generaldata?.phoneContact}
                    // onChange={e => setGeneraldata({ ...generaldata, phoneContact: e.target.value })}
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
                    // value={generaldata?.emailContact}
                    // onChange={e => setGeneraldata({ ...generaldata, emailContact: e.target.value })}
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
