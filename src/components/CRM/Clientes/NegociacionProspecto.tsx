'use client'

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import HandshakeOutlined from '@mui/icons-material/HandshakeOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

import { valibotResolver } from '@hookform/resolvers/valibot'
import { es } from 'date-fns/locale'
import { Controller, useForm } from 'react-hook-form'
import Swal from 'sweetalert2'
import { nonEmpty, object, pipe, regex, string, trim } from 'valibot'
import type { InferInput } from 'valibot'

import CustomTextField from '@core/components/mui/TextField'
import { negotiationDrawerSx } from '@/components/Negotiations/NegotiationDrawerParts'
import styles from '@/components/Negotiations/NegotiationAlerts.module.css'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import {
  AddNewNegotiation,
  GetCurrenciesToSelect,
  GetDeaslsTypesToSelect,
  GetPlansVentafielToSelect,
  GetUserIDBySeller
} from '@/libs/CRMApi/NegotiationsRequests'
import type {
  CurrencySelector,
  NegotiationProspect,
  PlansVentafielSelector,
  ServiceTypeSelector
} from '@/types/apps/CRM/Negotiations/NegotiationsTypes'

type NegociacionProspectoProps = {
  open: boolean
  onClose: () => void
  OnCreatedSuccessfull: () => void
  prospect: NegotiationProspect

}

type SectionProps = {
  title: string
  icon: string
  color: 'primary' | 'info' | 'success' | 'warning'
  trailing?: ReactNode
  children: ReactNode
}

const schema = object({
  description: pipe(string(), trim(), nonEmpty('La descripción de la negociación es requerida')),
  quantity: pipe(string(), regex(/^[1-9]\d*$/, 'La cantidad de transacciones debe ser mayor a cero'))
})

type FormData = InferInput<typeof schema>

const Section = ({ title, icon, color, trailing, children }: SectionProps) => (
  <Box
    component='section'
    sx={{
      border: '1px solid',
      borderColor: 'var(--mui-palette-' + color + '-lightOpacity)',
      borderRadius: 2,
      bgcolor: 'var(--mui-palette-' + color + '-lighterOpacity)'
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 3,
        py: 1,
        borderRadius: 'inherit',
        borderEndStartRadius: 0,
        borderEndEndRadius: 0,
        bgcolor: 'var(--mui-palette-' + color + '-lightOpacity)'
      }}
    >
      <Box
        component='i'
        className={'tabler-' + icon}
        aria-hidden='true'
        sx={{ color: 'var(--mui-palette-' + color + '-main)', fontSize: '1.3rem', flexShrink: 0 }}
      />
      <Typography variant='subtitle1' sx={{ color: 'text.primary', fontWeight: 700, lineHeight: 1.3 }}>
        {title}
      </Typography>
      {trailing && (
        <Typography variant='body2' sx={{ color: 'text.secondary', marginInlineStart: 'auto', whiteSpace: 'nowrap' }}>
          {trailing}
        </Typography>
      )}
    </Box>
    <Box sx={{ px: 3, py: 1.5 }}>{children}</Box>
  </Box>
)

const FieldIcon = ({ icon }: { icon: string }) => (
  <InputAdornment position='start'>
    <i className={'tabler-' + icon} aria-hidden='true' />
  </InputAdornment>
)

const NegociacionProspecto = ({ open, onClose,OnCreatedSuccessfull, prospect }: NegociacionProspectoProps) => {
  const [date, setDate] = useState<Date>(new Date())
  const [contractSelected, setContractSelected] = useState(1)
  const [planSelected, setPlanSelected] = useState<string | number>(0)
  const [plans, setPlans] = useState<PlansVentafielSelector[]>([])
  const [serviceTypes, setServiceTypes] = useState<ServiceTypeSelector[]>([])
  const [currencies, setCurrencies] = useState<CurrencySelector[]>([])
  const [userMagynet, setUserMagynet] = useState(0)
  const [saveError, setSaveError] = useState('')
  const [successDescription, setSuccessDescription] = useState<string | null>(null)

  // These values are fixed by the existing prospect-negotiation flow.
  const serviceTypeSelected = 1
  const currencySelected = 3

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
        Comment: '',
        Name: data.description,
        Probability: 0,
        InitialDate: new Date(),
        ContactDocument: prospect.prospectId ? prospect.prospectId : prospect.contactCode,
        ContactName: prospect.contactName,
        UnitPrice: planSelected,
        CompanyID: 'TB',
        DealsTypeID: serviceTypeSelected,
        PhaseID: 1,
        CustomerCode: null,
        ContractTimeID: contractSelected,
        Quantity: Number(data.quantity),
        FinalDate: date,
        CreatedBy: userMagynet,
        ProductID: 28,
        SellerId: prospect.sellerId,
        SupportSellerId: null,
        CustomerServiceId: prospect.customServiceCode,
        ResponsibleID: userMagynet,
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

  const hasServiceType = serviceTypes.some(item => String(item.serviceTypeCode) === String(serviceTypeSelected))
  const hasCurrency = currencies.some(item => String(item.currencyCode) === String(currencySelected))

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      ModalProps={{ keepMounted: false }}
      PaperProps={{ 'aria-labelledby': 'crear-negociacion-title' }}
      SlideProps={{
        onExited: () => {
          if (!successDescription) return

          setSuccessDescription(null)
          void Swal.fire({
            icon: 'success',
            customClass: { container: styles.negotiationAlertContainer },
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
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            px: { xs: 4, sm: 6 },
            py: 3,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              flexShrink: 0,
              borderRadius: 2,
              color: 'primary.main',
              bgcolor: 'var(--mui-palette-primary-lightOpacity)'
            }}
          >
            <HandshakeOutlined aria-hidden='true' />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography id='crear-negociacion-title' variant='h5' sx={{ fontWeight: 700 }}>
              Crear Negociación de Prospecto
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Registra una nueva oportunidad de venta
            </Typography>
          </Box>
          <IconButton aria-label='Cerrar' onClick={handleClose} disabled={isSubmitting} size='small'>
            <i className='tabler-x text-2xl' aria-hidden='true' />
          </IconButton>
        </Box>

        <Box
          sx={{
            flex: '1 1 auto',
            minHeight: 0,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            px: { xs: 4, sm: 6 },
            py: 3,
            '& .MuiInputBase-root:not(.Mui-disabled)': {
              backgroundColor: 'var(--mui-palette-background-paper) !important'
            },
            '& .MuiInputBase-input.Mui-disabled': {
              WebkitTextFillColor: 'var(--mui-palette-text-secondary)'
            },
            '& .MuiInputLabel-root.Mui-disabled': {
              color: 'var(--mui-palette-text-secondary)'
            }
          }}
        >
          <Section title='Prospecto y Contacto' icon='user' color='primary'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Prospecto'
                  value={prospect.contactCode}
                  InputProps={{ startAdornment: <FieldIcon icon='building' /> }}
                >
                  <MenuItem value={prospect.contactCode}>{prospect.prospectName || prospect.contactName}</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Contacto'
                  value={prospect.contactCode}
                  InputProps={{ startAdornment: <FieldIcon icon='user' /> }}
                >
                  <MenuItem value={prospect.contactCode}>{prospect.contactName}</MenuItem>
                </CustomTextField>
              </Grid>
            </Grid>
          </Section>

          <Section title='Detalle de la Negociación' icon='tag' color='info'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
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
                      InputProps={{ startAdornment: <FieldIcon icon='tag' /> }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Tipo de servicio'
                  value={hasServiceType ? serviceTypeSelected : ''}
                  SelectProps={{ displayEmpty: true }}
                  InputProps={{ startAdornment: <FieldIcon icon='apps' /> }}
                >
                  <MenuItem value=''>No disponible</MenuItem>
                  {serviceTypes.map(item => (
                    <MenuItem key={item.serviceTypeCode} value={item.serviceTypeCode}>
                      {item.serviceTypeName}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
            </Grid>
          </Section>

          <Section title='Plan y Condiciones' icon='stack-2' color='success' trailing={'Total: ' + planSelected}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <CustomTextField
                  select
                  fullWidth
                  label='Plan'
                  value={planSelected}
                  onChange={event => setPlanSelected(event.target.value)}
                  InputProps={{ startAdornment: <FieldIcon icon='stack-2' /> }}
                >
                  <MenuItem value={0}>Todos los Planes</MenuItem>
                  {plans.map(plan => (
                    <MenuItem value={plan.planPrice} key={plan.planCode}>
                      {plan.planNames}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField
                  select
                  fullWidth
                  required
                  label='Contrato'
                  value={contractSelected}
                  onChange={event => setContractSelected(Number(event.target.value))}
                  InputProps={{ startAdornment: <FieldIcon icon='file-text' /> }}
                >
                  {[1, 2, 3, 4, 5, 6].map(id => (
                    <MenuItem value={id} key={id}>
                      {id === 1 ? 'A 1 año' : 'A ' + id + ' años'}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField
                  select
                  disabled
                  fullWidth
                  label='Moneda'
                  value={hasCurrency ? currencySelected : ''}
                  SelectProps={{ displayEmpty: true }}
                  InputProps={{ startAdornment: <FieldIcon icon='currency-dollar' /> }}
                >
                  <MenuItem value=''>No disponible</MenuItem>
                  {currencies.map(currency => (
                    <MenuItem key={currency.currencyCode} value={currency.currencyCode}>
                      {currency.currencyName}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
            </Grid>
          </Section>

          <Section title='Volumen y Operación' icon='building-store' color='warning'>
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
                      InputProps={{ startAdornment: <FieldIcon icon='chart-line' /> }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Cantidad de sucursales'
                  value={prospect.sucursalesAmount ?? 'No disponible'}
                  helperText='Dato registrado en el prospecto'
                  InputProps={{ readOnly: true, startAdornment: <FieldIcon icon='building-store' /> }}
                />
              </Grid>
            </Grid>
          </Section>

          <Section title='Fecha de cierre' icon='calendar-event' color='primary'>
            <AppReactDatepicker
              selected={date}
              id='negotiation-close-date'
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
                  InputProps={{ startAdornment: <FieldIcon icon='calendar-event' /> }}
                />
              }
            />
          </Section>

          {saveError && (
            <Typography color='error' role='alert' variant='body2'>
              {saveError}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 3,
            px: { xs: 4, sm: 6 },
            py: 3,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Button variant='tonal' color='secondary' type='button' onClick={handleClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            variant='contained'
            color='primary'
            type='submit'
            disabled={isSubmitting}
            startIcon={<i className='tabler-check' aria-hidden='true' />}
          >
            {isSubmitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </Box>
      </Box>
    </Drawer>
  )
}

export default NegociacionProspecto
