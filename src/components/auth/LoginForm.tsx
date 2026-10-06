/* eslint-disable */
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { Alert } from '@mui/material'
import CircularProgress from '@mui/material/CircularProgress'
import LoadingButton from '@mui/lab/LoadingButton'
import classnames from 'classnames'
import MenuItem from '@mui/material/MenuItem'

import CustomTextField from '@core/components/mui/TextField'
import { useSettings } from '@/@core/hooks/useSettings'
import { useImageVariant } from '@core/hooks/useImageVariant'
import { AuthLogin, AuthInfo } from '@/libs/LoginApi/LoginRequestApi'
import type { SystemMode } from '@core/types'
import { UseLogin } from '@/store/loginStore'

export type LoginType = 'c' | 'p' | 'v'

type LoginOption = { value: LoginType; label: string }

type LoginFormProps = {
  mode: SystemMode
  initialType: LoginType
  options: LoginOption[]
}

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

const LoginForm = ({ mode, initialType, options }: LoginFormProps) => {
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [pass, setPass] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [token, setToken] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [alert2, setAlert] = useState<{ message: any; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const { ValidateStatus, CheckVendorRole, setMessage } = UseLogin()
  const { error, loading: LoginLoading, isVendor } = UseLogin()

  const [rememberMe, setRememberMe] = useState(false)
  const [Type, setType] = useState<LoginType>(initialType)
  const router = useRouter()

  const darkIllustration = '/images/illustrations/auth/v2-login-dark.png'
  const lightIllustration = '/images/illustrations/auth/v2-login-light.png'
  const borderedDarkIllustration = '/images/illustrations/auth/v2-login-dark-border.png'
  const borderedLightIllustration = '/images/illustrations/auth/LoginPage.png'

  const { updateSettings } = useSettings()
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
    user: email.trim(),
    password: pass.trim(),
    tipo: Type
  }

  const handlerClick = async () => {
    if (params.tipo === 'v') {
      setLoading(true)
      const status = await ValidateStatus(params.user)
      if (status !== 'Activo') {
        setLoading(false)
        return
      }
      await LoginUserAgaintServer()
    } else {
      setLoading(true)
      await LoginUserAgaintServer()
    }

    async function LoginUserAgaintServer() {
      try {
        const AuthRequest = await AuthLogin(params)

        if (AuthRequest.statuscode == 200) {
          setToken(AuthRequest.responseMessage)

          const valueRequest = await AuthInfo(AuthRequest.responseMessage)
          updateSettings({ primaryColor: valueRequest.colorsWeb })

          localStorage.setItem('Values', JSON.stringify(valueRequest))
          localStorage.setItem('Userinfo', JSON.stringify(valueRequest))
          localStorage.setItem('Token', JSON.stringify(AuthRequest.responseMessage))
          localStorage.setItem('LoginType', Type)

          const { modulos } = JSON.parse(localStorage.getItem('Values')!)

          const primerLink = modulos?.[0]?.link;

          if (Type === 'p') {
            router.push(primerLink)
          } else if (Type === 'c') {
            router.push('/CreditLine/Cliente/Reportes')
          } else {
            const hasCRM = Array.isArray(modulos) && modulos.some((mod: any) => mod.moduloid === 28)
            const hasAppModule = Array.isArray(modulos) && modulos.some((mod: any) => mod.moduloid === 34)

            if (hasCRM) {
              router.push('/CRM')
            } else if (hasAppModule) {
              router.push('/AppModule')
            }
          }
        } else {
          setAlert({ message: AuthRequest.responseMessage, severity: 'error' })
          setLoading(false)
        }
      } catch (e) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    if (token === 'Credeciales no valida') {
      setAlert({ message: token, severity: 'error' })
    } else if (token && token !== 'Credeciales no valida') {
      setAlert({ message: 'Login success', severity: 'success' })
    }
  }, [token])

  useEffect(() => {
    if (alert2) {
      const timer = setTimeout(() => setAlert(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [alert2])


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
    if (loading) return

    const trimmedEmail = email.trim()
    const trimmedPass = pass.trim()

    if (!trimmedEmail || !trimmedPass) {
      setAlert({ message: 'Debe completar el usuario y la contrasena.', severity: 'warning' })
      return
    }

    if (rememberMe) {
      localStorage.setItem('email', trimmedEmail)
      localStorage.setItem('password', trimmedPass)
    } else {
      localStorage.removeItem('email')
      localStorage.removeItem('password')
    }

    await handlerClick()
  }

  useEffect(() => {
    if (isVendor) {
      setType('v')
    }
  }, [isVendor])

  useEffect(() => {
    if (error) {
      setTimeout(() => {
        setMessage('')
      }, 6000)
    }
  }, [error])

  useEffect(() => {
    setType(initialType)
  }, [initialType])

  return (
    <>
      {error && (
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
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={'error'}>
            {error}
          </Alert>
        </div>
      )}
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
              <Typography>Please sign-in to your account and start the adventure </Typography>
            </div>

            <form noValidate autoComplete='off' className='flex flex-col gap-5' onSubmit={handleSubmit}>
              <CustomTextField
                autoFocus
                fullWidth
                select
                label='Type of User'
                value={Type}
                defaultValue={initialType}
                onChange={e => setType(e.target.value as LoginType)}
              >
                {options.map(opt => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                autoFocus
                fullWidth
                required
                label='Email or Username'
                placeholder='Enter your email or username'
                value={email}
                onBlur={e => {
                  CheckVendorRole(e.target.value)
                }}
                onChange={e => setEmail(e.target.value)}
              />
              <CustomTextField
                fullWidth
                required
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
                />
                <a href='/SendEmailPass'>
                  <Typography
                    className='text-end'
                    color='seagreen'
                    onClick={() => {
                      router.push('/SendEmailPass')
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    Forgot password?
                  </Typography>
                </a>
              </div>
              <LoadingButton
                loading={loading}
                disabled={loading}
                loadingPosition={loading ? 'start' : undefined}
                startIcon={loading ? <CircularProgress size={20} color='inherit' /> : null}
                fullWidth
                type='submit'
                variant='contained'
              >
                {loading ? 'Cargando...' : 'Login'}
              </LoadingButton>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default LoginForm
