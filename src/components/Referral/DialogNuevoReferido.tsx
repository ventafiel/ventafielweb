'use client'

// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Typography from '@mui/material/Typography'
import type { ButtonProps } from '@mui/material/Button'
import { styled } from '@mui/material'

// Type Imports
import type { ThemeColor } from '@core/types'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { InsertReferidos } from '@/libs/ReferimientosAPi/ReferimientosRequest'
import type { ReferidoType } from '@/types/apps/Referimientos/ReferidoType'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'
import { useTour } from '@reactour/tour'

type BillingCardData = {
  nombre?: string
  telefono?: string
  correo?: string
  badgeColor?: ThemeColor
  titulo?: string
}

type BillingCardProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: BillingCardData
  titulo?: string
  updateTable: () => void
}

const DialogCloseButton = styled(Button)<ButtonProps>({
  top: 0,
  right: 0,
  color: 'var(--mui-palette-text-disabled)',
  position: 'absolute',
  boxShadow: 'var(--mui-customShadows-xs)',
  transform: 'translate(9px, -10px)',
  borderRadius: 'var(--mui-shape-customBorderRadius-sm)',
  backgroundColor: 'var(--mui-palette-background-paper) !important',
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  blockSize: 30,
  inlineSize: 30,
  minInlineSize: 0,
  padding: 0,
  '&:hover, &:active': {
    transform: 'translate(7px, -5px) !important'
  },
  '& i, & svg': {
    fontSize: '1.25rem'
  }
})

const BillingCard = ({ open, setOpen, data, titulo, updateTable }: BillingCardProps) => {
  const param = useParams()

  const { setCurrentStep, currentStep, setIsOpen } = useTour()

  useEffect(() => {
    if (open && currentStep < 4) {
      setCurrentStep(4)
    }
  }, [open])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const initialCardData: ReferidoType = {
    nombre: '',
    telefono: '',
    correo: '',
    codigo: '',
    usuarioid: 0,
    empresaid: ''
  }

  const [cardData, setCardData] = useState<ReferidoType>(initialCardData)
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    setOpen(false)
    setCurrentStep(5)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const params = {
      nombre: cardData.nombre,
      telefono: cardData.telefono,
      correo: cardData.correo,
      codigo: cardData.codigo,
      completado: 0,
      usuarioid: valor.usuarioid,
      empresaid: valor.empresaId
    }

    const response = await InsertReferidos(params)

    if (response == 'No se a creado una configuracion para esta empresa') {
      setAlert({
        message: TraduccionPages(param).Referimiento.dialogNuevoReferido.mensaje,
        severity: 'info'
      })
    }

    setOpen(false)
    setCurrentStep(5)
    setCardData(initialCardData)
    updateTable()
  }

  setTimeout(() => {
    setAlert(null)
  }, 15000)

  return (
    <div>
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
      <Dialog open={open} onClose={handleClose} sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
        <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
          <i className='tabler-x' />
        </DialogCloseButton>
        <DialogTitle variant='h4' className='flex flex-col gap-2 text-center p-6 sm:pbs-16 sm:pbe-6 sm:pli-16'>
          {data ? 'Edit Card' : `${titulo}`}
          <Typography component='span' className='flex flex-col text-center'>
            {data
              ? 'Edit your saved card details'
              : TraduccionPages(param).Referimiento.dialogNuevoReferido.agregarNuevoReferido}
          </Typography>
        </DialogTitle>
        <form onSubmit={handleSubmit} className='step-5'>
          <DialogContent className='overflow-visible pbs-0 p-6 sm:pli-16'>
            <Grid container spacing={6}>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  name='nombre'
                  label={TraduccionPages(param).Referimiento.dialogNuevoReferido.nombre}
                  placeholder={TraduccionPages(param).Referimiento.dialogNuevoReferido.nombre}
                  value={cardData.nombre}
                  onChange={e => setCardData({ ...cardData, nombre: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  name='telefono'
                  label={TraduccionPages(param).Referimiento.dialogNuevoReferido.telefono}
                  placeholder='000-000-0000'
                  value={cardData.telefono}
                  onChange={e => setCardData({ ...cardData, telefono: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  name='correo'
                  label={TraduccionPages(param).Referimiento.dialogNuevoReferido.correo}
                  placeholder='nombre@correo.com'
                  value={cardData.correo}
                  onChange={e => setCardData({ ...cardData, correo: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions className='justify-center pbs-0 p-6 sm:pbe-16 sm:pli-16'>
            <Button variant='tonal' type='reset' color='secondary' onClick={handleClose}>
              {TraduccionPages(param).Referimiento.dialogNuevoReferido.cancelar}
            </Button>
            <Button variant='contained' type='submit' onClick={handleClose}>
              {data ? 'Editar' : TraduccionPages(param).Referimiento.dialogNuevoReferido.agregar}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  )
}

export default BillingCard
