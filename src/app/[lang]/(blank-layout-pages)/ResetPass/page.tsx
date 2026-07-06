'use client'

import { Card, CardContent, Typography, TextField, Button, Box } from '@mui/material'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { ChangePassword, ChangePasswordapp } from '@/libs/LoginApi/LoginRequestApi'
import Alert from '@mui/material/Alert'
import { useState, useEffect } from 'react'

const LoginPage = () => {
  const params = useSearchParams()
  const [confirmPassword, setConfirmPassword] = useState('')
  const [clave, setclave] = useState('')
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [btnVisible, setBtnVisible] = useState(true)
  const Token = params.get('Token')
  const tipo = params.get('tipo')

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const validatePasswords = () => {
    if (clave !== confirmPassword) {
      setErrors(prevErrors => ({
        ...prevErrors,
        confirmPassword: 'Las contraseñas no coinciden.'
      }))

      return false
    } else {
      setErrors(prevErrors => ({
        ...prevErrors,
        confirmPassword: ''
      }))

      return true
    }
  }

  const handleOnclick = () => {
    if (!validatePasswords()) return

    const changePasswordRequest = tipo === 'app'
      ? ChangePasswordapp(Token, clave)
      : ChangePassword(Token, clave,)

    changePasswordRequest
      .then(rep => {
        if (rep == '0') {
          setAlert({ message: 'Tiempo de restauración de contraseña se ha agotado', severity: 'warning' })
        } else {
          const messageStr = typeof rep === 'string' ? rep : 'Contraseña cambiada con éxito'
          
          setAlert({ message: messageStr, severity: 'success' })
          setBtnVisible(false)
        }
      })
      .catch(error => {
        console.error('Error al cambiar la contraseña:', error)
        setAlert({ message: 'No se ha podido cambiar la contraseña. Intente más tarde.', severity: 'warning' })
      })
  }

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null)
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [alert])

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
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
            <Box display='flex' justifyContent='center' mb={2}>
              <Image src='/images/Logo/1.png' width={150} height={50} alt='Logo' />
              {/* Reemplaza con la ruta de tu logo */}
            </Box>
            <Typography variant='h5' component='h2' align='center' gutterBottom>
              Restablecer Contraseña 🔒
            </Typography>
            <Typography variant='body2' color='textSecondary' align='center' gutterBottom>
              Su nueva contraseña debe ser diferente de las contraseñas utilizadas anteriormente
            </Typography>
            <TextField
              label='Contraseña'
              value={clave}
              type='password'
              onChange={x => {
                setclave(x.target.value)
              }}
              fullWidth
            />
            <br />
            <br />

            <TextField
              label='Confirmar Contraseña'
              type='password'
              value={confirmPassword}
              onChange={x => setConfirmPassword(x.target.value)}
              fullWidth
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword}
            />
            <br />
            <br />
            {
              btnVisible ? (<Button variant='contained' color='primary' fullWidth onClick={handleOnclick}>
                Establecer Nueva Contraseña
              </Button>) : (<Box display='flex' justifyContent='center' mt={2}>
                <Button color='secondary' className='bg-blue-700 text-slate-50' onClick={() => {
                  window.location.href = '/login'
                }}>Iniciar sesión</Button>
              </Box>)
            }

          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default LoginPage
