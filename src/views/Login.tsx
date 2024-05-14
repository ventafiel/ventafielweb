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
import { Alert, SvgIcon } from '@mui/material'
import LoadingButton from '@mui/lab/LoadingButton'

// import Divider from '@mui/material/Divider'

import classnames from 'classnames'

// import { UserData } from '../UserData'
// import { UserData } from '../ApiConfi'

// import { getLocalizedUrl } from '@/utils/i18n'
// import type { Locale } from '@configs/i18n'

// Third-party Imports

// Type Imports

import {AuthInfo} from '@/libs/LoginApi/LoginRequestApi'

// Component Imports
//import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'
import CustomTextField from '@core/components/mui/TextField'

// Config Imports
// import themeConfig from '@configs/themeConfig'

// Hook Imports
import { useImageVariant } from '@core/hooks/useImageVariant'
import { useSettings } from '@core/hooks/useSettings'
import { AuthLogin } from '@/libs/LoginApi/LoginRequestApi'



import type { SystemMode } from '@core/types'
import type {Values} from '@/types/apps/UserInfo'
import type { Token } from '@/types/apps/UserInfo'

// Styled Custom Components
const LoginIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  blockSize: 'auto',
  maxBlockSize: 680,
  maxInlineSize: '100%',
  margin: theme.spacing(12),
  [theme.breakpoints.down(1536)]: {
    maxBlockSize: 550
  },
  [theme.breakpoints.down('lg')]: {
    maxBlockSize: 450
  }
}))

const MaskImg = styled('img')({
  blockSize: 'auto',
  maxBlockSize: 355,
  inlineSize: '100%',
  position: 'absolute',
  insetBlockEnd: 0,
  zIndex: -1
})

export const UserData = []
export let valor:Values = {
  empresaId: 0,
  empresaName: "",
  clientcode: "",
  clienteId: 0,
  tipoUsuariO: "",
  rnc: ""
}
export let UserToken:Token = {
  token: ""
}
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
  const borderedLightIllustration = '/images/illustrations/auth/v2-login-light-border.png'

  // import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
  // import { AuthLogin } from '@/libs/LoginApi/LoginRequestApi'

  // import UseLoginRequest from '@/hooks/UseLoginRequest'

  // Hooks
  const { settings } = useSettings()
  const theme = useTheme()
  const hidden = useMediaQuery(theme.breakpoints.down('md'))
  const authBackground = useImageVariant(mode, lightImg, darkImg)
  const [pass, setPass] = useState<string>('')
  const [email, setEmail] = useState<string>('')

  const characterIllustration = useImageVariant(
    mode,
    lightIllustration,
    darkIllustration,
    borderedLightIllustration,
    borderedDarkIllustration
  )

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  // const { lang: locale } = useParams()

  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false);
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false);

  const handlerClick = async () => {

    setLoading(true);

    const tokens = await AuthLogin(params);

    setToken(tokens);

    if(tokens != "Credeciales no valida") 
    {

      const valueRequest = await AuthInfo(tokens)

      valor = valueRequest;
      UserToken = tokens
      router.push(`home`)
      setLoading(false);
    }
    else{
      setLoading(false);
    }

        
  }

  const alert = () => {
    if(VisibleFalseAlert){
      return (
    <Alert severity="error">This is an error Alert.</Alert>
      )
    }
    else if(VisibleTrueAlert) {
     return (<Alert severity="success">This is an error Alert.</Alert>)
    }
  }

  const params = {
    user: email,
    password: pass
  }

  useEffect(()=> {
    if(token == "Credeciales no valida")
    {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)
    }
    else if(token != "Credeciales no valida" && token!= '')
      {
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
  const router = useRouter()
  return (
    
    <div className='flex bs-full justify-center'>
      <div
        className={classnames(
          'flex bs-full items-center justify-center flex-1 min-bs-[100dvh] relative p-6 max-md:hidden',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <LoginIllustration src={characterIllustration} alt='character-illustration' />
        {!hidden && (
          <MaskImg
            alt='mask'
            src={authBackground}
            className={classnames({ 'scale-x-[-1]': theme.direction === 'rtl' })}
          />
        )}
      </div>
      <div className='flex justify-center items-center bs-full bg-backgroundPaper !min-is-full p-6 md:!min-is-[unset] md:p-12 md:is-[480px]'>
        <div className='absolute block-start-5 sm:block-start-[33px] inline-start-6 sm:inline-start-[38px]'>
          <Logo />
        </div>
        <div className='flex flex-col gap-6 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset] mbs-11 sm:mbs-14 md:mbs-0'>
          <div className='flex flex-col gap-1'>
            <Typography variant='h4'>{`Bienvenido a Fidelizacion 👋🏻`}</Typography>
            <Typography>Please sign-in to your account and start the adventure</Typography>
          </div>

          <form

            noValidate
            autoComplete='off'
            
            // onSubmit={e => {
            //   // UserData.push(AuthLogin(email, pass))
            //   const Data = AuthLogin(params)
            //   console.log(Data);

            // }}
            className='flex flex-col gap-5'
          >
            {alert()}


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
            />
            <div className='flex justify-between items-center gap-x-3 gap-y-1 flex-wrap'>
              <FormControlLabel control={<Checkbox />} label='Remember me' />
              <Typography className='text-end' color='primary'>
                Forgot password?
              </Typography>
            </div>
            <LoadingButton
              fullWidth
              variant='contained'
              loading={loading}
              loadingPosition='end'
              endIcon={<SvgIcon/>}
              type='button'
              onClick={ async () => {
              await handlerClick()
              }}
            >
              Login
            </LoadingButton>
            <div className='flex justify-center items-center flex-wrap gap-2'>
              {/* <Typography>New on our platform?</Typography>
              <Typography component={Link} href={getLocalizedUrl('/registro', locale as Locale)} color='primary'>
                Create an account
              </Typography> */}
            </div>
            {/* <Divider className='gap-2 text-textPrimary'>or</Divider> */}
            {/* <div className='flex justify-center items-center gap-1.5'>
              <IconButton className='text-facebook' size='small'>
                <i className='tabler-brand-facebook-filled' />
              </IconButton>
              <IconButton className='text-twitter' size='small'>
                <i className='tabler-brand-twitter-filled' />
              </IconButton>
              <IconButton className='text-textPrimary' size='small'>
                <i className='tabler-brand-github-filled' />
              </IconButton>
              <IconButton className='text-error' size='small'>
                <i className='tabler-brand-google-filled' />
              </IconButton>
            </div> */}
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginV2
