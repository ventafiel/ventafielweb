import Typography from '@mui/material/Typography'
import { Grid } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'
import DialogCloseButton from '@components/utils/DialogCloseButton'
import VerTicketsTable from './VerTicketsTable'
import CustomTextField from '@core/components/mui/TextField'

// type datatype = {
//   ordenid: number
//   cliente_nombre: string
//   Valor: number
//   Fecha: Date
// }

type Prop = {
  open: boolean
  onClose: () => void
  ordenid: number
  cliente_nombre: string
  Valor: number
  Fecha: Date
}

const VerTicketsDialog = ({ open, onClose, ordenid, cliente_nombre, Valor, Fecha }: Prop) => {
  const handleClose = () => {
    onClose()
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth='lg'
        fullWidth
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Ordenes de Tickets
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
            <Grid container spacing={4}>
              <Grid item xs={12} sm={4} md={2} lg={2}>
                <CustomTextField disabled id='form-props-disabled' label='Numero' defaultValue={ordenid} />
              </Grid>
              <Grid item xs={12} sm={4} md={2} lg={2}>
                <CustomTextField disabled id='form-props-disabled' label='Valor' defaultValue={Valor} />
              </Grid>
              <Grid item xs={12} sm={4} md={2} lg={2}>
                <CustomTextField disabled id='form-props-disabled' label='Fecha' defaultValue={Fecha} />
              </Grid>

              <Grid item xs={12} sm={4} md={2} lg={2}>
                <CustomTextField
                  disabled
                  id='form-props-disabled'
                  label='Nombre del Cliente'
                  defaultValue={cliente_nombre}
                  className='is-[400px]'
                />
              </Grid>

              <Grid item xs={12}>
                <VerTicketsTable OrdenID={ordenid} />
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default VerTicketsDialog
