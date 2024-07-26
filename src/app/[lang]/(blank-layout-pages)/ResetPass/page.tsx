'use client'

import { Card, CardContent, Typography, TextField, Button, Box } from '@mui/material'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'

const LoginPage = () => {
  const params = useSearchParams()

  const orden = params.get('orden')

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        backgroundImage: 'url(/images/ResetPassword.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      <Card style={{ width: '400px', padding: '20px', boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)' }}>
        <CardContent>
          <h1>{orden}</h1>
          <Box display='flex' justifyContent='center' mb={2}>
            <Image src='/images/logo/1.png' width={150} height={50} alt='Logo' />{' '}
            {/* Reemplaza con la ruta de tu logo */}
          </Box>
          <Typography variant='h5' component='h2' align='center' gutterBottom>
            Restablecer Contraseña 🔒
          </Typography>
          <Typography variant='body2' color='textSecondary' align='center' gutterBottom>
            Su nueva contraseña debe ser diferente de las contraseñas utilizadas anteriormente
          </Typography>
          <TextField label='Nueva Contraseña' type='password' fullWidth margin='normal' variant='outlined' />
          <TextField label='Confirmar Contraseña' type='password' fullWidth margin='normal' variant='outlined' />
          <Button variant='contained' color='primary' fullWidth>
            Establecer Nueva Contraseña
          </Button>
          <Box display='flex' justifyContent='center' mt={2}>
            <Button color='secondary'>Atrás para iniciar sesión</Button>
          </Box>
        </CardContent>
      </Card>
    </div>
  )
}

export default LoginPage
