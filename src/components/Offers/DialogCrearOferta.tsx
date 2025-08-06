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

import { InsertCategory, UpdateCategory } from '@/libs/OffersApi/categoriaRequest'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { OfertasType } from '@/types/apps/Offers/Oferta'
import { useTour } from '@reactour/tour'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: (value: number) => void
  data?: OfertasType
  type: number
}

const DialogCrearOferta = ({ open, onClose, onCloseUpdate, data, type }: PropCreate) => {
  const { setCurrentStep, currentStep, setIsOpen } = useTour()

  useEffect(() => {
    if (open && type == 1 && currentStep < 9) {
      setCurrentStep(9)
    }

    if (open && type == 0 && currentStep < 21) {
      setCurrentStep(21)
    }
  }, [open])

  const { empresaId, usuarioid } = JSON.parse(localStorage.getItem('Values')!)

  const [nombre, setNombre] = useState<string>('')
  const [estado, setEstado] = useState<string>('')
  const [descripcion, setDescripcion] = useState<string>('')

  useEffect(() => {
    console.log('data', data)
    setNombre(...[String(data ? data.nombre : '')])
    setEstado(...[String(data ? data?.estado : 'ACT')])
    setDescripcion(...[String(data ? data?.descripcion : '')])
  }, [data])

  const Title = type === 0 ? 'Crear Categoria de Contenido' : 'Editar Categoria de Contenido'

  const handleClose = () => {
    onClose()

    if (type == 1) {
      setCurrentStep(10)
    } else if (type == 0) {
      setIsOpen(false)
    }
  }

  const handleGuardar = async () => {
    const request = {
      nombre,
      estado,
      empresaid: empresaId,
      usuarioid,
      descripcion,
      id: data?.id
    }

    if (type === 0) {
      await InsertCategory(request)
    } else {
      await UpdateCategory(request)
    }

    onCloseUpdate(type)

    if (type == 1) {
      setCurrentStep(10)
    } else if (type == 0) {
      setIsOpen(false)
    }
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

        <DialogContent className={type == 0 ? 'step-22' : type == 1 ? 'step-10' : ''}>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={6} display='flex' justifyContent='center' alignItems='center'>
              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Nombre de Categoria</Typography>
                <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} placeholder='' fullWidth />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Estado</Typography>
                <CustomTextField select value={estado} onChange={e => setEstado(e.target.value)} fullWidth>
                  <MenuItem value='ACT'>Activo</MenuItem>
                  <MenuItem value='INA'>Inactivo</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={8} md={12} lg={12}>
                <Typography>Descripción</Typography>
                <CustomTextField
                  rows={4}
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  multiline
                  defaultValue='Default Value'
                  id='textarea-outlined-static'
                  fullWidth
                />
              </Grid>

              <Grid
                item
                container
                display='flex'
                justifyContent='center'
                alignItems='center'
                width={'650px'}
                marginTop={'20px'}
                gap={4}
              >
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Cancelar
                </Button>
                <Button onClick={handleGuardar} variant='tonal'>
                  Guardar
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearOferta
