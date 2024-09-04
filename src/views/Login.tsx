/* eslint-disable */
'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'
// MUI Imports
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { Alert, SvgIcon } from '@mui/material'
import LoadingButton from '@mui/lab/LoadingButton'

import classnames from 'classnames'

// Type Imports
import { AuthInfo } from '@/libs/LoginApi/LoginRequestApi'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { useSettings } from '@/@core/hooks/useSettings'
import { ChangePasswordUserPlataforma } from '@/libs/LoginApi/LoginRequestApi'
import { useImageVariant } from '@core/hooks/useImageVariant'
import { AuthLogin } from '@/libs/LoginApi/LoginRequestApi'
import MenuItem from '@mui/material/MenuItem'

import type { SystemMode } from '@core/types'
// import { Alert, SvgIcon } from '@mui/material'

// Styled Custom Components
const LoginIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  width: '100%',
  height: '70%',
  objectFit: 'cover',
  margin: theme.spacing(-5)
}))

const MaskImg = styled('img')({
  blockSize: 'auto',
  maxBlockSize: 355,
  inlineSize: '100%',
  position: 'absolute',
  insetBlockEnd: 0,
  zIndex: -1
})

export const isLogged = false // Reemplaza con la lógica de autenticación adecuada

const LoginV2 = ({ mode }: { mode: SystemMode }) => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [pass, setPass] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [alert2, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )
  const [rememberMe, setRememberMe] = useState(false)

  const [Type, setType] = useState<string>('')

  // Vars
  const darkImg = '/images/pages/auth-mask-dark.png'
  const lightImg = '/images/pages/auth-mask-light.png'
  const darkIllustration = '/images/illustrations/auth/v2-login-dark.png'
  const lightIllustration = '/images/illustrations/auth/v2-login-light.png'
  const borderedDarkIllustration = '/images/illustrations/auth/v2-login-dark-border.png'
  const borderedLightIllustration = '/images/illustrations/auth/LoginPage.png'

  // Hooks
  const { settings, updateSettings } = useSettings()
  const theme = useTheme()
  const hidden = useMediaQuery(theme.breakpoints.down('md'))

  const characterIllustration = useImageVariant(
    mode,
    lightIllustration,
    darkIllustration,
    borderedLightIllustration,
    borderedDarkIllustration
  )

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const params = {
    user: email,
    password: pass,
    tipo: Type
  }

  const handlerClick = async () => {
    setLoading(true)

    const tokens = await AuthLogin(params)
    setToken(tokens)

    if (tokens !== 'Credeciales no valida') {
      const valueRequest = await AuthInfo(tokens)
      updateSettings({ primaryColor: valueRequest.colorsWeb })

      localStorage.setItem('Values', JSON.stringify(valueRequest))
      localStorage.setItem('Token', JSON.stringify(tokens))

      const { modulos } = JSON.parse(localStorage.getItem('Values')!)

      router.push('/MyCompany')
    } else {
      setAlert({ message: 'Credenciales Incorrectas.', severity: 'error' })
    }

    setLoading(false)
  }

  useEffect(() => {
    if (token === 'Credeciales no valida') {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)
    } else if (token && token !== 'Credeciales no valida') {
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)
    }
  }, [token])

  useEffect(() => {
    if (alert2) {
      const timer = setTimeout(() => setAlert(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [alert2])

  const router = useRouter()

  useEffect(() => {
    const savedEmail = localStorage.getItem('email')
    const savedPassword = localStorage.getItem('password')

    if (savedEmail && savedPassword) {
      setEmail(savedEmail)
      setPass(savedPassword)
      setRememberMe(true)
    }
  }, [])

  const handleRememberMeChange = (e: any) => {
    setRememberMe(e.target.checked)
  }

  const handleSubmit = async (e: any) => {
    e.preventDefault()

    if (rememberMe) {
      // Guardar credenciales en localStorage si "Remember Me" está seleccionado
      localStorage.setItem('email', email)
      localStorage.setItem('password', pass)
    } else {
      // Limpiar credenciales del localStorage si no está seleccionado
      localStorage.removeItem('email')
      localStorage.removeItem('password')
    }

    // Ejecutar la autenticación
    await handlerClick()
  }

  return (
    <>
      {alert2 && (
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
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert2.severity}>
            {alert2.message}
          </Alert>
        </div>
      )}
      <div className='flex bs-full justify-center'>
        <div className={classnames('flex bs-full items-center justify-center flex-1 min-bs-[100dvh] relative m-0 ')}>
          <div className='flex items-center justify-center flex-1  p-0 m-0 md:is-[100px]'>
            <div
              style={{
                width: '100vw',
                minWidth: '100vw',
                height: '100vh',
                maxHeight: '100vh',
                margin: 'auto'
              }}
            >
              <img
                style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center' }}
                src='/images/illustrations/auth/LoginPage.png'
                alt='Login Page Illustration'
              />
            </div>
          </div>
        </div>

        <div className='flex justify-center items-center bs-full bg-backgroundPaper !min-is-full p-6 md:!min-is-[unset] md:p-12 md:is-[700px]'>
          <div className='flex flex-col gap-6 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset] mbs-11 sm:mbs-14 md:mbs-0'>
            <div className='flex flex-col gap-1'>
              <Typography variant='h4'>{`Welcome to Ventafiel 👋🏻`}</Typography>
              <Typography>Please sign-in to your account and start the adventure</Typography>
            </div>

            <form noValidate autoComplete='off' className='flex flex-col gap-5' onSubmit={handleSubmit}>
              <CustomTextField
                autoFocus
                fullWidth
                select
                label='Type of User'
                value={Type}
                onChange={e => setType(e.target.value)}
              >
                <MenuItem key={'p'} value={'p'}>
                  Proveedor
                </MenuItem>

                <MenuItem key={'c'} value={'c'}>
                  Cliente
                </MenuItem>

                <MenuItem key={'v'} value={'v'}>
                  Vendedor
                </MenuItem>
              </CustomTextField>
              <CustomTextField
                autoFocus
                fullWidth
                label='Email or Username'
                placeholder='Enter your email or username'
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <CustomTextField
                fullWidth
                label='Password'
                placeholder='············'
                id='outlined-adornment-password'
                type={isPasswordShown ? 'text' : 'password'}
                value={pass}
                onChange={e => setPass(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton edge='end' onClick={handleClickShowPassword} onMouseDown={e => e.preventDefault()}>
                        <i className={isPasswordShown ? 'tabler-eye-off' : 'tabler-eye'} />
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    handleSubmit(e)
                  }
                }}
              />
              <div className='flex justify-between items-center gap-x-3 gap-y-1 flex-wrap'>
                <FormControlLabel
                  control={<Checkbox color='success' checked={rememberMe} onChange={handleRememberMeChange} />}
                  label='Remember me'
                />{' '}
                <a href=''>
                  <Typography
                    className='text-end'
                    color='seagreen'
                    onClick={() => {
                      const params = {
                        correo: email
                      }
                      ChangePasswordUserPlataforma(params).then(resp => {
                        setAlert({ message: resp, severity: 'warning' })
                      })
                    }}
                  >
                    Forgot password?
                  </Typography>
                </a>
              </div>
              <LoadingButton loading={loading} fullWidth type='submit' variant='contained'>
                Login
              </LoadingButton>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default LoginV2
