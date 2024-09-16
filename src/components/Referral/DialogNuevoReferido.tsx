'use client'

// React Imports
import { useEffect } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Typography from '@mui/material/Typography'
import type { ButtonProps } from '@mui/material/Button'
import { styled } from '@mui/material'

// Type Imports

// Component Imports
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import Link from 'next/link'

import QRCode from 'react-qr-code'

// type BillingCardData = {
//   nombre?: string
//   telefono?: string
//   correo?: string
//   badgeColor?: ThemeColor
//   titulo?: string
// }

type BillingCardProps = {
  open: boolean
  setOpen: (open: boolean) => void
  code: string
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

const BillingCard = ({ open, setOpen, code }: BillingCardProps) => {

  const { setCurrentStep, currentStep } = useTour()

  const url = `https://app.ventafiel.com/en/NewUserReferens?code=${code}`

  useEffect(() => {
    if (open && currentStep < 4) {
      setCurrentStep(4)
    }
  }, [open])

  // const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
  //   null
  // )

  // const initialCardData: ReferidoType = {
  //   nombre: '',
  //   telefono: '',
  //   correo: '',
  //   codigo: '',
  //   usuarioid: 0,
  //   empresaid: '',
  //   UsuarioName: '',
  //   UsuarioCorreo: '',
  //   foto:'',
  //   completado: true,
  //   id:0,
  //   referido: ''
  // }

  // const [cardData, setCardData] = useState<ReferidoType>(initialCardData)

  const handleClose = () => {
    setOpen(false)
    setCurrentStep(5)
  }

  // const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  //   e.preventDefault()

  //   const params = {
  //     nombre: cardData.nombre,
  //     telefono: cardData.telefono,
  //     correo: cardData.correo,
  //     codigo: cardData.codigo,
  //     completado: 0,
  //     usuarioid: valor.usuarioid,
  //     empresaid: valor.empresaId
  //   }

  //   const response = await InsertReferidos(params)

  //   if (response == 'No se a creado una configuracion para esta empresa') {
  //     setAlert({
  //       message: TraduccionPages(param).Referimiento.dialogNuevoReferido.mensaje,
  //       severity: 'info'
  //     })
  //   }

  //   setOpen(false)
  //   setCurrentStep(5)
  //   setCardData(initialCardData)
  //   updateTable()
  // }

  // setTimeout(() => {
  //   setAlert(null)
  // }, 15000)

  return (
    <div>
      <Dialog open={open} onClose={handleClose} sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
        <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
          <i className='tabler-x' />
        </DialogCloseButton>
        <DialogTitle variant='h4' className='flex flex-col gap-2 text-center p-6 sm:pbs-16 sm:pbe-6 sm:pli-16'>
          Referimiento
        </DialogTitle>
        <DialogContent className='overflow-visible pbs-0 p-6 sm:pli-16'>
          <Grid container spacing={6}>
            <Grid item xs={12} textAlign={'center'}>
              <QRCode value={`https://app.ventafiel.com/es/SendEmailPass/${code}`} size={200} color='red'></QRCode>
            </Grid>
            <Grid item xs={12} textAlign={'center'}>
              <Typography>Este es tu codigo QR</Typography>
            </Grid>
            <Grid item xs={12} textAlign={'center'}>
              <Typography>
              Este es tu codigo QR  
              </Typography> 
              </Grid>
              <Grid item xs={12} textAlign={'center'}>
              <Typography> Mienstras mas lo compartas, 
                <br/>
               mas puedes ganar </Typography>  
              </Grid>
              <Grid item xs={12} textAlign={'center'}>
                <Typography>
                https://app.ventafiel.com/es/SendEmailPass/{code} 
                <Link href={''}>
                  <i
                    className='tabler-copy'
                    style={{ marginBottom: '-8px', marginLeft: '20px' }}
                    onClick={() => navigator.clipboard.writeText(`https://app.ventafiel.com/es/SendEmailPass/${code}`)}
                  />
                </Link>
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        {/* <DialogActions className='justify-center pbs-0 p-6 sm:pbe-16 sm:pli-16'>
            <Button variant='tonal' type='reset' color='secondary' onClick={handleClose}>
              {TraduccionPages(param).Referimiento.dialogNuevoReferido.cancelar}
            </Button>
            <Button variant='contained' type='submit' onClick={handleClose}>
              {data ? 'Editar' : TraduccionPages(param).Referimiento.dialogNuevoReferido.agregar}
            </Button>
          </DialogActions> */}
      </Dialog>
    </div>
  )
}

export default BillingCard
