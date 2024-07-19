'use client'
import Typography from '@mui/material/Typography'
import { useState, useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import type { Breakpoint } from '@mui/material'
import { Avatar, Grid } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { PremiosInstaType } from '@/types/apps/Sorteo/PremiosInsta'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  data?: PremiosInstaType
}

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  const [nombre, setNombre] = useState<string>('')
  const [estado, setEstado] = useState<string>('')

  useEffect(() => {
    setNombre(...[String(data ? data.nombre : '')])
    setEstado(...[String(data ? data?.premioid : '')])
  }, [data])

  const [fullWidth] = useState<boolean>(true)
  const [maxWidth] = useState<Breakpoint>('md')

  const Title = ''

  const handleCloseUpdate = () => {
    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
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
          <CardContent>
            <Grid container spacing={2} display='flex' justifyContent='center' alignItems='center' marginLeft={'20px'}>
              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Nombre Oferta</Typography>
                <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} className='is-[300px]' />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Categoria</Typography>
                <CustomTextField select value={estado} onChange={e => setEstado(e.target.value)} className='is-[300px]'>
                  <MenuItem value='0'>Navidad</MenuItem>
                  <MenuItem value='1'>Dia de las madre</MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={8} md={12} lg={12}>
                <Typography>Descipcion</Typography>
                <CustomTextField
                  rows={4}
                  multiline
                  defaultValue='Default Value'
                  id='textarea-outlined-static'
                  className='is-[700px]'
                />
              </Grid>

              <Grid container spacing={0} display='flex' justifyContent='center' alignItems='center' marginTop={'20px'}>
                <Grid container spacing={5} xs={12} sm={8} md={6} lg={8}>
                  <Grid item xs={12} sm={8} md={6} lg={4}>
                    <Typography>Precio de Lista</Typography>
                    <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} className='is-[220px]' />
                  </Grid>

                  <Grid item xs={12} sm={8} md={6} lg={4} marginLeft={'50px'}>
                    <Typography>Precio de Oferta</Typography>
                    <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} className='is-[220px]' />
                  </Grid>

                  <Grid item xs={12} sm={8} md={6} lg={4}>
                    <Typography>Fecha Inicio</Typography>
                    <CustomTextField
                      type='date'
                      value={nombre}
                      onChange={e => setNombre(e.target.value)}
                      className='is-[220px]'
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={6} lg={4} marginLeft={'50px'}>
                    <Typography>Fecha Fin</Typography>
                    <CustomTextField
                      type='date'
                      value={nombre}
                      onChange={e => setNombre(e.target.value)}
                      className='is-[220px]'
                    />
                  </Grid>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={4}
                  display='flex'
                  flexDirection='column'
                  justifyContent='center'
                  alignContent='center'
                  textAlign='center'
                  alignItems='center'
                  marginTop={'20px'}
                >
                  <Avatar variant='rounded' className='mbe-3'>
                    <i className='tabler-camera-plus' />
                  </Avatar>
                  <div>
                    <Typography variant='h4' style={{ fontSize: '15px', marginBottom: '10px' }}>
                      Imagen, Video o Link de video de Youtube
                    </Typography>
                    <Button variant='tonal' color='primary'>
                      Subir
                    </Button>
                  </div>
                </Grid>
              </Grid>

              <Grid
                item
                container
                spacing={1}
                display='flex'
                justifyContent='center'
                alignItems='center'
                alignContent='space-evenly'
                marginTop={'20px'}
              >
                <Grid item xs={12} sm={8} md={6} lg={2}>
                  <Button onClick={handleCloseUpdate} variant='tonal'>
                    Guardar
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3}>
                  <Button onClick={handleCloseUpdate} variant='tonal'>
                    Buscar Oferta
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={2}>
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

export default DialogCrearOportunidad
