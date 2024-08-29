/* eslint-disable */
'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'
// import { useParams } from 'next/navigation'
// MUI Imports
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { Alert, Link, MenuItem, SvgIcon } from '@mui/material'
import LoadingButton from '@mui/lab/LoadingButton'

// import Divider from '@mui/material/Divider'

import classnames from 'classnames'

// import { UserData } from '../UserData'
// import { UserData } from '../ApiConfi'

// import { getLocalizedUrl } from '@/utils/i18n'
// import type { Locale } from '@configs/i18n'

// Third-party Imports

// Type Imports

import { AuthInfo } from '@/libs/LoginApi/LoginRequestApi'

// Component Imports
//import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'
import CustomTextField from '@core/components/mui/TextField'
import Image from 'next/image'
import { useSettings } from '@/@core/hooks/useSettings'
import { ChangePasswordUserPlataforma } from '@/libs/LoginApi/LoginRequestApi'

// Config Imports
// import themeConfig from '@configs/themeConfig'

// Hook Imports
import { useImageVariant } from '@core/hooks/useImageVariant'
import { AuthLogin } from '@/libs/LoginApi/LoginRequestApi'

import type { SystemMode } from '@core/types'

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

  // Vars
  const darkImg = '/images/pages/auth-mask-dark.png'
  const lightImg = '/images/pages/auth-mask-light.png'
  const darkIllustration = '/images/illustrations/auth/v2-login-dark.png'
  const lightIllustration = '/images/illustrations/auth/v2-login-light.png'
  const borderedDarkIllustration = '/images/illustrations/auth/v2-login-dark-border.png'
  // const borderedLightIllustration = '/images/illustrations/auth/v2-login-light-border.png'
  const borderedLightIllustration = '/images/illustrations/auth/LoginPage.png'

  // import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
  // import { AuthLogin } from '@/libs/LoginApi/LoginRequestApi'

  // import UseLoginRequest from '@/hooks/UseLoginRequest'

  // Hooks
  const { settings } = useSettings()
  const theme = useTheme()
  const hidden = useMediaQuery(theme.breakpoints.down('md'))
  // const authBackground = useImageVariant(mode, lightImg, darkImg)
  // const authBackground=
  const [pass, setPass] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [Type, setType] = useState<string>('')


  const characterIllustration = useImageVariant(
    mode,
    lightIllustration,
    darkIllustration,
    borderedLightIllustration,
    borderedDarkIllustration
  )

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  // const { lang: locale } = useParams()

  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const { updateSettings } = useSettings()
  const [alert2, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const handlerClick = async () => {
    setLoading(true)

    const tokens = await AuthLogin(params)

    setToken(tokens)

    if (tokens != 'Credeciales no valida') {
      const valueRequest = await AuthInfo(tokens)

      updateSettings({ primaryColor: valueRequest.colorsWeb })

      localStorage.setItem('Values', JSON.stringify(valueRequest))
      localStorage.setItem('Token', JSON.stringify(tokens))
      router.push(`home`)
      setLoading(false)
    } else {
      setLoading(false)
    }
  }

  const alert = () => {
    if (VisibleFalseAlert) {
      return <Alert severity='error'>Credenciales Incorrectas.</Alert>
    } else if (VisibleTrueAlert) {
      return <Alert severity='success'>Credenciales Correctas.</Alert>
    }
  }

  const params = {
    user: email,
    password: pass,
    tipo: Type
  }

  useEffect(() => {
    if (token == 'Credeciales no valida') {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)
    } else if (token != 'Credeciales no valida' && token != '') {
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)
    }
  }, [token])

  // const AuthLogin = async (email, pass) => {
  //   try {
  //     // Specify the Content-Type header as application/json
  //     const response = await fetch(`http://localhost:5135/api/Ncfmovil/auth/login`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json' // Specify JSON content type
  //       },
  //       body: JSON.stringify({
  //         user: email,
  //         password: pass
  //       })
  //     })

  //     // Parse the response as JSON
  //     return response.json()
  //   } catch (error) {
  //     console.error('Error during authentication:', error)

  //     // Optionally, throw the error or handle it appropriately
  //     throw error
  //   }
  // }
  setTimeout(() => {
    setAlert(null)
  }, 5000)
  const router = useRouter()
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

            <form noValidate autoComplete='off' className='flex flex-col gap-5'>
            <CustomTextField
                autoFocus
                fullWidth
                select
                label='Type of User'
                value={Type}
                onChange={e => setType(e.target.value)}
              >
                <MenuItem key={"p"} value={"p"}>
                Proveedor
                </MenuItem>

                <MenuItem key={"c"} value={"c"}>
                Cliente
                </MenuItem>

                <MenuItem key={"v"} value={"v"}>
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
                    handlerClick()
                  }
                }}
              />
              <div className='flex justify-between items-center gap-x-3 gap-y-1 flex-wrap'>
                <FormControlLabel control={<Checkbox color='success' />} label='Remember me' />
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
              <LoadingButton
                fullWidth
                variant='contained'
                loading={loading}
                loadingPosition='end'
                endIcon={<SvgIcon />}
                type='button'
                style={{ backgroundColor: '#436CFF' }}
                onClick={async () => {
                  await handlerClick()
                }}
              >
                Login
              </LoadingButton>
              <div className='flex justify-center items-center flex-wrap gap-2'></div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default LoginV2
