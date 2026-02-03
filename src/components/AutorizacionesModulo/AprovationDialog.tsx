import React, { useState, useEffect } from 'react'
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
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import CheckIcon from '@mui/icons-material/Check'
import XIcon from '@mui/icons-material/X'
import CustomTextField from '@/@core/components/mui/TextField'
import CircularProgress from '@mui/material/CircularProgress'
import OptionMenu from '@/@core/components/option-menu'
import { GetResumenSolicitudesMedicas, AprobarTodasSolicitudesMedicas, RechazarTodasSolicitudesMedicas, updateMontoSeguroSolicitud, aprobarSolicitudMedica, rechazarSolicitudMedica } from '@/libs/Autorizaciones/AutorizacionesApi'
import { NotificationSendUser } from '@/libs/Notifications/NotificationMain'

// Tipos para los datos
export type ResumenSolicitudType = {
  solicitudMedica: number
  nombreSolicitud: string
  fecha: string
  precio: number
  montoSeguro: number
  diferencia: number
}

interface AprovationDialogProps {
  open: boolean
  onClose: () => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pacienteId?: number
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
}

const AprovationDialog: React.FC<AprovationDialogProps> = ({ open, onClose, pacienteId, data }) => {
  const [serviceData, setServiceData] = useState<ResumenSolicitudType[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingAction, setLoadingAction] = useState(false)
  const [editingCell, setEditingCell] = useState<number | null>(null)
  const [editingValue, setEditingValue] = useState<string>('')
  const [savingCell, setSavingCell] = useState<number | null>(null)
  const [approvingSolicitud, setApprovingSolicitud] = useState<number | null>(null)
  const [rejectingSolicitud, setRejectingSolicitud] = useState<number | null>(null)

  // Función auxiliar para obtener IdProfile con diferentes variantes del nombre
  const getIdProfile = () => {
    if (!data) return undefined;

    return (data as any).IdProfile || (data as any).idProfile || (data as any).idPerfil || (data as any).IdPerfil;
  };

  // Debug: verificar qué campos tiene el data
  useEffect(() => {
    if (open && data) {
      console.log('AprovationDialog - Datos del paciente recibidos:', data);
      console.log('AprovationDialog - IdProfile obtenido:', getIdProfile());
      console.log('AprovationDialog - Todos los campos disponibles:', Object.keys(data));
    }
  }, [open, data]);

  useEffect(() => {
    if (open && pacienteId) {
      loadResumenSolicitudes()
    }
  }, [open, pacienteId])

  const loadResumenSolicitudes = async () => {
    if (!pacienteId) return

    setLoading(true)

    try {
      const response = await GetResumenSolicitudesMedicas(pacienteId)

      setServiceData(response || [])
    } catch (error) {
      setServiceData([])
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!pacienteId) {
      alert('Error: No se encontró el ID del paciente')

      return
    }

    setLoadingAction(true)

    try {
      const result = await AprobarTodasSolicitudesMedicas(pacienteId)

      if (result) {
        alert('Solicitudes aprobadas exitosamente')
        await loadResumenSolicitudes()
        onClose()
      } else {
        alert('Error al aprobar las solicitudes')
      }
    } catch (error) {
      alert('Error al aprobar las solicitudes')
    } finally {
      setLoadingAction(false)
    }
  }

  const handleReject = async () => {
    if (!pacienteId) {
      alert('Error: No se encontró el ID del paciente')

      return
    }

    setLoadingAction(true)

    try {
      const result = await RechazarTodasSolicitudesMedicas(pacienteId)

      if (result) {
        // Enviar notificación al usuario
        if (data?.IdProfile) {
          try {
            const values = localStorage.getItem('Values');
            const empresaId = values ? JSON.parse(values).empresaId : 0;

            await NotificationSendUser({
              empresaId: empresaId || 0,
              usuarioId: data.IdProfile,
              title: 'Solicitudes Rechazadas',
              body: 'Todas las solicitudes médicas pendientes han sido rechazadas',
              imageUrl: ''
            });
          } catch (error) {
            console.error('Error al enviar notificación:', error);
          }
        }

        alert('Solicitudes rechazadas exitosamente')
        await loadResumenSolicitudes()
        onClose()
      } else {
        alert('Error al rechazar las solicitudes')
      }
    } catch (error) {
      alert('Error al rechazar las solicitudes')
    } finally {
      setLoadingAction(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return `RD$${amount.toLocaleString('es-DO')}`
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)

    return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`
  }

  // Función para iniciar edición
  const handleStartEdit = (solicitudId: number, currentValue: number) => {
    setEditingCell(solicitudId)
    setEditingValue(currentValue?.toString() || '0')
  }

  // Función para cancelar edición
  const handleCancelEdit = () => {
    setEditingCell(null)
    setEditingValue('')
  }

  // Función para guardar cambios
  const handleSaveEdit = async (solicitudId: number) => {
    const numericValue = parseFloat(editingValue)

    if (isNaN(numericValue) || numericValue < 0) {
      alert('Por favor ingrese un monto válido')

      return
    }

    setSavingCell(solicitudId)

    try {
      await updateMontoSeguroSolicitud(solicitudId, numericValue)

      // Actualizar el dato local y recalcular diferencia
      setServiceData(prevData =>
        prevData.map(item => {
          if (item.solicitudMedica === solicitudId) {
            const nuevaDiferencia = (item.precio || 0) - numericValue


            return {
              ...item,
              montoSeguro: numericValue,
              diferencia: nuevaDiferencia
            }
          }


          return item
        })
      )

      setEditingCell(null)
      setEditingValue('')
    } catch (error) {
      alert('Error al actualizar el monto del seguro')
      console.error('Error al actualizar monto:', error)
    } finally {
      setSavingCell(null)
    }
  }

  // Función para aprobar una solicitud individual
  const handleApproveIndividual = async (solicitudId: number) => {
    setApprovingSolicitud(solicitudId)

    try {
      await aprobarSolicitudMedica(solicitudId)
      alert('Solicitud aprobada exitosamente')
      await loadResumenSolicitudes()
    } catch (error) {
      alert('Error al aprobar la solicitud')
      console.error('Error al aprobar solicitud:', error)
    } finally {
      setApprovingSolicitud(null)
    }
  }

  // Función para rechazar una solicitud individual
  const handleRejectIndividual = async (solicitudId: number) => {
    setRejectingSolicitud(solicitudId)

    try {
      await rechazarSolicitudMedica(solicitudId)

      // Obtener el nombre de la solicitud rechazada
      const solicitudRechazada = serviceData.find(s => s.solicitudMedica === solicitudId);
      const nombreSolicitud = solicitudRechazada?.nombreSolicitud || 'solicitud';

      // Enviar notificación al usuario
      const idProfile = getIdProfile();

      console.log('IdProfile para rechazar individual:', idProfile);

      if (idProfile) {

        try {
          const values = localStorage.getItem('Values');
          const empresaId = values ? JSON.parse(values).empresaId : 0;

          console.log('Enviando notificación con:', { empresaId, usuarioId: idProfile });

          await NotificationSendUser({
            empresaId: empresaId || 0,
            usuarioId: idProfile,
            title: 'Solicitud Rechazada',
            body: `La solicitud "${nombreSolicitud}" ha sido rechazada`,
            imageUrl: ''
          });

          console.log('Notificación enviada exitosamente');
        } catch (error) {
          console.error('Error al enviar notificación:', error);
        }
      } else {
        console.warn('No se envió notificación porque IdProfile es:', idProfile);
      }

      alert('Solicitud rechazada exitosamente')
      await loadResumenSolicitudes()
    } catch (error) {
      alert('Error al rechazar la solicitud')
      console.error('Error al rechazar solicitud:', error)
    } finally {
      setRejectingSolicitud(null)
    }
  }

  const totalPrice = serviceData.reduce((sum, service) => {
    const precio = typeof service.precio === 'number' && !isNaN(service.precio) ? service.precio : 0

    return sum + precio
  }, 0)

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pb: 0, pt: 4 }}>
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h4" sx={{ flex: 1, textAlign: 'center', fontWeight: 500 }}>Detalle de Cliente</Typography>
          <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 16 }}>
            ID #{data?.pacienteId || data?.Id || 'N/A'}
          </Typography>
          <IconButton onClick={onClose} sx={{ ml: 2 }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        {/* User Info Section - Copiado de DialogDetalleCliente */}
        <Grid container spacing={2} sx={{ justifyContent: 'left', alignItems: 'center', mb: 3, mt: 2 }}>
          {/* Foto */}
          <Grid item xs={12} md={2} sx={{ display: 'flex', justifyContent: 'center' }}>
            <Avatar
              sx={{ width: 170, height: 170, boxShadow: 2 }}
              src={data?.foto || undefined}
              alt={data?.nombres || 'Usuario'}
            >
              {!data?.foto && data?.nombres ? data.nombres.charAt(0).toUpperCase() : 'U'}
            </Avatar>
          </Grid>
          {/* Datos principales */}
          <Grid item xs={12} md={10}>
            <div className="flex gap-3 mb-4">
              <div
                className="rounded-full w-10 h-10 flex items-center justify-center"
                style={{ backgroundColor: '#28C76F29' }}
              >
                <i className="tabler-id" style={{ color: '#28C76F' }} />
              </div>
              <div
                className="rounded-full w-10 h-10 flex items-center justify-center"
                style={{ backgroundColor: '#00BAD129' }}
              >
                <i className="tabler-id-badge" style={{ color: '#00BAD1' }} />
              </div>
            </div>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Nombre</Typography>
                <CustomTextField value={data?.nombres || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Correo Electrónico</Typography>
                <CustomTextField value={data?.correo || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Teléfono</Typography>
                <CustomTextField value={data?.telefono || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Cédula (ID)</Typography>
                <CustomTextField value={data?.cedula || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>

              {/* Segunda fila: País, Estado, Ciudad, Aseguradora */}
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>País</Typography>
                <CustomTextField
                  value={data?.pais || "República Dominicana"}
                  size="small"
                  fullWidth
                  disabled
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 0.5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Estado</Typography>
                <CustomTextField
                  value={data?.estado || "Santo Domingo"}
                  size="small"
                  fullWidth
                  disabled
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 0.5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Ciudad</Typography>
                <CustomTextField
                  value={data?.ciudad || "Santo Domingo"}
                  size="small"
                  fullWidth
                  disabled
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 0.5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Aseguradora</Typography>
                <CustomTextField
                  value={data?.aseguradora || "Humano"}
                  size="small"
                  fullWidth
                  disabled
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 0.5 }}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        {/* Services Table */}
        <Box sx={{ bgcolor: 'grey.50', borderRadius: 2, p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Servicios Solicitados</Typography>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ACTION</TableCell>
                  <TableCell>SERVICIO</TableCell>
                  <TableCell>FECHA</TableCell>
                  <TableCell>PRECIO</TableCell>
                  <TableCell>MONTO SEGURO</TableCell>
                  <TableCell>DIFERENCIA</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : serviceData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="textSecondary">
                        No hay solicitudes médicas disponibles
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  serviceData.map((service, index) => (
                    <TableRow key={service.solicitudMedica || index}>
                      <TableCell>
                        {approvingSolicitud === service.solicitudMedica || rejectingSolicitud === service.solicitudMedica ? (
                          <CircularProgress size={20} />
                        ) : (
                          <OptionMenu
                            iconClassName='text-[22px] text-textSecondary'
                            options={[
                              {
                                text: 'Aprobar',
                                icon: 'tabler-check text-[22px]',
                                menuItemProps: {
                                  className: 'flex items-center gap-2 text-success',
                                  onClick: (e: React.MouseEvent) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    handleApproveIndividual(service.solicitudMedica)
                                  }
                                }
                              },
                              {
                                text: 'Rechazar',
                                icon: 'tabler-x text-[22px]',
                                menuItemProps: {
                                  className: 'flex items-center gap-2 text-error',
                                  onClick: (e: React.MouseEvent) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    handleRejectIndividual(service.solicitudMedica)
                                  }
                                }
                              }
                            ]}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Typography variant="body2">{service.nombreSolicitud || `Solicitud #${service.solicitudMedica}`}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{formatDate(service.fecha)}</TableCell>
                      <TableCell>{formatCurrency(service.precio || 0)}</TableCell>
                      <TableCell>
                        {savingCell === service.solicitudMedica ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CircularProgress size={16} />
                            <span>{formatCurrency(service.montoSeguro || 0)}</span>
                          </Box>
                        ) : editingCell === service.solicitudMedica ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <CustomTextField
                              type="number"
                              value={editingValue}
                              onChange={(e) => setEditingValue(e.target.value)}
                              size="small"
                              sx={{ width: 120 }}
                              inputProps={{
                                min: 0,
                                step: 0.01
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleSaveEdit(service.solicitudMedica)
                                } else if (e.key === 'Escape') {
                                  handleCancelEdit()
                                }
                              }}
                              autoFocus
                            />
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleSaveEdit(service.solicitudMedica)}
                              sx={{ p: 0.5 }}
                            >
                              <CheckIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={handleCancelEdit}
                              sx={{ p: 0.5 }}
                            >
                              <XIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ) : (
                          <Box
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                              '&:hover': {
                                backgroundColor: 'action.hover',
                                borderRadius: 1,
                                px: 1,
                                py: 0.5
                              }
                            }}
                            onClick={() => handleStartEdit(service.solicitudMedica, service.montoSeguro || 0)}
                            title="Haz clic para editar"
                          >
                            {formatCurrency(service.montoSeguro || 0)}
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>{formatCurrency(service.diferencia || 0)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" color="textSecondary">Total</Typography>
              <Typography variant="h6" color="text.primary">{formatCurrency(totalPrice)}</Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ bgcolor: 'grey.50', p: 3, pt: 2, justifyContent: 'space-between' }}>
        <Button onClick={onClose} variant="outlined" disabled={loadingAction}>Cancelar</Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            onClick={handleReject}
            variant="contained"
            color="error"
            disabled={loadingAction || serviceData.length === 0}
          >
            {loadingAction ? <CircularProgress size={20} /> : 'Rechazar'}
          </Button>
          <Button
            onClick={handleApprove}
            variant="contained"
            color="primary"
            disabled={loadingAction || serviceData.length === 0}
          >
            {loadingAction ? <CircularProgress size={20} /> : 'Aprobar'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default AprovationDialog
