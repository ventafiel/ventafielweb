'use client'

import type { SupportRequestMappedType } from '@/types/apps/Request'
import CustomTextField from '@core/components/mui/TextField'
import { format } from 'date-fns'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import IconButton from '@mui/material/IconButton'
import { Box, Modal } from '@mui/material'

interface DetallesSolicitudProps {
  open: boolean
  onClose: () => void
  data: SupportRequestMappedType | null
}

const modalBoxSx = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '92vw', sm: 600 },
  outline: 'none'
} as const

const DetallesSolicitud = ({ open, onClose, data}: DetallesSolicitudProps) => {

  if(!open) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby='detalles-solicitud-title'
    >
      <Box sx={modalBoxSx}>
        <Card>
          <CardHeader
            id='detalles-solicitud-title'
            title='Detalles de la Solicitud'
            action={
              <IconButton onClick={onClose} aria-label='Cerrar'>
                <i className='tabler-x' />
              </IconButton>
            }
          />
          <Divider />

          <CardContent>
            <form>
              <Grid container spacing={6}>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    type='text'
                    label='Titulo'
                    value={data?.titulo}
                  />
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    type='text'
                    label='Tipo de Solicitud'
                    value={data?.tipoSolicitud}
                  />
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    type='text'
                    label='Estado'
                    value={data?.estado}
                  />
                </Grid>

                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    type='text'
                    label='Fecha'
                    value={data?.fechaSolicitud ? format(new Date(data.fechaSolicitud), 'dd/MM/yyyy') : ''}
                  />
                </Grid>

                <Grid item xs={12}>
                  <CustomTextField
                    fullWidth
                    multiline
                    label='Descripción'
                    value={data?.descripcion}
                  />
                </Grid>
                <Grid item xs={12}>
                  <div className='flex items-center justify-between flex-wrap gap-5'>
                    <Button variant='contained' type='submit' onClick={onClose}>
                      Cerrar
                    </Button>
                  </div>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Modal>
  )
}

export default DetallesSolicitud