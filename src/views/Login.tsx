/* eslint-disable */
'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

import Backdrop from '@mui/material/Backdrop'
import CircularProgress from '@mui/material/CircularProgress'

// MUI Imports
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { Alert, SvgIcon, Dialog, DialogActions, DialogContent, DialogTitle, Button } from '@mui/material'
import LoadingButton from '@mui/lab/LoadingButton'

import classnames from 'classnames'

// Type Imports
import { AuthInfo, GetMultipleUsers } from '@/libs/LoginApi/LoginRequestApi'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { useSettings } from '@/@core/hooks/useSettings'
import { useImageVariant } from '@core/hooks/useImageVariant'
import { AuthLogin } from '@/libs/LoginApi/LoginRequestApi'
import MenuItem from '@mui/material/MenuItem'

import type { SystemMode } from '@core/types'
import { UseLogin } from '@/store/loginStore'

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
  const [token, setToken] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [alert2, setAlert] = useState<{ message: any; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )
  const { ValidateStatus, CheckVendorRole, setMessage } = UseLogin();
  const { error, loading: LoginLoading, isVendor } = UseLogin();


  const [rememberMe, setRememberMe] = useState(false)

  const [Type, setType] = useState<string>('p')

  const [visibleMultipleUser, setVisibleMultipleUser] = useState(false)
  const [multipleUsers, setMultipleUsers] = useState<string[]>([])
  const [selectedMultipleUserType, setSelectedMultipleUserType] = useState<string>('')

  // Vars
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

  const buildLoginParams = (tipo?: string) => ({
    user: email.trim(),
    password: pass.trim(),
    tipo: tipo ?? Type
  })

  const handlerClick = async (tipo?: string) => {
    const params = buildLoginParams(tipo)
    const loginType = params.tipo

    if (loginType === 'v') {
      setLoading(true)
      const status = await ValidateStatus(params.user)
      if (status !== 'Activo') {
        setLoading(false)
        return
      }
      await LoginUserAgaintServer()
    } else {
      await LoginUserAgaintServer()
    }

    async function LoginUserAgaintServer() {
      try {
        setLoading(true)

        const AuthRequest = await AuthLogin(params)

        if (AuthRequest.statuscode == 200) {
          setToken(AuthRequest.responseMessage)

          const valueRequest = await AuthInfo(AuthRequest.responseMessage)
          updateSettings({ primaryColor: valueRequest.colorsWeb })

          const isVendorType = loginType === 'v'
          let valuesData = {}
          if (isVendorType) {
            updateSettings({ primaryColor: '#2092EC' })
            valuesData = {
              ...valueRequest,
              imageURL: 'https://nyc3.digitaloceanspaces.com/imagenesventalfiel/e06a6357-0559-45b7-86b3-80e7b6471869.png'
            }
          }

          localStorage.setItem('Values', JSON.stringify(isVendorType ? valuesData : valueRequest))
          localStorage.setItem('Userinfo', JSON.stringify(valueRequest))
          localStorage.setItem('Token', JSON.stringify(AuthRequest.responseMessage))
          localStorage.setItem('LoginType', loginType)

          const { modulos } = JSON.parse(localStorage.getItem('Values')!)

          const primerLink = modulos?.[0]?.link

          if (loginType == 'p') {
            router.push(primerLink)
          } else if (loginType == 'c') {
            router.push('/Consumos/Consumos')
          } else if (loginType == 'th') {
            localStorage.setItem('tarjetaid', params.user)
            router.push('/TarjetaHabiente')
          } else {
            modulos.some((mod: any) => mod.moduloid === 28) && router.push('/CRM')
            modulos.some((mod: any) => mod.moduloid === 34) && router.push('/AppModule')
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
    if (loading) return

    const trimmedEmail = email.trim()
    const trimmedPass = pass.trim()

    if (!trimmedEmail || !trimmedPass) {
      setAlert({ message: 'Debe completar el usuario y la contrasena.', severity: 'warning' })
      return
    }

    if (rememberMe) {
      // Guardar credenciales en localStorage si "Remember Me" está seleccionado
      localStorage.setItem('email', trimmedEmail)
      localStorage.setItem('password', trimmedPass)
    } else {
      // Limpiar credenciales del localStorage si no está seleccionado
      localStorage.removeItem('email')
      localStorage.removeItem('password')
    }

    const multipleUser = await GetMultipleUsers(trimmedEmail, trimmedPass)

    if (!Array.isArray(multipleUser)) {
      if (multipleUser) {
        setAlert({ message: multipleUser, severity: 'warning' })
      }

      return
    }

    if (multipleUser.length > 1) {
      setMultipleUsers(Array.from(new Set(multipleUser)))
      setSelectedMultipleUserType('')
      setVisibleMultipleUser(true)
      return // Detener la ejecución si hay múltiples usuarios
    }

    if (multipleUser.length === 1) {
      await handlerClick(multipleUser[0])
      return
    }

    // Ejecutar la autenticación
    await handlerClick()
  }

  useEffect(() => {
    if (isVendor) {
      setType('v')
    }
  }, [isVendor]);


  const handleSelectMultipleUserType = async (tipo: string) => {
    setSelectedMultipleUserType(tipo)
    setType(tipo)
    setVisibleMultipleUser(false)
    await handlerClick(tipo)
  }

  const getUserTypeLabel = (tipo: string) => {
    switch (tipo) {
      case 'v':
        return 'Vendedor'
      case 'p':
        return 'Proveedor'
      case 'c':
        return 'Cliente'
      default:
        return tipo
    }
  }

  useEffect(() => {
    if (error) {
      setTimeout(() => {
        setMessage('')
      }, 6000)
    }
  }, [error]);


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
        </div>)}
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

              {/* <CustomTextField
                autoFocus
                fullWidth
                select
                label='Type of User'
                value={Type}
                defaultValue={'p'}
                onChange={e => setType(e.target.value)}
              >
                <MenuItem key={'p'} value={'p'}>
                  Proveedor
                </MenuItem>

                <MenuItem key={'c'} value={'c'}>
                  Cliente
                </MenuItem>

                <MenuItem key={'v'} value={'v'} >
                  Vendedor
                </MenuItem>
                <MenuItem key={'th'} value={'th'} >
                  Tarjeta Habiente
                </MenuItem>
              </CustomTextField> */}

              <CustomTextField
                autoFocus
                fullWidth
                required
                label='Email or Username'
                placeholder='Enter your email or username'
                value={email}
                onBlur={(e) => { CheckVendorRole(e.target.value) }}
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
                />{' '}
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

      <Dialog
        open={visibleMultipleUser}
        onClose={(_, reason) => {
          if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') {
            setVisibleMultipleUser(false)
          }
        }}
        maxWidth='xs'
        fullWidth
        disableEscapeKeyDown
        PaperProps={{ sx: { borderRadius: 2, minWidth: 320, minHeight: 260, width: '100%', maxWidth: 400 } }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, pb: 0 }}>
          Selecciona tu tipo de usuario
          <IconButton
            edge='end'
            aria-label='Cerrar'
            onClick={() => setVisibleMultipleUser(false)}
            size='small'
          >
            <SvgIcon fontSize='small'>
              <path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z' />
            </SvgIcon>
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1, pb: 3 }}>
          <div className='flex flex-col gap-3'>
            {multipleUsers.map(tipo => (
              <Button
                key={tipo}
                variant='outlined'
                fullWidth
                onClick={() => handleSelectMultipleUserType(tipo)}
              >
                {getUserTypeLabel(tipo)}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default LoginV2
