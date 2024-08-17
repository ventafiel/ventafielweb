'use client'

// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import Switch from '@mui/material/Switch'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'
import type { ButtonProps } from '@mui/material/Button'
import { styled } from '@mui/material'

// Type Imports
import type { ThemeColor } from '@core/types'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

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
}

const initialCardData: BillingCardProps['data'] = {
  nombre: '',
  telefono: '',
  correo: '',
  badgeColor: 'primary'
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

const BillingCard = ({ open, setOpen, data, titulo }: BillingCardProps) => {
  // States
  const [cardData, setCardData] = useState(initialCardData)

  const handleClose = () => {
    setOpen(false)
    setCardData(initialCardData)
  }

  useEffect(() => {
    setCardData(data ?? initialCardData)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <Dialog open={open} onClose={handleClose} sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
      <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
        <i className='tabler-x' />
      </DialogCloseButton>
      <DialogTitle variant='h4' className='flex flex-col gap-2 text-center p-6 sm:pbs-16 sm:pbe-6 sm:pli-16'>
        {data ? 'Edit Card' : `${titulo}`}
        <Typography component='span' className='flex flex-col text-center'>
          {data ? 'Edit your saved card details' : 'Agregar nuevo referido'}
        </Typography>
      </DialogTitle>
      <form onSubmit={e => e.preventDefault()}>
        <DialogContent className='overflow-visible pbs-0 p-6 sm:pli-16'>
          <Grid container spacing={6}>
            <Grid item xs={12}>
              <CustomTextField
                fullWidth
                name='nombre'
                autoComplete='off'
                label='Nombre'
                placeholder='Nombre'
                value={cardData.nombre}
                onChange={e => setCardData({ ...cardData, nombre: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                name='telefono'
                label='Telefono'
                autoComplete='off'
                placeholder='000-000-0000'
                value={cardData.telefono}
                onChange={e => setCardData({ ...cardData, telefono: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                name='correo'
                autoComplete='off'
                label='Correo'
                placeholder='nombre@correo.com'
                value={cardData.correo}
                onChange={e => setCardData({ ...cardData, correo: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions className='justify-center pbs-0 p-6 sm:pbe-16 sm:pli-16'>
          <Button variant='tonal' type='reset' color='secondary' onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant='contained' type='submit' onClick={handleClose}>
            {data ? 'Editar' : 'Agregar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default BillingCard
