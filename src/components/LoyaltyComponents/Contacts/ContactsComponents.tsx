'use client'

import Image from 'next/image'
import classnames from 'classnames'
import { Card, CardContent, CardHeader, Typography } from '@mui/material'

import CustomAvatar from '@core/components/mui/Avatar'
import whatsapp from '@assets/img/whatsapp.jpg'

const ContactsComponent = ({
  Nombre,
  departamento,
  Contacto
}: {
  Nombre: string
  departamento: string
  Contacto: string
}) => {
  return (


    <div className='flex flex-col gap-2'>
          <link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" />
<link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet"></link>
    
      <Card style={{ height: '400px', width: '400px' }}>
        <CardHeader
          style={{ marginLeft: 75 }}
          title={
            <div>
              <CustomAvatar variant='rounded' skin='light-static' size={200} color='primary'>
                <i className={classnames('text-[35px]', 'tabler-user')} />
              </CustomAvatar>
            </div>
          }
        ></CardHeader>
        <CardContent className='flex flex-col pbs-0'>
          <strong>
            <p style={{fontFamily: "Public Sans"}}>{Nombre}</p>
          </strong>
          <p style={{ marginBottom: 20, marginTop: 10, fontFamily: 'initial' }}>{departamento}</p>
          <Image width={30} height={30} src={whatsapp} alt='whatsapp' />{' '}
          <a href='#' style={{ marginTop: -30, marginLeft: 40 }}>
            {Contacto}
          </a>
        </CardContent>
      </Card>
    </div>
  )
}

export default ContactsComponent
