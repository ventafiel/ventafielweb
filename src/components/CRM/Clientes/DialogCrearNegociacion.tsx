'use client'

import { useEffect, useState } from 'react'

import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

import { valibotResolver } from '@hookform/resolvers/valibot'
import { es } from 'date-fns/locale'
import { Controller, useForm } from 'react-hook-form'
import Swal from 'sweetalert2'
import { nonEmpty, object, pipe, regex, string, trim } from 'valibot'
import type { InferInput } from 'valibot'

import CustomTextField from '@core/components/mui/TextField'
import {
  NegotiationDrawerFooter,
  NegotiationDrawerHeader,
  NegotiationFieldIcon,
  NegotiationSection,
  negotiationDrawerContentSx,
  negotiationDrawerSx
} from '@/components/Negotiations/NegotiationDrawerParts'
import {
  AddNewNegotiation,
  GetCurrenciesToSelect,
  GetDeaslsTypesToSelect,
  GetPlansVentafielToSelect,
  GetProductsToSelect,
  GetUserIDBySeller
} from '@/libs/CRMApi/NegotiationsRequests'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import type {
  CurrencySelector,
  NegotiationClient,
  PlansVentafielSelector,
  ProductSelector,
  ServiceTypeSelector
} from '@/types/apps/CRM/Negotiations/NegotiationsTypes'

type Props = {
  open: boolean
  onClose: () => void
  OnCreatedSuccessfull: () => void
  prospect: NegotiationClient
}

const schema = object({
  description: pipe(string(), trim(), nonEmpty('La descripción de la negociación es requerida')),
  quantity: pipe(string(), regex(/^[1-9]\d*$/, 'La cantidad de transacciones debe ser mayor a cero'))
})

type FormData = InferInput<typeof schema>

const DialogCrearNegociacion = ({ open, onClose, OnCreatedSuccessfull, prospect }: Props) => {
  const [date, setDate] = useState(new Date())
  const [contractSelected, setContractSelected] = useState(1)
  const [planSelected, setPlanSelected] = useState<string | number>(0)
  const [plans, setPlans] = useState<PlansVentafielSelector[]>([])
  const [products, setProducts] = useState<ProductSelector[]>([])
  const [serviceTypes, setServiceTypes] = useState<ServiceTypeSelector[]>([])
  const [currencies, setCurrencies] = useState<CurrencySelector[]>([])
  const [sellerId, setSellerId] = useState<string>("0")
  const [userMagynet, setUserMagynet] = useState(0)
  const [saveError, setSaveError] = useState('')
  const [successDescription, setSuccessDescription] = useState<string | null>(null)

  const productSelected = 28
  const serviceTypeSelected = 1
  const currencySelected = 3
  const customerServiceSelected = 0

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormData>({
    defaultValues: { description: '', quantity: '0' },
    resolver: valibotResolver(schema)
  })

  useEffect(() => {
    GetProductsToSelect()
      .then((items: ProductSelector[]) => setProducts(items))
      .catch((error: unknown) => console.error('Error fetching products:', error))
    GetDeaslsTypesToSelect()
      .then((items: ServiceTypeSelector[]) => setServiceTypes(items))
      .catch((error: unknown) => console.error('Error fetching service types:', error))
    GetCurrenciesToSelect()
      .then((items: CurrencySelector[]) => setCurrencies(items))
      .catch((error: unknown) => console.error('Error fetching currencies:', error))
    GetPlansVentafielToSelect()
      .then((items: PlansVentafielSelector[]) => setPlans(items))
      .catch((error: unknown) => console.error('Error fetching plans:', error))

    try {
      const storedUser = JSON.parse(localStorage.getItem('Values') || '{}')

      if (storedUser?.sellerId != null) {
        setSellerId(storedUser.sellerId)
        GetUserIDBySeller(storedUser.sellerId)
          .then((id: number) => setUserMagynet(Number(id)))
          .catch((error: unknown) => console.error('Error fetching user ID:', error))
      }
    } catch (error) {
      console.error('Error reading the current user:', error)
    }
  }, [])

  const handleClose = () => {
    reset({ description: '', quantity: '0' })
    setDate(new Date())
    setContractSelected(1)
    setPlanSelected(0)
    setSaveError('')
    onClose()
  }

  const handleSave = async (data: FormData) => {
    setSaveError('')

    try {
      await AddNewNegotiation({
        CurrencyID: currencySelected,
        Amount: planSelected,
        Name: data.description,
        ContactDocument: prospect.ClienteId ? prospect.ClienteId : prospect.contactCode,
        ProductID: productSelected,
        ContactName: prospect.contactName,
        UnitPrice: planSelected,
        CompanyID: 'TB',
        DealsTypeID: serviceTypeSelected,
        PhaseID: 1,
        CustomerCode: prospect.clientCode,
        CustomerServiceId: customerServiceSelected,
        ContractTimeID: contractSelected,
        Quantity: Number(data.quantity),
        FinalDate: date,
        CreatedBy: userMagynet,
        SellerID: sellerId,
        ResponsibleID: sellerId,
        UpdatedBy: userMagynet
      })

      setSuccessDescription(data.description)
      OnCreatedSuccessfull();
      handleClose()
    } catch (error) {
      console.error('Error creating negotiation:', error)
      setSaveError('No se pudo crear la negociación. Inténtalo de nuevo.')
    }
  }

  const hasProduct = products.some(item => String(item.productCode) === String(productSelected))
  const hasServiceType = serviceTypes.some(item => String(item.serviceTypeCode) === String(serviceTypeSelected))
  const hasCurrency = currencies.some(item => String(item.currencyCode) === String(currencySelected))

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      ModalProps={{ keepMounted: true }}
      PaperProps={{ 'aria-labelledby': 'crear-negociacion-cliente-title' }}
      SlideProps={{
        onExited: () => {
          if (!successDescription) return

          setSuccessDescription(null)
          void Swal.fire({
            icon: 'success',
            title: 'Negociación creada',
            text: 'Se ha creado la negociación ' + successDescription + ' con éxito',
            confirmButtonText: 'Aceptar'
          })
        }
      }}
      onClose={() => {
        if (!isSubmitting) handleClose()
      }}
      sx={negotiationDrawerSx}
    >
      <Box
        component='form'
        noValidate
        onSubmit={handleSubmit(handleSave)}
        sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}
      >
        <NegotiationDrawerHeader
          title='Crear Negociación de Cliente'
          titleId='crear-negociacion-cliente-title'
          subtitle='Registra una nueva oportunidad de venta'
          onClose={handleClose}
          disabled={isSubmitting}
        />

        <Box sx={negotiationDrawerContentSx}>
          <NegotiationSection title='Cliente y Contacto' icon='user' color='primary'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Cliente'
                  value={prospect.ClienteId}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='building' /> }}
                >
                  <MenuItem value={prospect.ClienteId}>{prospect.ClienteName}</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Contacto'
                  value={prospect.contactCode}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='user' /> }}
                >
                  <MenuItem value={prospect.contactCode}>{prospect.contactName}</MenuItem>
                </CustomTextField>
              </Grid>
            </Grid>
          </NegotiationSection>

          <NegotiationSection title='Detalle de la Negociación' icon='tag' color='info'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Controller
                  name='description'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      required
                      label='Descripción'
                      placeholder='Nombre de la negociación'
                      error={!!errors.description}
                      helperText={errors.description?.message}
                      InputProps={{ startAdornment: <NegotiationFieldIcon icon='tag' /> }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Tipo de servicio'
                  value={hasServiceType ? serviceTypeSelected : ''}
                  SelectProps={{ displayEmpty: true }}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='apps' /> }}
                >
                  <MenuItem value=''>No disponible</MenuItem>
                  {serviceTypes.map(item => (
                    <MenuItem key={item.serviceTypeCode} value={item.serviceTypeCode}>{item.serviceTypeName}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Producto'
                  value={hasProduct ? productSelected : ''}
                  SelectProps={{ displayEmpty: true }}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='package' /> }}
                >
                  <MenuItem value=''>No disponible</MenuItem>
                  {products.map(product => (
                    <MenuItem key={product.productCode} value={product.productCode}>{product.producName}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
            </Grid>
          </NegotiationSection>

          <NegotiationSection title='Plan y Condiciones' icon='stack-2' color='success'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  select
                  fullWidth
                  label='Plan'
                  value={planSelected}
                  onChange={event => setPlanSelected(event.target.value)}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='stack-2' /> }}
                >
                  <MenuItem value={0}>Todos los Planes</MenuItem>
                  {plans.map(plan => (
                    <MenuItem value={plan.planPrice} key={plan.planCode}>{plan.planNames}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  select
                  fullWidth
                  required
                  label='Contrato'
                  value={contractSelected}
                  onChange={event => setContractSelected(Number(event.target.value))}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='file-text' /> }}
                >
                  {[1, 2, 3, 4, 5, 6].map(id => (
                    <MenuItem value={id} key={id}>{id === 1 ? 'A 1 año' : 'A ' + id + ' años'}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Moneda'
                  value={hasCurrency ? currencySelected : ''}
                  SelectProps={{ displayEmpty: true }}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='currency-dollar' /> }}
                >
                  <MenuItem value=''>No disponible</MenuItem>
                  {currencies.map(currency => (
                    <MenuItem key={currency.currencyCode} value={currency.currencyCode}>{currency.currencyName}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  disabled
                  fullWidth
                  label='Total'
                  value={planSelected}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='currency-dollar' /> }}
                />
              </Grid>
            </Grid>
          </NegotiationSection>

          <NegotiationSection title='Volumen y Operación' icon='building-store' color='warning'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name='quantity'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      required
                      type='number'
                      label='Cantidad de transacciones'
                      error={!!errors.quantity}
                      helperText={errors.quantity?.message}
                      inputProps={{ min: 1, step: 1 }}
                      InputProps={{ startAdornment: <NegotiationFieldIcon icon='chart-line' /> }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Cantidad de sucursales'
                  value='No disponible'
                  InputProps={{ readOnly: true, startAdornment: <NegotiationFieldIcon icon='building-store' /> }}
                />
              </Grid>
            </Grid>
          </NegotiationSection>

          <NegotiationSection title='Equipo comercial' icon='users' color='info'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Vendedor'
                  value={prospect.salesPersonName || 'No disponible'}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='user' /> }}
                >
                  <MenuItem value={prospect.salesPersonName || 'No disponible'}>{prospect.salesPersonName || 'No disponible'}</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Servicio al Cliente'
                  value={prospect.customerService || 'No disponible'}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='headset' /> }}
                >
                  <MenuItem value={prospect.customerService || 'No disponible'}>{prospect.customerService || 'No disponible'}</MenuItem>
                </CustomTextField>
              </Grid>
            </Grid>
          </NegotiationSection>

          <NegotiationSection title='Fecha de cierre' icon='calendar-event' color='primary'>
            <AppReactDatepicker
              selected={date}
              id='negociacion-cliente-close-date'
              onChange={(selectedDate: Date | null) => {
                if (selectedDate) setDate(selectedDate)
              }}
              locale={es}
              dateFormat="d 'de' MMMM 'de' yyyy"
              customInput={
                <CustomTextField
                  required
                  fullWidth
                  label='Fecha de cierre'
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='calendar-event' /> }}
                />
              }
            />
          </NegotiationSection>

          {saveError && <Typography color='error' role='alert' variant='body2'>{saveError}</Typography>}
        </Box>

        <NegotiationDrawerFooter onClose={handleClose} isSubmitting={isSubmitting} />
      </Box>
    </Drawer>
  )
}

export default DialogCrearNegociacion
