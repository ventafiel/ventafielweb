'use client'

import { Card, CardContent, Typography, TextField, Button, Box } from '@mui/material'


// import { ChangePassword } from '@/libs/LoginApi/LoginRequestApi'

import Alert from '@mui/material/Alert'
import { useEffect, useState } from 'react'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetUserBycode, InsertReferido } from '@/libs/ReferimientosAPi/ReferimientosRequest'
import { useSearchParam } from 'react-use'
import { InsertarCliente } from '@/libs/ShoppingApi/ClientesRequest'

type Referidor = {
  colorWeb: string
  image: string
  nombreEmpresa: string
  nombreReferidor: string
  empresaid: number
  userid: number
}

type Usuario = {
  usuario: string
  correo: string
  telefono: string
}

const LoginPage = () => {
  // const params = useSearchParams()
  // // const [confirmPassword, setConfirmPassword] = useState('')

  const [open, setOpen] = useState(true)

  const [datos, setDatos] = useState({} as Usuario)

  const codeParath = useSearchParam('code')

  const dataRequest: any = UseFidelizacionHook(GetUserBycode, codeParath)

  const [userRefer, SetUserRefere] = useState({} as Referidor)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    SetUserRefere(dataRequest.data as Referidor)
  })

  const randomString = (length = 6) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()'
    let password = ''

    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    return password
  }

  const handleOnclick = async () => {

    const password = randomString()

    const params = {
      nombre: datos.usuario,
      telefono: datos.telefono,
      correo: datos.correo,
      empresaid: userRefer.empresaid,
      usuarioid: userRefer.userid,
      completado: 0,
      codigo: codeParath,
      contraseña: password,
      cedula: "",
      empresaId: userRefer.empresaid,
      direccion: "",
      password: password,
      apellido: "",
      Empresa: userRefer.nombreEmpresa
    }

    await InsertReferido(params)
      .then(({ isSuccessStatusCode }) => {
        if (isSuccessStatusCode) {
          setAlert({ message: 'Referido creado', severity: 'success' })

          InsertarCliente(params)
          setOpen(false)
        }
        else {
          setAlert({ message: 'Existe un referido con este correo', severity: 'warning' })
        }
      })
      .catch(error => {
        setAlert({ message: error, severity: 'error' })
      })



  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  const Formulary = () => {
    return <form className='flex flex-col gap-5' onSubmit={handleOnclick}>

      <TextField
        label='Nombre Usuario'
        value={datos.usuario}
        type='text'
        onChange={x => {
          setDatos({ ...datos, usuario: x.target.value })
        }}
        fullWidth
        required={true}
      />

      <TextField
        label='Correo electronico'
        value={datos.correo}
        type='email'
        onChange={x => {

          setDatos({ ...datos, correo: x.target.value })

        }}
        fullWidth
        required={true}
      />


      <TextField
        label='Telefono'
        value={datos.telefono}
        type='tel'
        onChange={x => {
          setDatos({ ...datos, telefono: x.target.value })
        }}
        required={true}
        fullWidth
      />
      <Button variant='contained' color='primary' fullWidth type='button' onClick={handleOnclick}>
        Unirme
      </Button>
    </form>
  }

  const Confirmacion = () => {
    return <Typography>
      ¡ Biemvenido a {userRefer.nombreEmpresa}, puedes Verificar tus
      credenciales en tu correo {datos.correo}!
    </Typography>
  }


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
         <img
          src={userRefer.image ?? '/images/logo/1.png'}
          style={{
            width: '300x',
            height: '60px',
          
           
          }}
          alt="Imagen"
        />

            </Box>
            <br />
            <Typography variant='h5' component='h2' align='center' gutterBottom>
              {userRefer.nombreReferidor} quiere
              <br />
              que te unas a {userRefer.nombreEmpresa}
            </Typography>
            <Typography variant='body2' color='textSecondary' align='center' gutterBottom>
              Se enviara un correo a este email con las credenciales del usuario
            </Typography>
            <br />

            {open ?

              Formulary()

              :
              Confirmacion()
            }



          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default LoginPage
