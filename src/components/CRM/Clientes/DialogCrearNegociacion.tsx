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
  IconButton,
  Alert
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'
import CustomTextField from '@/@core/components/mui/TextField'
import {
  AddNewNegotiation,
  GetClientsToSelect,
  GetContactsToSelect,
  GetSellersToSelect,
  GetCustomerServicesToSelect,
  GetProductsToSelect,
  GetDeaslsTypesToSelect,
  GetCurrenciesToSelect,
  GetPlansVentafielToSelect
} from '@/libs/CRMApi/NegotiationsRequests'
import type { PlansVentafielSelector } from '@/types/apps/CRM/Negotiations/NegotiationsTypes'

interface ClientData {
  name?: string
  empresaId?: string
  email?: string
  customerCode?: string
  sellerId?: number
}

interface DialogCrearNegociacionProps {
  open: boolean
  onClose: () => void
  clientData?: ClientData
}

const DialogCrearNegociacion = ({ open, onClose, clientData }: DialogCrearNegociacionProps) => {
  const [formData, setFormData] = useState({
    descripcionNegociacion: '',
    producto: '',
    plan: '',
    cantidadTransacciones: 0,
    total: 0,
    cliente: '',
    contacto: '',
    contrato: '',
    vendedor: '',
    servicio: '',
    moneda: '',
    dueDate: dayjs().add(1, 'month'),
    servicioAlCliente: ''
  })

  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  // Estados para las opciones de los selects
  const [productos, setProductos] = useState<any[]>([])
  const [PlansVentafielForSelect, setPlansVentafielForSelect] = useState<PlansVentafielSelector[]>([]);
  const [clientes, setClientes] = useState<any[]>([])
  const [contactos, setContactos] = useState<any[]>([])
  const [vendedores, setVendedores] = useState<any[]>([])
  const [servicios, setServicios] = useState<any[]>([])
  const [monedas, setMonedas] = useState<any[]>([])
  const [serviciosCliente, setServiciosCliente] = useState<any[]>([])

  const contratos = ['a 1 año', 'a 2 años', 'a 3 años']

  // Cargar datos cuando se abre el dialog
  useEffect(() => {
    if (open) {
      loadSelectOptions()

      if (clientData) {
        setFormData(prev => ({
          ...prev,
          cliente: clientData.customerCode || '',
          vendedor: clientData.sellerId?.toString() || ''
        }))
      }
    }
  }, [open, clientData])

  const loadSelectOptions = async () => {
    try {
      const [
        productosData,
        planesData,
        clientesData,
        vendedoresData,
        serviciosData,
        monedasData,
        serviciosClienteData
      ] = await Promise.all([
        GetProductsToSelect(),
        GetPlansVentafielToSelect(),
        GetClientsToSelect(),
        GetSellersToSelect(),
        GetDeaslsTypesToSelect(),
        GetCurrenciesToSelect(),
        GetCustomerServicesToSelect()
      ])

      setProductos(productosData)
      setClientes(clientesData)
      setVendedores(vendedoresData)
      setServicios(serviciosData)
      setMonedas(monedasData)
      setServiciosCliente(serviciosClienteData)

      // Establecer valores por defecto si hay datos
      if (productosData.length > 0) {
        setFormData(prev => ({ ...prev, producto: productosData[0].value || productosData[0].productID }))
      }

      if (monedasData.length > 0) {
        setFormData(prev => ({ ...prev, moneda: monedasData[0].value || monedasData[0].currencyID }))
      }

      if (serviciosData.length > 0) {
        setFormData(prev => ({ ...prev, servicio: serviciosData[0].value || serviciosData[0].dealsTypeID }))
      }

      if (serviciosClienteData.length > 0) {
        setFormData(prev => ({ ...prev, servicioAlCliente: serviciosClienteData[0].value || serviciosClienteData[0].customerServiceID }))
      }

      if (planesData.length > 0) {
        setFormData(prev => ({ ...prev, plan: planesData[0].value || planesData[0].planID }))
      }

    } catch (error) {
      console.error('Error al cargar opciones:', error)
      setAlert({
        message: 'Error al cargar las opciones del formulario',
        severity: 'error'
      })
    }
  }

  useEffect(() => {
    GetPlansVentafielForSelect()
  }, [])

  const GetPlansVentafielForSelect = async () => {
    await GetPlansVentafielToSelect().then((resp: PlansVentafielSelector[]) => {

      setPlansVentafielForSelect(resp)
    })
  }

  // Cargar contactos cuando cambie el cliente
  useEffect(() => {
    if (formData.cliente && formData.cliente !== '') {
      loadContacts(formData.cliente)
    }
  }, [formData.cliente])

  const loadContacts = async (customerCode: string) => {
    try {
      const contactosData = await GetContactsToSelect(customerCode)

      setContactos(contactosData)
      
      if (contactosData.length > 0) {
        setFormData(prev => ({ ...prev, contacto: contactosData[0].value || contactosData[0].contactID }))
      }
    } catch (error) {
      console.error('Error al cargar contactos:', error)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleGuardar = async () => {
    // Validación básica
    if (!formData.descripcionNegociacion || !formData.cliente) {
      setAlert({
        message: 'Por favor complete los campos requeridos (Descripción, Cliente)',
        severity: 'error'
      })

      return
    }

    setLoading(true)
    
    try {
      // const valores = JSON.parse(localStorage.getItem('Values') || '{}')
      
      // Preparar el objeto para la API
      const negotiationObject = {
          Amount: 1,
  CompanyID: "TB",
  ContactCode: "",
  ContactDocument: "3067",
  ContactName: "JONATHAN MORA",
  ContractTimeID: 1,
  CreatedBy: 1370,
  CurrencyID: 3,
  CustomerCode: "CL000016",
  CustomerServiceId: 95,
  DealsTypeID: 1,
  FinalDate: "2025-08-28T04:00:00.000Z",
  Name: "prueba 201",
  PhaseID: 1,
  ProductID: 41,
  Quantity: 1,
  ResponsibleID: 1370,
  SellerID: 238,
  UnitPrice: 1,
  UpdatedBy: 1370
      }

      console.log('Enviando datos de negociación:', negotiationObject)
      
      const result = await AddNewNegotiation(negotiationObject)
      
      if (result) {
        setAlert({
          message: 'Negociación creada exitosamente',
          severity: 'success'
        })
        
        // Cerrar después de un delay para que el usuario vea el mensaje
        setTimeout(() => {
          onClose()
          resetForm()
        }, 2000)
      }
    } catch (error) {
      console.error('Error al crear negociación:', error)
      setAlert({
        message: 'Error al crear la negociación. Por favor intente nuevamente.',
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      descripcionNegociacion: '',
      producto: '',
      plan: '',
      cantidadTransacciones: 0,
      total: 0,
      cliente: '',
      contacto: '',
      contrato: '',
      vendedor: '',
      servicio: '',
      moneda: '',
      dueDate: dayjs().add(1, 'month'),
      servicioAlCliente: ''
    })
    setAlert(null)
  }

  const handleCancelar = () => {
    resetForm()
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
          {alert && (
            <Alert severity={alert.severity} sx={{ mb: 3 }}>
              {alert.message}
            </Alert>
          )}
          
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
                  <MenuItem key={option.productID || option.value} value={option.productID || option.value}>
                    {option.productName || option.label || option.text}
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
                 {
                    PlansVentafielForSelect?.map((plan) => (
                    <MenuItem value={plan?.planPrice} key={plan?.planCode}>
                        {plan?.planNames}
                    </MenuItem>
                    ))
                }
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
                  <MenuItem key={option.customerCode || option.value} value={option.customerCode || option.value}>
                    {option.customerName || option.label || option.text}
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
                  <MenuItem key={option.contactID || option.value} value={option.contactID || option.value}>
                    {option.contactName || option.label || option.text}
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
                  <MenuItem key={option.sellerId || option.value} value={option.sellerId || option.value}>
                    {option.sellerName || option.label || option.text}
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
                  <MenuItem key={option.dealsTypeID || option.value} value={option.dealsTypeID || option.value}>
                    {option.dealsTypeName || option.label || option.text}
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
                  <MenuItem key={option.currencyID || option.value} value={option.currencyID || option.value}>
                    {option.currencyName || option.label || option.text}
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
                  <MenuItem key={option.customerServiceID || option.value} value={option.customerServiceID || option.value}>
                    {option.customerServiceName || option.label || option.text}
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
