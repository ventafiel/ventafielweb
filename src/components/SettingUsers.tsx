'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import { useEffect, useState } from 'react'
import IconButton from '@mui/material/IconButton'
import EditIcon from '@mui/icons-material/Edit'
import { useDropzone } from 'react-dropzone'

import { ChangeUserInfo } from '@/libs/LoginApi/LoginRequestApi'
import Alert from '@mui/material/Alert'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import Avatar from '@mui/material/Avatar'
import { getInitials } from '@/utils/getInitials'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data: any
}

const SettingUsers = ({ open, setOpen, data }: RoleDialogProps) => {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [email, setEmail] = useState(data?.location)
  const [nombre, setNombre] = useState(data?.fullName)
  const [error, setError] = useState('')
  const [image, setImage] = useState(data?.profileImg || '')

  //const [foto, setFoto] = useState('')

  const handleSave = () => {
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden')

      return false
    } else {
      return true
    }
  }

  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const params = {
    userid: Number(Values.usuarioid),
    name: nombre,
    email: email,
    oldpassword: currentPassword,
    newpassword: newPassword,
    image: image
  }

  const handlerOnclick = () => {
    if (handleSave()) {
      ChangeUserInfo(params)
        .then(resp => {
          const updatedValues = {
            ...Values,
            empresaName: nombre,
            nombre: Values.nombre || nombre,
            correo: email,
            photoUsuario: image || ''
          }

          localStorage.setItem('Values', JSON.stringify(updatedValues))
          localStorage.setItem('Userinfo', JSON.stringify(updatedValues))
          setAlert({ message: resp, severity: 'success' })
          setOpen(false)
        })
        .catch(error => {
          setAlert({ message: error, severity: 'error' })

          // setAlert({ message: error, severity: 'error' })
        })
    }
  }

  const UploadFile = async (files: File[]) => {
    if (files.length > 0 && files.length === 1) {
      const file = files[0]

      console.log('Selected file:', file)

      const formulario = new FormData()

      formulario.append('file', file)

      try {
        const resp = await fetch(imageUploadRoutes.Empresa, {
          body: formulario,
          method: 'POST'
        })

        if (!resp.ok) {
          throw new Error(`HTTP error! Status: ${resp.status}`)
        }

        const res = await resp.json()
        const { url } = res

        if (url) {

          //setFoto(url)
          setImage(url)
         

          // setAlert({ message: 'Imagen Publicada Correctamete', severity: 'success' })
        } else {
          console.error('URL not found in the response')

          return null
        }
      } catch (error) {
        console.error('Error uploading file:', error)

        return null
      }
    } else {
      console.log('No file selected or multiple files selected')

      return null
    }
  }

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      UploadFile(acceptedFiles)
    }
  })

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  useEffect(() => {
    console.log(image, 'foto')
  }, [image])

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
      <Dialog
        aria-labelledby='customized-dialog-title'
        open={open}
        onClose={() => setOpen(false)}
        maxWidth={false}
        sx={{
          '& .MuiDialog-paper': {
            margin: 0,
            width: 'auto',
            maxWidth: 'none',
            padding: 0,
            overflow: 'visible'
          }
        }}
      >
        <Card sx={{ p: 0, width: 'auto' }}>
          <CardMedia
            component='img'
            image={data?.coverImg}
            sx={{
              height: 150,
              width: '100%', // Asegura que el CardMedia ocupe el ancho completo del Card
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              objectFit: 'cover',
              margin: 0, // Elimina cualquier margen
              padding: 0 // Elimina cualquier padding
            }}
          />

          <CardContent
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginTop: -8,
              paddingX: 4
            }}
          >
            <div
              {...getRootProps()}
              className='relative flex rounded-bs-md mbs-[-40px] border-[5px] mis-[-5px] border-be-0 border-backgroundPaper bg-backgroundPaper'
              style={{
                width: '120px',
                height: '120px',
                position: 'relative',
                cursor: 'pointer',
                borderRadius: '8px'
              }}
            >
              <input {...getInputProps()} />
              <Avatar
                src={image || undefined}
                alt={nombre || 'Usuario'}
                variant='rounded'
                sx={{ width: '100%', height: '100%', borderRadius: '8px', fontSize: 36 }}
              >
                {!image ? getInitials(nombre) : null}
              </Avatar>
              <IconButton
                className='absolute'
                sx={{
                  position: 'absolute',
                  top: 5,
                  right: 5,
                  color: 'white',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  borderRadius: '50%',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.7)'
                  }
                }}
              >
                <EditIcon />
              </IconButton>
            </div>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                <TextField
                  fullWidth
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.Nombre}
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                <TextField
                  fullWidth
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                <TextField
                  fullWidth
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.oldpass}
                  type='password'
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                <TextField
                  fullWidth
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.newpass}
                  type='password'
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                <TextField
                  fullWidth
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.confpass}
                  type='password'
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  error={!!error}
                  helperText={error}
                />
              </Grid>
            </Grid>
            <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem' }}>
              <Grid item>
                <Button size='large' variant='contained' color='inherit' onClick={() => setOpen(false)}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Cancelar}
                </Button>
              </Grid>
              <Grid item>
                <Button size='large' variant='contained' color='primary' onClick={handlerOnclick}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Guardar}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Dialog>
    </>
  )
}

export default SettingUsers
