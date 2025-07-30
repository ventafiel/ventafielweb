'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import type { Breakpoint } from '@mui/material'
import { Grid } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import DialogCloseButton from '@components/utils/DialogCloseButton'

import type { Cliente } from '@/types/apps/Comprobantes/ClienteFinal'
import { EditClinteFinal, InsertClinteFinal } from '@/libs/ComprobantesApi/ClienteFinalRequest'
import { useTour } from '@reactour/tour'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  data?: Cliente
}

const DialogClienteFinal = ({ open, onClose, onCloseUpdate, type, data }: PropCreate) => {
  const { setCurrentStep, setIsOpen } = useTour()

  useEffect(() => {
    if (open && type == 1) {
      setCurrentStep(24)
    } else if (open && type == 2) {
      setCurrentStep(27)
    }
  })

  const { rnc } = JSON.parse(localStorage.getItem('Values')!)

  const initialClienteData: Cliente = {
    clienteid: data?.clienteid || 0,
    rnc: data?.rnc || '',
    nombre: data?.nombre || '',
    identificacion: data?.identificacion || '',
    telefono: data?.telefono || '',
    referencia: data?.referencia || '',
    celular: data?.celular || '',
    correo: data?.correo || ''
  }

  const [clienteData, setClienteData] = useState<Cliente>(initialClienteData)

  useEffect(() => {
    if (data) {
      setClienteData({
        clienteid: data?.clienteid || 0,
        rnc: data?.rnc || '', //
        nombre: data?.nombre || '', //
        identificacion: data?.identificacion || '',
        telefono: data?.telefono || '',
        referencia: data?.referencia || '',
        celular: data?.celular || '',
        correo: data?.correo || '' //
      })
    }
  }, [data])

  const handleClientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target

    setClienteData(prevState => ({
      ...prevState,
      [name]: value
    }))
  }

  const [fullWidth] = useState<boolean>(true)
  const [maxWidth] = useState<Breakpoint>('md')

  const Title = type === 1 ? 'Crear Cliente' : 'Editar Cliente'

  const handleCloseUpdate = async () => {
    const request = { ...clienteData, rnc: rnc }

    if (type === 1) {
      await InsertClinteFinal(request)
    } else {
      const valor = JSON.parse(localStorage.getItem('Values')!)

      await EditClinteFinal({ ...request, empresaid: valor.empresaId, usuarioid: valor.usuarioid })
    }

    cleanData()

    if (type == 1) {
      setCurrentStep(25)
    } else if (type == 2) {
      setIsOpen(false)
    }

    onCloseUpdate()
  }

  const cleanData = () => {
    setClienteData({
      clienteid: 0,
      rnc: rnc,
      nombre: '',
      identificacion: '',
      telefono: '',
      referencia: '',
      celular: '',
      correo: ''
    })
  }

  const handleClose = () => {
    cleanData()

    onClose()

    if (type == 1) {
      setCurrentStep(25)
    } else if (type == 2) {
      setIsOpen(false)
    }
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
          <Typography variant='h3' component='span' marginTop={5}>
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
            <Grid
              container
              spacing={3}
              display='flex'
              justifyContent='center'
              alignItems='center'
              className={type == 1 ? 'step-25' : type == 2 ? 'step-28' : ''}
            >
              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Nombre</Typography>
                <CustomTextField name='nombre' value={clienteData.nombre} fullWidth onChange={handleClientChange} />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Correo Electronico</Typography>
                <CustomTextField name='correo' value={clienteData.correo} fullWidth onChange={handleClientChange} />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Telefono</Typography>
                <CustomTextField name='telefono' value={clienteData.telefono} fullWidth onChange={handleClientChange} />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Celular</Typography>
                <CustomTextField name='celular' value={clienteData.celular} fullWidth onChange={handleClientChange} />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Identificación</Typography>
                <CustomTextField
                  name='identificacion'
                  value={clienteData.identificacion}
                  fullWidth
                  onChange={handleClientChange}
                />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Referencia</Typography>
                <CustomTextField
                  name='referencia'
                  value={clienteData.referencia}
                  fullWidth
                  onChange={handleClientChange}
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
                <Button variant='contained' onClick={handleCloseUpdate} className='is-full sm:is-auto'>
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

export default DialogClienteFinal
