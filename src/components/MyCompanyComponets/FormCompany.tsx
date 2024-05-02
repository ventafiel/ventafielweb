'use client'
import { useState } from 'react'

import { CardContent, Card, Grid, Typography, CardHeader, Button } from '@mui/material'
import classNames from 'classnames'

import CustomTextField from '@/@core/components/mui/TextField'

type AddGeneralsData = {
  companyname?: string
  ID?: string
  Address?: string
  Country?: string
  City?: string
  state?: string
  phone?: string
  email?: string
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
  email: ''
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
            <CardHeader title='Facturas y Pagos ' className='pbe-0' />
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
            <CardHeader title='Administrador del Sistema' className='pbe-0' />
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
        <Grid item xs={14}>
          <Button size='large' variant='contained' className={classNames('min-is-[1160px]')}>
            Confirmar
          </Button>
        </Grid>
      </Grid>
    </div>
  )
}

export default FormCompany
