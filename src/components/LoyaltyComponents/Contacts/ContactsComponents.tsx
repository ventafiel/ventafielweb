'use client'

import classnames from 'classnames'
import { Card, CardContent, CardHeader } from '@mui/material'

import CustomAvatar from '@core/components/mui/Avatar'

const ContactsComponent = () => {
  return (
    <div className='flex flex-col gap-2'>
      <Card style={{ height: '450px', width: '450px' }}>
        <CardHeader
          style={{ marginLeft: 100 }}
          title={
            <div>
              <CustomAvatar variant='rounded' skin='light-static' size={200} color='primary'>
                <i className={classnames('text-[35px]', 'tabler-user')} />
              </CustomAvatar>
            </div>
          }
        ></CardHeader>
        <CardContent className='flex flex-col pbs-0'>
          <p>Usuarios Inactivos</p>
          <p>
            <strong>+4</strong> than last week
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ContactsComponent
