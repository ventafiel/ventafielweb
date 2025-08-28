'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  Button,
  Typography,
  MenuItem,
  Box,
  IconButton
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'
import CustomTextField from '@/@core/components/mui/TextField'

interface ClientData {
  name?: string
  empresaId?: string
  email?: string
}

interface DialogCrearNegociacionProps {
  open: boolean
  onClose: () => void
  clientData?: ClientData
}

const DialogCrearNegociacion = ({ open, onClose, clientData }: DialogCrearNegociacionProps) => {
  const [formData, setFormData] = useState({
    descripcionNegociacion: '',
    producto: 'VentaFiel',
    plan: 'Todos los Planes',
    cantidadTransacciones: 0,
    total: 0,
    cliente: 'Todos los Clientes',
    contacto: 'Todos los Contactos',
    contrato: 'a 1 año',
    vendedor: 'Todos los Vendedores',
    servicio: 'Venta de Servicio',
    moneda: 'US $',
    dueDate: dayjs().add(1, 'month'),
    servicioAlCliente: 'Todos los Servicios al Cliente'
  })

  const [loading, setLoading] = useState(false)

  // Opciones para los selects
  const productos = ['VentaFiel']
  const planes = ['Todos los Planes', 'Plan Básico', 'Plan Premium', 'Plan Enterprise']
  const clientes = ['Todos los Clientes']
  const contactos = ['Todos los Contactos']
  const contratos = ['a 1 año', 'a 2 años', 'a 3 años']
  const vendedores = ['Todos los Vendedores']
  const servicios = ['Venta de Servicio', 'Servicio de Soporte', 'Consultoría']
  const monedas = ['US $', 'EUR €', 'COP $']
  const serviciosCliente = ['Todos los Servicios al Cliente']

  useEffect(() => {
    if (clientData && open) {
      setFormData(prev => ({
        ...prev,
        cliente: clientData.name || 'Todos los Clientes'
      }))
    }
  }, [clientData, open])

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleGuardar = async () => {
    setLoading(true)
    
    try {
      // Aquí iría la lógica para guardar la negociación
      console.log('Datos de la negociación:', formData)
      
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      onClose()
    } catch (error) {
      console.error('Error al crear negociación:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelar = () => {
    setFormData({
      descripcionNegociacion: '',
      producto: 'VentaFiel',
      plan: 'Todos los Planes',
      cantidadTransacciones: 0,
      total: 0,
      cliente: 'Todos los Clientes',
      contacto: 'Todos los Contactos',
      contrato: 'a 1 año',
      vendedor: 'Todos los Vendedores',
      servicio: 'Venta de Servicio',
      moneda: 'US $',
      dueDate: dayjs().add(1, 'month'),
      servicioAlCliente: 'Todos los Servicios al Cliente'
    })
    onClose()
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog 
        open={open} 
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            minHeight: '600px'
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            pb: 2,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Typography variant="h5" component="div" sx={{ fontWeight: 600 }}>
            Crear Negociación
          </Typography>
          <IconButton 
            onClick={onClose}
            sx={{ 
              color: 'text.secondary',
              '&:hover': { 
                bgcolor: 'action.hover' 
              }
            }}
          >
            <i className='tabler-x' />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            {/* Primera fila */}
            <Grid item xs={12} md={6}>
              <CustomTextField
                fullWidth
                label="Descripcion de negociación"
                value={formData.descripcionNegociacion}
                onChange={(e) => handleInputChange('descripcionNegociacion', e.target.value)}
                placeholder="Ingrese la descripción"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <CustomTextField
                select
                fullWidth
                label="Producto"
                value={formData.producto}
                onChange={(e) => handleInputChange('producto', e.target.value)}
              >
                {productos.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            {/* Segunda fila */}
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label="Plan"
                value={formData.plan}
                onChange={(e) => handleInputChange('plan', e.target.value)}
              >
                {planes.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                fullWidth
                label="Cantidad de Transacciones"
                type="number"
                value={formData.cantidadTransacciones}
                onChange={(e) => handleInputChange('cantidadTransacciones', Number(e.target.value))}
                placeholder="0"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                fullWidth
                label="Total"
                type="number"
                value={formData.total}
                onChange={(e) => handleInputChange('total', Number(e.target.value))}
                placeholder="0"
              />
            </Grid>

            {/* Tercera fila */}
            <Grid item xs={12} md={6}>
              <CustomTextField
                select
                fullWidth
                label="Cliente"
                value={formData.cliente}
                onChange={(e) => handleInputChange('cliente', e.target.value)}
              >
                {clientes.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <CustomTextField
                select
                fullWidth
                label="Contacto"
                value={formData.contacto}
                onChange={(e) => handleInputChange('contacto', e.target.value)}
              >
                {contactos.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            {/* Cuarta fila */}
            <Grid item xs={12} md={6}>
              <CustomTextField
                select
                fullWidth
                label="Contrato"
                value={formData.contrato}
                onChange={(e) => handleInputChange('contrato', e.target.value)}
              >
                {contratos.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <CustomTextField
                select
                fullWidth
                label="Vendedor"
                value={formData.vendedor}
                onChange={(e) => handleInputChange('vendedor', e.target.value)}
              >
                {vendedores.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            {/* Quinta fila */}
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label="servicio"
                value={formData.servicio}
                onChange={(e) => handleInputChange('servicio', e.target.value)}
              >
                {servicios.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label="Moneda"
                value={formData.moneda}
                onChange={(e) => handleInputChange('moneda', e.target.value)}
              >
                {monedas.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <DatePicker
                label="Due Date"
                value={formData.dueDate}
                onChange={(newValue) => handleInputChange('dueDate', newValue)}
                format="DD MMMM, YYYY"
                sx={{ width: '100%' }}
              />
            </Grid>

            {/* Sexta fila */}
            <Grid item xs={12}>
              <CustomTextField
                select
                fullWidth
                label="Servicio al Cliente"
                value={formData.servicioAlCliente}
                onChange={(e) => handleInputChange('servicioAlCliente', e.target.value)}
              >
                {serviciosCliente.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>

          {/* Botones */}
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 4, pt: 2 }}>
            <Button 
              onClick={handleCancelar}
              variant='outlined' 
              size="large"
              sx={{ 
                minWidth: 120,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '16px'
              }}
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleGuardar}
              variant='contained' 
              size="large"
              disabled={loading}
              sx={{ 
                minWidth: 120,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '16px',
                background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)',
                },
                '&:disabled': {
                  background: '#ccc',
                }
              }}
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </LocalizationProvider>
  )
}

export default DialogCrearNegociacion
