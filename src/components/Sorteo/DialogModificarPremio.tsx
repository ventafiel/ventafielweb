import Typography from '@mui/material/Typography'
import { useState, useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'

// import MenuItem from '@mui/material/MenuItem'
import { Grid } from '@mui/material'

// import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'
import { InsertPremiosInstantaneos, UpdatePremiosInstantaneos } from '@/libs/Sorteo/PremiosIntantaneoRequest'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { PremiosInstaType } from '@/types/apps/Sorteo/PremiosInsta'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import classNames from 'classnames'

// import type { Secuencia } from '@/types/apps/Comprobantes/Secuencias'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  data?: PremiosInstaType
  type: number
}

const DialogModificarNCF = ({ open, onClose, onCloseUpdate, data, type }: PropCreate) => {
  const { setCurrentStep } = useTour()

  useEffect(() => {
    if (open && type == 0) {
      setCurrentStep(10)
    } else if (open && type == 1) {
      setCurrentStep(13)
    }
  })
  const params = useParams()

  const [codigo, setCodigo] = useState<string>('')

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const empresaId = valor.empresaId
  const [nombre, setNombre] = useState<string>('')
  const [cantidad, setCantidad] = useState<string>('')
  const [grupo, setGrupo] = useState<string>('')
  const [validacion, setValidacion] = useState(false)

  useEffect(() => {
    setCodigo(...[String(data ? data?.premioid : '')])
    setNombre(...[String(data ? data.nombre : '')])
    setCantidad(...[String(data ? data.cantidad : '')])
    setGrupo(...[String(data ? data.grupoid : '')])
  }, [data])

  const Title =
    type === 1
      ? TraduccionPages(params)?.Sorteo.PrimosInstaDialog.tituloModificar
      : TraduccionPages(params)?.Sorteo.PrimosInstaDialog.tituloCrear

  const handleClose = () => {
    setValidacion(false)

    onClose()

    if (type == 0) {
      setCurrentStep(11)
    } else if (type == 1) {
      setCurrentStep(14)
    }
  }

  const handleGuardar = async () => {
    const request = {
      empresaid: empresaId,
      premioid: Number(codigo),
      nombre: nombre,
      cantidad: Number(cantidad),
      grupoid: Number(grupo),
      usuarioid: valor.usuarioid
    }

    if (type === 1) {
      await UpdatePremiosInstantaneos(request)
    } else {
      const errorExist = await InsertPremiosInstantaneos(request)

      // valida si el fetch
      if (errorExist == true) {
        setValidacion(true)

        return
      }
    }

    if (type == 0) {
      setCurrentStep(11)
    } else if (type == 1) {
      setCurrentStep(14)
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
          <CardContent
            className={classNames(
              'flex justify-between flex-col items-start md:items-center md:flex-row gap-6',
              `${type == 0 ? 'step-11' : type == 1 ? 'step-14' : ''}`
            )}
          >
            <Grid container spacing={8}>
              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>{TraduccionPages(params)?.Sorteo.PrimosInstaDialog.codigo}</Typography>
                <CustomTextField
                  error={validacion}
                  helperText={validacion == true ? 'Este codigo ya existe' : ''}
                  value={codigo}
                  onChange={e => setCodigo(e.target.value)}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>{TraduccionPages(params)?.Sorteo.PrimosInstaDialog.nombre}</Typography>
                <CustomTextField
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>{TraduccionPages(params)?.Sorteo.PrimosInstaDialog.cantidad}</Typography>
                <CustomTextField
                  value={cantidad}
                  onChange={e => setCantidad(e.target.value)}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>{TraduccionPages(params)?.Sorteo.PrimosInstaDialog.grupo}</Typography>
                <CustomTextField
                  value={grupo}
                  onChange={e => setGrupo(e.target.value)}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item container spacing={8}>
                <Grid item xs={12} sm={8} md={6} lg={3.7} marginLeft={'110px'}>
                  <Button onClick={handleGuardar} variant='tonal'>
                    {TraduccionPages(params)?.Sorteo.PrimosInstaDialog.botonGuardar}
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3.7}>
                  <Button onClick={handleClose} variant='tonal' color='secondary'>
                    {TraduccionPages(params)?.Sorteo.PrimosInstaDialog.botonCancelar}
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

export default DialogModificarNCF
