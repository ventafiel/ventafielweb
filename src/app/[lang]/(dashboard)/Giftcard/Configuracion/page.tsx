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
  Typography,
  FormControlLabel,
  Radio
} from '@mui/material'
import {
  GetAllMontos,
  CreateMonto,
  EditarMontoGiftcard,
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
  estado?: number | string | boolean
  tipoVigencia?: string
  valorVigencia?: string | number
}

type VigenciaMap = {
  [key: number]: { tipo: string; valor: string | number }
}

function Configuracion() {
  const userInfo = JSON.parse(localStorage.getItem('Values')!)

  const [openModal, setOpenModal] = useState<boolean>(false)
  const [openSnackbar, setOpenSnackbar] = useState(false)
  const [updateTrigger, setUpdateTrigger] = useState<boolean>(false)
  const [monto, setMonto] = useState<number>(0)
  const [montoGiftcard, setMontoGiftcard] = useState<MontoGiftCard[]>([])
  const [montoAbierto, setMontoAbierto] = useState(false)
  const [vigencia, setVigencia] = useState<Date>(new Date())
  const [vigenciaTipo, setVigenciaTipo] = useState<string>('dias')
  const [estado, setEstado] = useState<boolean>(false)
  const [diasValidez, setDiasValidez] = useState<number>(180)
  const [fechaVencimiento, setFechaVencimiento] = useState<string>('')
  const [isEditMode, setIsEditMode] = useState<boolean>(false)
  const [editingMonto, setEditingMonto] = useState<MontoGiftCard | null>(null)
  const [vigenciaMap, setVigenciaMap] = useState<VigenciaMap>({})
  const [tempVigencia, setTempVigencia] = useState<{ tipo: string; valor: string | number } | null>(null)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    const savedVigencia = localStorage.getItem('vigenciaMap')

    if (savedVigencia) {
      setVigenciaMap(JSON.parse(savedVigencia))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('vigenciaMap', JSON.stringify(vigenciaMap))
  }, [vigenciaMap])

  useEffect(() => {
    GetAllMontos(userInfo.empresaId).then(res => {
      // Si hay vigencia temporal, asociarla al nuevo monto
      if (tempVigencia && res && res.length > 0) {
        // Filtrar por los que no están mapeados para evitar conflictos
        const unmappedMontos = res.filter((m: any) => !vigenciaMap[m.id]);

        if (unmappedMontos.length > 0) {
          // Parsear a Number para evitar el infame bug
          const newMonto = unmappedMontos.reduce((max: any, current: any) => (Number(max.id) > Number(current.id) ? max : current), unmappedMontos[0]);

          const updatedMap = { ...vigenciaMap };

          updatedMap[newMonto.id] = tempVigencia;

          setVigenciaMap(updatedMap);

          setTempVigencia(null);
        } else {
          // Limpiar si ya todos tienen configuración para evitar que se quede atorado
          setTempVigencia(null);
        }
      }

      setMontoGiftcard(res)
    })

    GetMontoAbiertoIsActive(userInfo.empresaId).then(res => {
      setMontoAbierto(res)
    })
  }, [userInfo.empresaId, updateTrigger, tempVigencia, vigenciaMap])

  const handleMontoChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const numericValue = e.target.value.replace(/[^\d]/g, '')

    setMonto(Number(numericValue) || 0)
  }

  const parseEstado = (value?: number | string | boolean | null) => {
    return value === 1 || value === '1' || value === true || value === 'true'
  }

  const updateMontoHelper = async () => {
    if (!editingMonto) return

    const request = {
      Id: editingMonto.id,
      empresaId: userInfo.empresaId,
      monto: monto,
      usuarioId: userInfo.usuarioid,
      createdBy: userInfo.empresaName,
      diasValidz: diasValidez.toString(),
      estado: estado ? '1' : '0',
      fechaVencimientoFija: vigencia ? vigencia.toISOString().split('T')[0] : ''
    }

    await EditarMontoGiftcard(request)

    const updatedVigenciaMap = { ...vigenciaMap }

    updatedVigenciaMap[editingMonto.id] = {
      tipo: vigenciaTipo,
      valor: vigenciaTipo === 'dias' ? diasValidez : fechaVencimiento
    }
    setVigenciaMap(updatedVigenciaMap)

    setMontoGiftcard(prev => prev.map(m => (m.id === editingMonto.id ? { ...m, monto: monto, estado: estado ? '1' : '0', tipoVigencia: vigenciaTipo, valorVigencia: vigenciaTipo === 'dias' ? diasValidez : fechaVencimiento } : m)))

    setAlert({ message: 'Se ha actualizado el monto correctamente', severity: 'success' })
  }

  const createMontoHelper = async () => {
    const request = {
      Id: 0,
      empresaId: userInfo.empresaId,
      monto: monto,
      usuarioId: userInfo.usuarioid,
      createdBy: userInfo.empresaName,
      diasValidz: diasValidez.toString(),
      estado: estado ? '1' : '0',
      fechaVencimientoFija: vigencia ? vigencia.toISOString().split('T')[0] : ''
    }

    await CreateMonto(request)

    setTempVigencia({
      tipo: vigenciaTipo,
      valor: vigenciaTipo === 'dias' ? diasValidez : fechaVencimiento
    })

    setAlert({ message: 'Se ha agregado un nuevo monto correctamente', severity: 'success' })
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

    if (vigenciaTipo === 'fecha' && !fechaVencimiento) {
      setAlert({
        message: 'Por favor, selecciona una fecha de vencimiento fija válida.',
        severity: 'warning'
      })
      setOpenSnackbar(true)

      return

    }

    if (vigenciaTipo === 'dias' && (!diasValidez || diasValidez <= 0)) {
      setAlert({
        message: 'Por favor, ingresa una cantidad de días de validez mayor a 0.',
        severity: 'warning'
      })
      setOpenSnackbar(true)

      return

    }

    try {
      if (isEditMode && editingMonto) {
        await updateMontoHelper()
      } else {
        await createMontoHelper()
      }
    } catch (error) {
      setAlert({
        message: isEditMode ? 'Ha ocurrido un error al actualizar el monto' : 'Ha ocurrido un error al agregar el nuevo monto',
        severity: 'error'
      })
    } finally {
      setMonto(0)
      setOpenSnackbar(true)
      setOpenModal(false)
      setUpdateTrigger(!updateTrigger)
    }
  }

  const handleOpenModal = () => {
    setIsEditMode(false)
    setEditingMonto(null)
    setMonto(0)
    setDiasValidez(prev => prev || 0)
    setFechaVencimiento('')
    setEstado(false)
    setVigenciaTipo('dias')
    setVigencia(new Date())
    setOpenModal(true)
  }

  const handleOpenEditModal = (montoGiftcard: MontoGiftCard) => {
    setIsEditMode(true)
    setEditingMonto(montoGiftcard)
    setMonto(montoGiftcard.monto)

    const vigenciaData = vigenciaMap[montoGiftcard.id]

    if (vigenciaData) {
      setVigenciaTipo(vigenciaData.tipo)

      if (vigenciaData.tipo === 'dias') {
        setDiasValidez(Number(vigenciaData.valor) || 180)
        setFechaVencimiento('')
        setVigencia(new Date())
      } else {
        setFechaVencimiento(String(vigenciaData.valor) || '')
        setDiasValidez(180)
        setVigencia(new Date(String(vigenciaData.valor)))
      }

    } else {
      setVigenciaTipo('dias')
      setVigencia(new Date())
      setDiasValidez(180)
      setFechaVencimiento('')
    }

    setEstado(parseEstado((montoGiftcard as MontoGiftCard & { estado?: number | string | boolean }).estado))
    setOpenModal(true)
  }

  const getVigenciaDisplay = (montoId: number) => {
    const vigenciaData = vigenciaMap[montoId]

    if (vigenciaData && vigenciaData.valor) {
      if (vigenciaData.tipo === 'dias') {
        return `Vence en ${vigenciaData.valor} días`;
      } else {
        return `Vence el ${vigenciaData.valor}`;
      }
    }

    const currentMonto = montoGiftcard.find(m => m.id === montoId) as any;

    if (currentMonto) {
      if (currentMonto.fechaVencimientoFija && String(currentMonto.fechaVencimientoFija).trim() !== '') {
        return `Vence el ${currentMonto.fechaVencimientoFija}`;
      }

      const diasV = currentMonto.diasValidz || currentMonto.diasValidez;
      
      if (diasV && Number(diasV) > 0) {
        return `Vence en ${diasV} días`
      }

      if (currentMonto.tipoVigencia === 'fecha' && currentMonto.valorVigencia) {
        return `Vence el ${currentMonto.valorVigencia}`
      } else if (currentMonto.tipoVigencia === 'dias' && currentMonto.valorVigencia) {
        return `Vence en ${currentMonto.valorVigencia} días`
      }
    }

    return 'Vence en  días'
  }

  const handleClose = () => {
    setMonto(0)
    setDiasValidez(180)
    setFechaVencimiento('')
    setIsEditMode(false)
    setEditingMonto(null)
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
            {isEditMode ? 'Editar' : 'Agregar'} elección de Tarjeta de regalo
          </Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent sx={{ minWidth: '600px' }}>
          <Grid container spacing={3}>

            <Grid item xs={6}>
              <Typography sx={{ mb: 1, fontSize: '14px' }}>Monto</Typography>
              <CustomTextField
                value={monto ? monto.toLocaleString() : ''}
                onChange={handleMontoChange}
                placeholder="500"
                inputProps={{ inputMode: 'numeric' }}
                fullWidth
              />
            </Grid>

            <Grid item xs={6} display='flex' alignItems='flex-end' justifyContent='flex-start'>
              <FormControlLabel
                control={
                  <Switch
                    checked={estado}
                    onChange={e => setEstado(e.target.checked)}
                    color='error'
                  />
                }
                label="Estado"
              />
            </Grid>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '14px', fontWeight: 500, mt: 2 }}>
                Configuraciones de Vigencia
              </Typography>
            </Grid>

            <Grid item xs={6} display='flex' alignItems='center'>
              <FormControlLabel
                value="dias"
                control={<Radio checked={vigenciaTipo === 'dias'} onChange={() => setVigenciaTipo('dias')} />}
                label="Días de validez"
                sx={{ m: 0 }}
              />
            </Grid>

            <Grid item xs={4} display='flex' justifyContent='flex-end' alignItems='center'>
              <CustomTextField
                value={diasValidez}
                onChange={(e) => setDiasValidez(Number(e.target.value) || 0)}
                placeholder=""
                inputProps={{ inputMode: "numeric" }}
                disabled={vigenciaTipo !== "dias"}
                sx={{ width: 180 }}
              />
            </Grid>

            <Grid item xs={6} display='flex' alignItems='center'>
              <FormControlLabel
                value="fecha"
                control={<Radio checked={vigenciaTipo === 'fecha'} onChange={() => { setVigenciaTipo('fecha'); if (fechaVencimiento) setVigencia(new Date(fechaVencimiento)); }} />}
                label="Fecha de vencimiento fija"
                sx={{ m: 0 }}
              />
            </Grid>

            <Grid item xs={4} display='flex' justifyContent='flex-end' alignItems='center'>
              <CustomTextField
                type="date"
                value={fechaVencimiento}
                onChange={(e) => {
                  const newDate = e.target.value

                  setFechaVencimiento(newDate)
                  setVigencia(new Date(newDate))

                  if (newDate) {
                    const today = new Date()
                    const selectedDate = new Date(newDate)
                    const diffTime = selectedDate.getTime() - today.getTime()
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

                    setDiasValidez(Math.max(diffDays, 0))
                  }
                }}
                disabled={vigenciaTipo !== 'fecha'}
                InputLabelProps={{ shrink: true }}
                sx={{ width: 180 }}
              />
            </Grid>

            <Grid item xs={12} display='flex' justifyContent='center' gap={3} sx={{ mt: 2 }}>
              <Button onClick={handleClose} variant='tonal' color='secondary' sx={{ px: 6 }}>
                Cancelar
              </Button>
              <Button onClick={handleGuardar} variant='tonal' sx={{ px: 6 }}>
                Guardar
              </Button>
            </Grid>
          </Grid>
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
                    backgroundColor: '#FFE6E6',
                    padding: '20px 15px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    height: 'auto',
                    borderRadius: '8px',
                    position: 'relative'
                  }}
                  onClick={() => handleOpenEditModal(montoGiftCard)}
                >
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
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
                    sx={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      minWidth: 'auto',
                      padding: '4px',
                      color: '#E63946'
                    }}
                  >
                    <i className='tabler-x' style={{ fontSize: '18px' }} />
                  </Button>
                  <Typography fontSize={15} fontWeight={500} color={'#E63946'} align='center'>
                    Editar
                  </Typography>
                  <Typography fontSize={40} fontWeight={500} color={'#E63946'} align='center'>
                    {montoGiftCard.monto.toLocaleString()}
                  </Typography>
                  <Typography fontSize={15} fontWeight={500} color={'#E63946'} align='center'>
                    Pesos
                  </Typography>
                  <Typography fontSize={13} fontWeight={400} color={'#999999'} align='center' sx={{ mt: 0.5 }}>
                    {getVigenciaDisplay(montoGiftCard.id)}
                  </Typography>
                </Grid>
              ))}

              <Grid
                item
                xs={2.8}
                style={{
                  backgroundColor: '#FFE6E6',
                  padding: '64px 15px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  height: 'auto',
                  borderRadius: '8px'
                }}
                onClick={() => handleOpenModal()}
              >
                <Typography fontSize={25} fontWeight={500} color={'#E63946'} align='center'>
                  Agregar Monto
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
