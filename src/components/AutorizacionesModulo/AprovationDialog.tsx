import React from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import DialogCloseButton from '../utils/DialogCloseButton'
import CloseIcon from '@mui/icons-material/Close'

// Tipos para los datos
export type ServiceType = {
  id: number
  service: string
  duration: string
  price: string
  date: string
  status: string
}

export type ServiceTypeWithAction = ServiceType & {
  action?: string
}

interface AprovationDialogProps {
  open: boolean
  onClose: () => void
  data?: any;
}

const AprovationDialog: React.FC<AprovationDialogProps> = ({ open, onClose, data }) => {
  const userData = data?.user || {
    name: 'Ana Rodriguez',
    avatar: '/api/placeholder/64/64',
    email: 'ana.rodriguez@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main St, Ciudad',
    joinDate: '15 Marzo 2023'
  }

  const serviceData: ServiceTypeWithAction[] = data?.services || [
    { id: 1, service: 'Diseño A', duration: '2 horas', price: '150.00', date: '2024-01-15', status: 'Pendiente' },
    { id: 2, service: 'Diseño B', duration: '1.5 horas', price: '120.00', date: '2024-01-16', status: 'Pendiente' },
    { id: 3, service: 'Desarrollo', duration: '3 horas', price: '200.00', date: '2024-01-17', status: 'Pendiente' },
    { id: 4, service: 'Consultoría', duration: '1 hora', price: '80.00', date: '2024-01-18', status: 'Pendiente' },
    { id: 5, service: 'Revisión', duration: '0.5 horas', price: '40.00', date: '2024-01-19', status: 'Pendiente' }
  ]

  const handleApprove = () => {
    // Lógica de aprobación
    onClose()
  }

  const handleReject = () => {
    // Lógica de rechazo
    onClose()
  }

  const total = serviceData.reduce((sum, service) => sum + parseFloat(service.price), 0)

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', pb: 2 }}>
        <Typography variant="h6" sx={{ flex: 1, textAlign: 'center' }}>Aprobación Servicio</Typography>
        <DialogCloseButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
          <CloseIcon />
        </DialogCloseButton>
      </DialogTitle>
      <DialogContent>
        {/* User Info Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Avatar
            sx={{ width: 80, height: 80, mr: 3 }}
            src={userData.avatar}
            alt={userData.name}
          />
          <Grid container spacing={2} sx={{ flexGrow: 1 }}>
            <Grid item xs={12} md={3}>
              <Typography variant="subtitle2" color="textSecondary">Nombre Completo</Typography>
              <Typography variant="body1">{userData.name}</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="subtitle2" color="textSecondary">Correo</Typography>
              <Typography variant="body1">{userData.email}</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="subtitle2" color="textSecondary">Teléfono</Typography>
              <Typography variant="body1">{userData.phone}</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="subtitle2" color="textSecondary">Dirección</Typography>
              <Typography variant="body1">{userData.address}</Typography>
            </Grid>
          </Grid>
        </Box>
        {/* Services Table */}
        <Box sx={{ bgcolor: 'grey.50', borderRadius: 2, p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Servicios Solicitados</Typography>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ACTIVIDAD</TableCell>
                  <TableCell>DURACIÓN</TableCell>
                  <TableCell>PRECIO</TableCell>
                  <TableCell>FECHA</TableCell>
                  <TableCell>ESTADO</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {serviceData.map(service => (
                  <TableRow key={service.id}>
                    <TableCell>{service.service}</TableCell>
                    <TableCell>{service.duration}</TableCell>
                    <TableCell>${parseFloat(service.price).toFixed(2)}</TableCell>
                    <TableCell>{service.date}</TableCell>
                    <TableCell>
                      <Box sx={{ px: 1.5, py: 0.5, bgcolor: 'warning.light', color: 'warning.dark', borderRadius: 2, display: 'inline-block', fontSize: 12 }}>
                        {service.status}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" color="textSecondary">Total</Typography>
              <Typography variant="h6" color="text.primary">${total.toFixed(2)}</Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ bgcolor: 'grey.50', p: 3, pt: 2 }}>
        <Button onClick={onClose} variant="outlined">Cancelar</Button>
        <Button onClick={handleReject} variant="contained" color="error">Rechazar</Button>
        <Button onClick={handleApprove} variant="contained" color="primary">Aprobar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default AprovationDialog