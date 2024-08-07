'use client'

import { Card, CardContent, CardHeader, Grid, Typography } from '@mui/material'

import CustomAvatar from '@core/components/mui/Avatar'

const ContactsComponent = ({
  Nombre,
  JobTitle,
  Contacto,
  Email,
  imageUrl
}: {
  Nombre: string
  JobTitle: string
  Contacto: string
  imageUrl: string
  Email: string
}) => {
  return (
    <div className=''>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' />
      <link
        href='https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,100..900;1,100..900&display=swap'
        rel='stylesheet'
      ></link>

      <Card className='w-[400px] h-[400px]'>
        <CardHeader
          style={{ marginLeft: 75 }}
          title={
            <div>
              <CustomAvatar variant='rounded' skin='light-static' size={200} color='primary'>
                <img src={imageUrl} width={250} height={250} alt='Image Person'></img>
              </CustomAvatar>
            </div>
          }
        ></CardHeader>
        <CardContent className='flex flex-col pbs-0'>
          <Typography variant='h5' className='font-medium' sx={{ fontFamily: 'Public Sans', color: '#2F2B3D' }}>
            {Nombre}
          </Typography>
          <p style={{ marginBottom: 20, marginTop: 10, fontFamily: 'Public Sans', fontSize: 13 }}>{JobTitle}</p>
          <Grid container spacing={0.2}>
            <Grid item xs={2}>
              <CustomAvatar variant='rounded' skin='light' size={40} color='success'>
                <i className='tabler-brand-whatsapp text-[28px]' />{' '}
              </CustomAvatar>
            </Grid>
            <Grid item xs={10}>
              <Grid item xs={10}>
                <a
                  href='#'
                  className='text-[15px]'
                  style={{ fontFamily: 'Public Sans', fontWeight: 500, color: '#2F2B3D' }}
                >
                  {Contacto}
                </a>
              </Grid>
              <Grid item xs={10}>
                <a
                  href='#'
                  className='text-[15px]'
                  style={{ marginBottom: 20, marginTop: 10, fontFamily: 'Public Sans', fontSize: 14 }}
                >
                  {Email}
                </a>
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </div>
  )
}

export default ContactsComponent
