import Typography from '@mui/material/Typography'
import { useState, useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'

// import MenuItem from '@mui/material/MenuItem'
import { Grid } from '@mui/material'

// import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'

import { InsertCategory } from '@/libs/OffersApi/categoriaRequest'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { OfertasType } from '@/types/apps/Offers/Oferta'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  data?: OfertasType
  type: number
}

const DialogCrearOferta = ({ open, onClose, onCloseUpdate, data, type }: PropCreate) => {
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  // console.log('valor: ', valor)

  const [nombre, setNombre] = useState<string>('')
  const [estado, setEstado] = useState<string>('')
  const [descripcion, setDescripcion] = useState<string>('')

  useEffect(() => {
    setNombre(...[String(data ? data.nombre : '')])
    setEstado(...[String(data ? data?.estado : 'ACT')])
    setDescripcion(...[String(data ? data?.descripcion : '')])
  }, [data])

  const Title = type === 0 ? 'Crear Categoria de Contenido' : 'Editar Categoria de Contenido'

  const handleClose = () => {
    onClose()
  }

  const handleGuardar = async () => {
    const request = {
      nombre,
      estado,
      empresaid: empresaId,
      descripcion
    }

    console.log('HandelGuardar: ', request)

    if (type === 0) {
      InsertCategory(request)
    } else {
      console.log('Este es el de editar')
    }

    onCloseUpdate()
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            {Title}
          </Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={6} display='flex' justifyContent='center' alignItems='center'>
              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Nombre de Categoria</Typography>
                <CustomTextField
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Estado</Typography>
                <CustomTextField select value={estado} onChange={e => setEstado(e.target.value)} className='is-[150px]'>
                  <MenuItem value='ACT'>Activo</MenuItem>
                  <MenuItem value='INA'>Inactivo</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={8} md={12} lg={12}>
                <Typography>Descipcion</Typography>
                <CustomTextField
                  rows={4}
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  multiline
                  defaultValue='Default Value'
                  id='textarea-outlined-static'
                  className='is-[500px]'
                />
              </Grid>

              <Grid item container spacing={1}>
                <Grid item xs={12} sm={8} md={6} lg={3.7} marginLeft={'110px'}>
                  <Button onClick={handleGuardar} variant='tonal'>
                    Guardar
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3.7}>
                  <Button onClick={handleClose} variant='tonal' color='secondary'>
                    Cancelar
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearOferta
