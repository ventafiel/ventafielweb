'use client'

import { useEffect, useState } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import DialogCloseButton from '@/components/utils/DialogCloseButton'
import type { SnackbarCloseReason } from '@mui/material'

import {
  Alert,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Snackbar,
  Switch,
  Typography
} from '@mui/material'
import {
  GetAllMontos,
  CreateMonto,
  DeleteMonto,
  GetMontoAbiertoIsActive,
  ActivarMontoAbierto,
  DesactivarMontoAbierto
} from '@/libs/GiftCardApi/montoAbierto'

type MontoGiftCard = {
  id: number
  empresaId: number
  monto: number
  fechaCreacion: string
  usuarioId: number
  createdBy: string
}

function Configuracion() {
  const userInfo = JSON.parse(localStorage.getItem('Values')!)

  const [openModal, setOpenModal] = useState<boolean>(false)
  const [openSnackbar, setOpenSnackbar] = useState(false)
  const [updateTrigger, setUpdateTrigger] = useState<boolean>(false)
  const [monto, setMonto] = useState<number>(0)
  const [montoGiftcard, setMontoGiftcard] = useState<MontoGiftCard[]>([])
  const [montoAbierto, setMontoAbierto] = useState(false)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    setMontoAbierto(JSON.parse(localStorage.getItem('montoAbierto')!))
  }, [])

  useEffect(() => {
    localStorage.setItem('montoAbierto', String(montoAbierto))
  }, [montoAbierto])

  useEffect(() => {
    GetAllMontos(userInfo.empresaId).then(res => {
      setMontoGiftcard(res)
    })

    GetMontoAbiertoIsActive(userInfo.empresaId).then(res => {
      setMontoAbierto(res)
    })
  }, [userInfo.empresaId, updateTrigger])

  const handleMontoChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const numericValue = e.target.value.replace(/[^\d]/g, '')

    setMonto(Number(numericValue) || 0)
  }

  const handleGuardar = async () => {
    console.log('Monto: ', monto)

    if (!monto || Number(monto) <= 0 || isNaN(Number(monto))) {
      setAlert({
        message: 'El monto no puede ser menor o igual a 0',
        severity: 'error'
      })
      setMonto(0)
      setOpenModal(false)
      setOpenSnackbar(true)

      return
    }

    const request = {
      empresaId: userInfo.empresaId,
      monto: monto,
      usuarioId: userInfo.usuarioid,
      createdBy: userInfo.empresaName
    }

    CreateMonto(request)
      .then(() => {
        setAlert({
          message: 'Se ha agregado un nuevo monto correctamente',
          severity: 'success'
        })
      })
      .catch(() => {
        setAlert({
          message: 'Ha ocurrido un error al agregar el nuevo monto',
          severity: 'error'
        })
      })
      .finally(() => {
        setMonto(0)
        setOpenSnackbar(true)
        setOpenModal(false)
        setUpdateTrigger(!updateTrigger)
      })
  }

  const handleOpenModal = () => {
    setOpenModal(true)
  }

  const handleClose = () => {
    setMonto(0)
    setOpenModal(false)
  }

  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return
    }

    setOpenSnackbar(false)
  }

  return (
    <>
      <Snackbar
        open={openSnackbar}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={alert?.severity} variant='filled' sx={{ width: '100%' }}>
          {alert?.message}
        </Alert>
      </Snackbar>

      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={openModal}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Agregar Tarjeta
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
                <Typography>Monto</Typography>
                <CustomTextField
                  value={monto ? monto.toLocaleString() : ''}
                  onChange={handleMontoChange}
                  placeholder="0"
                  inputProps={{ inputMode: 'numeric' }}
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

      <Card style={{ marginBottom: '20px' }}>
        <CardContent>
          <Typography fontSize={25} fontWeight={500}>
            Monto Predeterminados
          </Typography>

          <Typography fontSize={20} fontWeight={400} marginTop={5}>
            Monto Abierto
          </Typography>

          <Switch
            defaultChecked
            checked={montoAbierto}
            onChange={e => {
              if (e.target.checked == true) {
                ActivarMontoAbierto(userInfo.empresaId)
              } else {
                DesactivarMontoAbierto(userInfo.empresaId)
              }

              setMontoAbierto(e.target.checked)
            }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignContent: 'center',
              alignItems: 'center',
              marginTop: '20px'
            }}
          >
            <Grid container display='flex' gap={4} alignItems='flex-start'>
              {montoGiftcard.map(montoGiftCard => (
                <Grid
                  key={montoGiftCard.id}
                  item
                  xs={2.8}
                  style={{
                    backgroundColor: '#436CFF29',
                    padding: '5px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    height: '120px'
                  }}
                  onClick={() => {
                    DeleteMonto({
                      id: montoGiftCard.id,
                      empresaid: userInfo.empresaId,
                      usuarioid: userInfo.usuarioid
                    })
                      .then(() => {
                        setAlert({
                          message: `Se ha eliminado el monto de ${montoGiftCard.monto.toLocaleString()} correctamente`,
                          severity: 'success'
                        })
                      })
                      .catch(() => {
                        setAlert({
                          message: 'Ha ocurrido un error al eliminar el monto',
                          severity: 'error'
                        })
                      })
                      .finally(() => {
                        setOpenSnackbar(true)
                        setUpdateTrigger(!updateTrigger)
                      })
                  }}
                >
                  <Typography fontSize={15} fontWeight={500} color={'#436CFF'}>
                    Remover
                  </Typography>
                  <Typography fontSize={40} fontWeight={500} color={'#436CFF'}>
                    {montoGiftCard.monto.toLocaleString()}
                  </Typography>
                  <Typography fontSize={15} fontWeight={500} color={'#436CFF'}>
                    pesos
                  </Typography>
                </Grid>
              ))}

              <Grid
                item
                xs={2.8}
                style={{
                  backgroundColor: '#436CFF29',
                  padding: '5px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  height: '120px'
                }}
                onClick={() => handleOpenModal()}
              >
                <Typography fontSize={25} fontWeight={500} color={'#436CFF'}>
                  Agregar Tarjeta
                </Typography>
              </Grid>
            </Grid>
          </div>
        </CardContent>
      </Card>
    </>
  )
}

export default Configuracion
