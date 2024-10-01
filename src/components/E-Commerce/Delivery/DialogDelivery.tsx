import { useEffect, useState } from 'react'
import {
  Button,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
  IconButton,
  Avatar
} from '@mui/material'
import classnames from 'classnames'
import { useDropzone } from 'react-dropzone'
import { makeStyles } from '@mui/styles'
import DialogCloseButton from '@/components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'
import { CreateNewDelivery,UpdateDelivery } from '@/libs/Ecommerce/DeleveryRequestApi'
// import type { DeliveryType } from '@/types/apps/Shopping/DeliveryType'

type Delivery = {
  id?: number
  name?: string
  phone?: string
  sexo?: string
  photo?: string
  empresaid?: number
  status?: string
  placa?: string
  createdDate?: string
  trackerId?: string
}
type Prop = {
  open: boolean
  onClose: () => void
  params: any
  Refrescardata: () => void
  dataupdate: Delivery
  
}

export default function DialogDelivery({ open, onClose, params, Refrescardata, dataupdate }: Prop) {

  const valueslocal = JSON.parse(localStorage.getItem('Values')!)

  const dataFiltro = [
    {
      nombre: 'Hombre',
      value: 'M',
      key: 0
    },
    {
      nombre: 'Mujer',
      value: 'F',
      key: 1
    }
  ]
  
  const [titulo,settitulo]=useState<String>('')

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  // Inicializa el estado con los datos de `dataupdate`
  const [Data, SetData] = useState<Delivery>({
    id: 0,
    name: '',
    phone: '',
    sexo: '',
    photo: '',
    empresaid: valueslocal.empresaId,
    status: '',
    placa: '',
    trackerId: ''
  })

  useEffect(() => {
    if (open && dataupdate ) {
      if( dataupdate.id !=0){
        
        settitulo(TraduccionPages(params).Compras.tituloDialogActualizar)
      }else{
        settitulo(TraduccionPages(params).Compras.tituloDialogCrear)


      }

      SetData({
        ...dataupdate,
        empresaid: valueslocal.empresaId 
      })
    }
  }, [open, dataupdate, valueslocal.empresaId])


  useEffect(() => {
    if (!open) {
      SetData({
        id: 0,
        name: '',
        phone: '',
        sexo: '',
        photo: '',
        empresaid: valueslocal.empresaId,
        status: '',
        placa: '',
        trackerId: ''
      });
      setImage(null); 
      setFiles([]);
    }
  }, [open, valueslocal.empresaId]);

  const useStyles = makeStyles({
    avatar: {
      width: 150,
      height: 150
    },
    image: {
      width: '100%',
      height: '100%',
      borderRadius: '50%'
    }
  })

  const classes = useStyles()

  const [image, setImage] = useState<string | null>(null)
  const [files, setFiles] = useState<File[]>([])

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))

      const file = acceptedFiles[0]
      const reader = new FileReader()

      reader.onload = () => {
        setImage(reader.result as string)
      }

      reader.readAsDataURL(file)
    }
  })

  const handleClose = () => {
    onClose()

    const initialData: Delivery = {
      id: 0,
      name: '',
      phone: '',
      sexo: '',
      photo: '',
      empresaid: valueslocal.empresaId,
      status: '',
      placa: '',
      trackerId: ''
    }

    SetData(initialData)
  }

  const UploadFile = async () => {
    if (files.length > 0 && files.length === 1) {
      const file = files[0]


      const formulario = new FormData()

      formulario.append('file', file)

      try {
        const resp = await fetch('/api/Empresa', {
          body: formulario,
          method: 'POST'
        })

        if (!resp.ok) {
          throw new Error(`HTTP error! Status: ${resp.status}`)
        }

        const res = await resp.json()
        const { url } = res

        if (url) {
          SetData({ ...Data, photo: url })
          setAlert({ message: 'Imagen Publicada Correctamete', severity: 'success' })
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

  const handleCreate = async () => {
    if( dataupdate.id !=0){
      UpdateDelivery(Data).then((resp) => {
        setAlert({ message: resp, severity: 'success' })
        handleClose()
        Refrescardata()

      }).catch((error)=>{

        setAlert({ message: error, severity: 'error' })
        handleClose()

      })

    }else{
      
      CreateNewDelivery(Data).then((resp) => {
        handleClose()
        setAlert({ message: resp, severity: 'success' })
        Refrescardata()

      }).catch((error)=>{
        handleClose()
        setAlert({ message: error, severity: 'error' })

      })
    }
  }
  
  setTimeout(() => {
    setAlert(null)
  }, 5000)
  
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
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth='md'
        fullWidth
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle align='center'>
          <Typography variant='h3' component='span'>
            {titulo}
          </Typography>
          <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={2}>
              <Grid
                item
                xs={12}
                md={2}
                sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 30 }}
              >
                <div {...getRootProps()} style={{ display: 'inline-block' }} className='step-23'>
                  <input {...getInputProps()} />
                  <IconButton component='span' sx={{ marginRight: 10 }}>
                  <Avatar variant='circular' className={classes.avatar}>
                      {image ? (
                        <img src={image} alt='Uploaded' className={classes.image} />
                      ) : Data.photo ? (
                        <img src={String(Data.photo)} alt='Uploaded' className={classes.image} />
                      ) : (
                        <i className={classnames('tabler-camera-plus', 'text-[50px]')} />
                      )}
                    </Avatar>
                  </IconButton>
                </div>
              </Grid>
              <Grid item xs={12} md={10} className='step-24'>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                    <TextField
                      label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Nombre}
                      value={Data.name}
                      onChange={x => {
                        SetData({ ...Data, name: x.target.value })
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                    <TextField
                      type='phone'
                      label={TraduccionPages(params)!.Compras.telefono}
                      value={Data.phone}
                      onChange={x => {
                        SetData({ ...Data, phone: x.target.value })
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                      <TextField
                      label={TraduccionPages(params)!.Compras.placa}
                      value={Data.placa}
                        onChange={x => {
                          SetData({ ...Data, placa: x.target.value })
                        }}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                      <TextField
                      label={TraduccionPages(params)!.Compras.Trackerid}
                      value={Data.trackerId}
                        onChange={x => {
                          SetData({ ...Data, trackerId: x.target.value })
                        }}
                        fullWidth
                      />
                    </Grid>
                  </Grid>
                  <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                    <TextField
                      select
                      label={TraduccionPages(params)!.Compras.sexo}
                      onChange={x => {
                        SetData({ ...Data, sexo: x.target.value })
                      }}
                      value={Data.sexo}
                      fullWidth
                    >
                      {dataFiltro?.map(x => (
                        <MenuItem value={x.value} key={x.key}>
                          {x.nombre}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
                
                  </Grid>
                  <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
                    <Grid item>
                      <Button size='large' variant='contained' color='inherit' onClick={handleClose}>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Cancelar}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button size='large' variant='contained' color='primary' onClick={handleCreate}>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Guardar}
                      </Button>
                    </Grid>
                    <Grid item>

                    <Button size='large' variant='contained' color='primary' onClick={ UploadFile}>
                      {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.publicar}
                    </Button>
                    </Grid>

                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}
