'use client'
import { useState } from 'react'

import { CardContent, Card, Grid, Typography, CardHeader, Button } from '@mui/material'
import classNames from 'classnames'

import CustomTextField from '@/@core/components/mui/TextField'

type AddGeneralsData = {
  ID?: string
  companyname?: string
  Country?: string
  City?: string
  Address?: string
  state?: string
  email?: string
  phone?: string

  IdContact?: string
  contactname?: string
  AddressContact?: string
  CountryContact?: string
  CityContact?: string
  stateContact?: string
  phoneContact?: string
  emailContact?: string

  ContactPayID?: string
  ContactPayname?: string
  ContactPayAddress?: string
  ContactPayCountry?: string
  ContactPayCity?: string
  ContactPaystate?: string
  ContactPayphone?: string
  ContactPayemail?: string

  contactadimID?: string
  contactadimname?: string
  contactadimAddress?: string
  contactadimCountry?: string
  contactadimCity?: string
  contactadimstate?: string
  contactadimphone?: string
  contactadimemail?: string
}

type AddGeneralsDataProps = {
  data?: AddGeneralsData
}

const initialgenearlData: AddGeneralsDataProps['data'] = {
  companyname: '',
  ID: '',
  Address: '',
  Country: '',
  City: '',
  state: '',
  phone: '',
  email: '',

  IdContact: '',
  contactname: '',
  AddressContact: '',
  CountryContact: '',
  CityContact: '',
  stateContact: '',
  phoneContact: '',
  emailContact: '',

  ContactPayID: '',
  ContactPayemail: '',
  ContactPayphone: '',
  ContactPaystate: '',
  ContactPayCity: '',
  ContactPayname: '',
  ContactPayAddress: '',

  contactadimID: '',
  contactadimname: '',
  contactadimAddress: '',
  contactadimCountry: '',
  contactadimCity: '',
  contactadimstate: '',
  contactadimphone: '',
  contactadimemail: ''
}

const FormCompany = () => {
  const [generaldata, setGeneraldata] = useState<AddGeneralsDataProps['data']>(initialgenearlData)

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Informacion General' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre de la Empresa'
                        name='companyname'
                        variant='outlined'
                        placeholder='Busness Name'
                        value={generaldata?.companyname}
                        onChange={e => setGeneraldata({ ...generaldata, companyname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='PIN Code'
                        value={generaldata?.ID}
                        onChange={e => setGeneraldata({ ...generaldata, ID: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.Address}
                        onChange={e => setGeneraldata({ ...generaldata, Address: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.Country}
                        onChange={e => setGeneraldata({ ...generaldata, Country: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.City}
                        onChange={e => setGeneraldata({ ...generaldata, City: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.state}
                        onChange={e => setGeneraldata({ ...generaldata, state: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.phone}
                        onChange={e => setGeneraldata({ ...generaldata, phone: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.email}
                        onChange={e => setGeneraldata({ ...generaldata, email: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Principal' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre'
                        name='contactname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.contactname}
                        onChange={e => setGeneraldata({ ...generaldata, contactname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.IdContact}
                        onChange={e => setGeneraldata({ ...generaldata, IdContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.AddressContact}
                        onChange={e => setGeneraldata({ ...generaldata, AddressContact: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.CountryContact}
                        onChange={e => setGeneraldata({ ...generaldata, CountryContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.CityContact}
                        onChange={e => setGeneraldata({ ...generaldata, CityContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.stateContact}
                        onChange={e => setGeneraldata({ ...generaldata, stateContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.phoneContact}
                        onChange={e => setGeneraldata({ ...generaldata, phoneContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.emailContact}
                        onChange={e => setGeneraldata({ ...generaldata, emailContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Facturas y Pagos ' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre '
                        name='companyname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.ContactPayname}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.ContactPayID}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayID: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.ContactPayAddress}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayAddress: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.ContactPayCountry}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayCountry: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.ContactPayCity}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayCity: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.ContactPaystate}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPaystate: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.ContactPayphone}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayphone: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.ContactPayemail}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayemail: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Administrador del Sistema' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre de la Empresa'
                        name='companyname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.contactadimname}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.contactadimID}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimID: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.contactadimAddress}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimAddress: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.contactadimCountry}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimCountry: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.contactadimCity}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimCity: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.contactadimstate}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimstate: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.contactadimphone}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimphone: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.contactadimemail}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimemail: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={14}>
          <Button
            size='large'
            variant='contained'
            className={classNames('min-is-[1160px]')}
            onClick={() => {
              console.log(generaldata)
            }}
          >
            Confirmar
          </Button>
        </Grid>
      </Grid>
    </div>
  )
}

export default FormCompany
