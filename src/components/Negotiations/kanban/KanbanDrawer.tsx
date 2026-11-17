// React Imports
import { useCallback, useEffect, useState, useRef } from 'react'
import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'

// import type { ChangeEvent } from 'react'

// MUI Imports
import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';

// import Checkbox from '@mui/material/Checkbox'
// import ListItemText from '@mui/material/ListItemText'
// import Chip from '@mui/material/Chip'

// import Tooltip from '@mui/material/Tooltip'
// import InputAdornment from '@mui/material/InputAdornment'
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';

//import type { SelectChangeEvent } from '@mui/material/Select'

// Third-party Imports
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { es } from 'date-fns/locale'
import { /*description,*/ minLength, nonEmpty, object, pipe, string, number, minValue } from 'valibot'
import type { InferInput } from 'valibot'

// Type Imports
import type { ColumnType, TaskType, NegotiationType } from '@/types/apps/kanbanTypes'
import type { AppDispatch } from '@/redux-store'
import type {
  ClientsSlector, ProspectSelector, ContactsSelector,
  SellersSelector, CustomerServiceSelector, PlansVentafielSelector,
  ProductSelector, ServiceTypeSelector, CurrencySelector,
} from '@/types/apps/CRM/Negotiations/NegotiationsTypes'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'

// Slice Imports
// import { /*editTask,*/ deleteTask } from '@/redux-store/slices/kanban'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import {
  NegotiationDrawerFooter,
  NegotiationDrawerHeader,
  NegotiationFieldIcon,
  NegotiationSection,
  negotiationDrawerContentSx,
  negotiationDrawerSx
} from '@/components/Negotiations/NegotiationDrawerParts'

// import FiltroTipoPlan from '@/components/CRM/FiltroTipoPlan'
import {
  GetClientsToSelect, GetProspectsToSelect, GetContactsToSelect,
  GetCustomerServicesToSelect, GetProductsToSelect,
  GetDeaslsTypesToSelect, GetCurrenciesToSelect, GetPlansVentafielToSelect,
  AddNewNegotiation, UpdateNegotiation
} from '@/libs/CRMApi/NegotiationsRequests'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import Swal from 'sweetalert2'
import styles from '@/components/Negotiations/NegotiationAlerts.module.css'

// Data Imports
// import { chipColor } from './TaskCard'
// import select from '../../../@core/theme/overrides/select';
// import htmlToDraft from 'html-to-draftjs';
// import { HtmlContext } from 'next/dist/server/future/route-modules/app-page/vendored/contexts/entrypoints'

type KanbanDrawerProps = {
  drawerOpen: boolean
  dispatch: AppDispatch
  setDrawerOpen: (value: boolean) => void
  task: TaskType | undefined
  currentNegotiation: NegotiationType | undefined
  columns: ColumnType[]
  setColumns: (value: ColumnType[]) => void
  NegotiantionCreated: () => void
  whatsFor: string
  readOnly?: boolean
  loading?: boolean
}

type FormData = InferInput<typeof schema>



const schema = object({
  description: pipe(string(), nonEmpty('La descripción de la negociación es requerida'), minLength(1)),
  quantity: pipe(number(), minValue(1, 'La cantidad de transacciones es requerida')),
})

type SearchSelectProps = {
  label: string
  icon: string
  value: string | number
  onChange: (value: string) => void
  search: string
  onSearchChange: (value: string) => void
  allValue: string | number
  allLabel: string
  disabled?: boolean
  children: ReactNode
}

const SearchSelect = ({
  label,
  icon,
  value,
  onChange,
  search,
  onSearchChange,
  allValue,
  allLabel,
  disabled,
  children
}: SearchSelectProps) => (
  <CustomTextField
    select
    fullWidth
    label={label}
    value={value}
    onChange={event => onChange(event.target.value)}
    onInput={event => event.stopPropagation()}
    onKeyDown={event => event.stopPropagation()}
    onKeyDownCapture={event => event.stopPropagation()}
    onKeyUp={event => event.stopPropagation()}
    onKeyUpCapture={event => event.stopPropagation()}
    SelectProps={{ MenuProps: { disableAutoFocusItem: true } }}
    InputProps={{ startAdornment: <NegotiationFieldIcon icon={icon} /> }}
    disabled={disabled}
  >
    <MenuItem>
      <TextField
        autoFocus
        placeholder='Buscar...'
        size='small'
        fullWidth
        value={search}
        onChange={event => onSearchChange(event.target.value)}
        onClick={event => event.stopPropagation()}
        onMouseDown={event => event.stopPropagation()}
      />
    </MenuItem>
    <MenuItem value={allValue}>{allLabel}</MenuItem>
    {children}
  </CustomTextField>
)

const KanbanDrawer = (props: KanbanDrawerProps) => {
  // Props
  const { drawerOpen,/* dispatch,*/ setDrawerOpen, task, currentNegotiation, NegotiantionCreated, whatsFor, readOnly = false, loading = false /*columns, setColumns*/ } = props

  // States
  const [date, setDate] = useState<Date | undefined>(whatsFor === 'edit' ? task?.dueDate : undefined)
  const [saveError, setSaveError] = useState('')

  // const [badgeText, setBadgeText] = useState(task.badgeText || [])
  // const [fileName, setFileName] = useState<string>('')
  // const [comment, setComment] = useState<string>('')
  // const [typePlanFilter, setTypePlanFilter] = useState<number>(0);

  // const [Data, SetData] = useState<string>();
  const [clientsForSelect, setClientsForSelect] = useState<ClientsSlector[]>([]);
  const [clientSelected, setClientSelected] = useState<string>("Todos");
  const [ClientSearchTerm, setClientSearchTerm] = useState<string>('');
  const [prospectsForSelect, setProspectsForSelect] = useState<ProspectSelector[]>([]);
  const [prospectSelected, setProspectSelected] = useState<string>("Todos");
  const [prospectSearchTerm, setProspectSearchTerm] = useState<string>('');
  const [contactsForSelect, setContactsForSelect] = useState<ContactsSelector[]>([]);
  const [contactsSelected, setContactSelected] = useState<string>("Todos");
  const [ContactsSearchTerm, setContactsSearchTerm] = useState<string>('');
  const [contractsSelected, setContractSelected] = useState<number>(1);
  const [sellersForSelect, setSellersForSelect] = useState<SellersSelector[]>([]);
  const [SellersSelected, setSellersSelected] = useState<string>("Todos");
  const [sellerSearchTerm, setSellerSearchTerm] = useState<string>('');
  const [custServForSelect, setCustServForSelect] = useState<CustomerServiceSelector[]>([]);
  const [custServSelected, setCustServSelected] = useState<number>(0);
  const [custServSearchTerm, setCustServSearchTerm] = useState<string>("");
  const [productsForSelect, setProductsForSelect] = useState<ProductSelector[]>([]);
  const [productsSelected, ProductsServSelected] = useState<string | number>(28);

  // const [productsSearchTerm, ProductsServSearchTerm] = useState<string>('');
  const [serviceTypeForSelect, setServiceTypeForSelect] = useState<ServiceTypeSelector[]>([]);
  const [serviceTypeSelected, setServiceTypeSelected] = useState<string | number>(1);

  // const [serviceTypeSearchTerm, setServiceTypeSearchTerm] = useState<string>('');
  const [currencyForSelect, setCurrencyForSelect] = useState<CurrencySelector[]>([]);
  const [currencySelected, setCurrencySelected] = useState<string | number>(3);
  const [clientProspect, setClientProspect] = useState<boolean>(
    whatsFor === 'edit' ? currentNegotiation?.customerCode !== null : true
  );
  const [PlansVentafielForSelect, setPlansVentafielForSelect] = useState<PlansVentafielSelector[]>([]);
  const [planventafielSelected, setPlanventafielSelected] = useState<string | number>(0);

  // const [clientProspect, setClientProspect] = useState<boolean>(false);

  // const [currencySearchTerm, setCurrencySearchTerm] = useState<string>('');

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Hooks
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormData>({
    defaultValues: {
      description: whatsFor === 'edit' ? task?.description || '' : '',
      quantity: whatsFor === 'edit' ? currentNegotiation?.quantity || 0 : 0
    },
    resolver: valibotResolver(schema)
  })

  // Handle File Upload
  // const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
  //   const { files } = event.target

  //   if (files && files.length !== 0) {
  //     setFileName(files[0].name)
  //   }
  // }

  const resetDrawerFields = useCallback(() => {
    reset({ description: '', quantity: 0 })
    setDate(undefined)
    setClientProspect(true)
    setClientSelected('Todos')
    setProspectSelected('Todos')
    setContactSelected('Todos')
    setContractSelected(1)
    setSellersSelected('Todos')
    setCustServSelected(0)
    ProductsServSelected(28)
    setServiceTypeSelected(1)
    setCurrencySelected(3)
    setPlanventafielSelected(0)
    setClientSearchTerm('')
    setProspectSearchTerm('')
    setContactsSearchTerm('')
    setSellerSearchTerm('')
    setCustServSearchTerm('')
    setSaveError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [reset])

  useEffect(() => {
    if (!drawerOpen) resetDrawerFields()
  }, [drawerOpen, resetDrawerFields])

  // Close Drawer
  const handleClose = () => {
    resetDrawerFields()
    setDrawerOpen(false)
  }

  const updateTask = async (data: FormData) => {
    if (readOnly || loading || (whatsFor !== 'create' && (whatsFor !== 'edit' || !task))) return

    setSaveError('')

    const negotiation = {
        CurrencyID: currencySelected,
        Amount: planventafielSelected,
        Comment: "",
        Name: data.description,
        Probability: 0,
        InitialDate: new Date(),
        ContactDocument: (!clientProspect && prospectSelected) || (contactsSelected === "Todos" ? null : contactsSelected),
        ContactName: null,
        UnitPrice: planventafielSelected,
        CompanyID: 'TB',
        DealsTypeID: serviceTypeSelected,
        PhaseID: whatsFor === 'create' ? 1 : currentNegotiation?.phaseId,
        CustomerCode: clientProspect ? clientSelected : null,
        ContractTimeID: contractsSelected,
        Quantity: data.quantity,
        FinalDate: date ? new Date(date) : new Date(),
        CreatedBy: SellersSelected,
        ProductID: productsSelected,
        SellerId: SellersSelected,
        SupportSellerId: null,
        CustomerServiceId: custServSelected
    }

    try {
      if (whatsFor === 'create') {
        await AddNewNegotiation(negotiation)
      } else {
        await UpdateNegotiation({ ...negotiation, Id: task?.id })
      }
    } catch (error) {
      console.error('Error saving negotiation:', error)
      setSaveError('No se pudo guardar la negociación. Inténtalo de nuevo.')

      return
    }

    flushSync(() => NegotiantionCreated())
    void Swal.fire({
      icon: 'success',
      customClass: { container: styles.negotiationAlertContainer },
      title: whatsFor === 'create' ? 'Negociación creada' : 'Negociación editada',
      text: 'Se ha guardado la negociación ' + data.description + ' con éxito',
      confirmButtonText: 'Aceptar'
    })
    handleClose()
  }

  // Handle Reset
  // const handleReset = () => {
  //   setDrawerOpen(false)
  //   dispatch(deleteTask(task.id))

  //   const updatedColumns = columns.map(column => {
  //     return {
  //       ...column,
  //       taskIds: column.taskIds.filter(taskId => taskId !== task.id)
  //     }
  //   })

  //   setColumns(updatedColumns)
  // }

  const GetCustomersForSelect = async () => {
    await GetClientsToSelect().then((resp: ClientsSlector[]) => {

      setClientsForSelect(resp)
    })
  }

  const GetProspectsForSelect = async () => {
    await GetProspectsToSelect().then((resp: ProspectSelector[]) => {

      setProspectsForSelect(resp)
    })
  }

  const GetContactsForSelect = async (customerCode: string) => {

    await GetContactsToSelect(customerCode).then((resp: ContactsSelector[]) => {

      setContactsForSelect(resp)

    })
  }

  const GetSellersForSelect = async () => {
    const valor = JSON.parse(localStorage.getItem('Values')!)
    let supervisorParam: number | string = 0

    if (supervisorParam === 0 && valor.sellerId !== '4') {
      supervisorParam = valor.sellerId
    }

    await GetFilterVendedorBySupervisorId(supervisorParam).then((resp: SellerType[]) => {
      if (!Array.isArray(resp)) {
        setSellersForSelect([])

        return
      }

      const sellersMapped: SellersSelector[] = resp
        .filter((seller, index, self) => index === self.findIndex(item => item.usuarioid === seller.usuarioid))
        .map(seller => ({
          sellerCode: String(seller.sellerId).length === 1 ? `0${seller.sellerId}` : String(seller.sellerId),
          sellerName: seller.nombre,
          sellerPhoto: seller.foto || ''
        }))

      setSellersForSelect(sellersMapped)
    })
  }

  const GetCustomerServicesForSelect = async () => {
    await GetCustomerServicesToSelect().then((resp: CustomerServiceSelector[]) => {

      setCustServForSelect(resp)
    })
  }

  const GetProductsForSelect = async () => {
    await GetProductsToSelect().then((resp: ProductSelector[]) => {

      setProductsForSelect(resp)
    })
  }

  const GetDeaslsTypesForSelect = async () => {
    await GetDeaslsTypesToSelect().then((resp: ServiceTypeSelector[]) => {

      setServiceTypeForSelect(resp)
    })
  }

  const GetCurrenciesForSelect = async () => {
    await GetCurrenciesToSelect().then((resp: CurrencySelector[]) => {

      setCurrencyForSelect(resp)
    })
  }

  const GetPlansVentafielForSelect = async () => {
    await GetPlansVentafielToSelect().then((resp: PlansVentafielSelector[]) => {

      setPlansVentafielForSelect(resp)
    })
  }

  useEffect(() => {
    if (!drawerOpen || whatsFor !== "edit" || !currentNegotiation) {
      return
    }

    const hasCustomerCode =
      currentNegotiation.customerCode !== null &&
      currentNegotiation.customerCode !== undefined &&
      currentNegotiation.customerCode !== ""

    setClientProspect(hasCustomerCode)

    if (hasCustomerCode) {
      setClientSelected(currentNegotiation.customerCode || "Todos")
    } else {
      setProspectSelected(currentNegotiation.contactDocument || "")
    }

    setPlanventafielSelected(currentNegotiation.unitPrice || 0)
    setContactSelected(currentNegotiation.contactDocument || "")
    setSellersSelected(currentNegotiation.sellerId == null ? '' : String(currentNegotiation.sellerId).padStart(2, '0'))
    setCustServSelected(currentNegotiation.customerServiceExecContact || 0)
  }, [drawerOpen, whatsFor, currentNegotiation])

  useEffect(() => {
    GetCustomersForSelect();
    GetProspectsForSelect();
    GetSellersForSelect();
    GetCustomerServicesForSelect();
    GetProductsForSelect();
    GetDeaslsTypesForSelect();
    GetCurrenciesForSelect();
    GetPlansVentafielForSelect();
  }, [])

  useEffect(() => {
    GetContactsForSelect(clientSelected);
  }, [clientSelected])

  
  useEffect(() => {
    if (drawerOpen && whatsFor === 'edit' && task && currentNegotiation) {
      reset({
        description: task.description || '',
        quantity: currentNegotiation.quantity || 0
      })

      // setBadgeText(task.badgeText || [])
      setDate(task.dueDate)
    }
  }, [drawerOpen, whatsFor, task, currentNegotiation, reset])

  // const ValorData = (datos: number) => {
  //   setTypePlanFilter(datos);

  // }

  const OnClientSelected = (customerCode: string) => {

    setClientSelected(customerCode);
  }

  const OnProspectSelected = (customerCode: string) => {

    setProspectSelected(customerCode);
  }

  const OnContactSelected = (contactCode: string) => {

    setContactSelected(contactCode);
  }

  const OnSellerSelected = (sellerCode: string) => {

    setSellersSelected(sellerCode);
  }

  const OnContractSelected = (contractCode: number) => {

    setContractSelected(contractCode);
  }

  const OnCustServSelected = (custServCode: number) => {

    setCustServSelected(custServCode);
  }

  const OnPlanventafielSelected = (custServCode: string) => {

    setPlanventafielSelected(custServCode);
  }

  const filteredClientsForSelect = clientsForSelect.filter(option =>
    option?.customerName?.toLowerCase().includes(ClientSearchTerm.toLowerCase())
  );

  const filteredProspectsForSelect = prospectsForSelect.filter(option =>
    option?.prospectName?.toLowerCase().includes(prospectSearchTerm.toLowerCase())
  );

  const filteredContactsForSelect = contactsForSelect.filter(option =>
    option?.contactName?.toLowerCase().includes(ContactsSearchTerm.toLowerCase())
  );

  const filteredsellersForSelect = sellersForSelect.filter(option =>
    option?.sellerName?.toLowerCase().includes(sellerSearchTerm.toLowerCase())
  );

  const filteredCustServForSelect = custServForSelect.filter(option =>
    option?.customerServiceName?.toLowerCase().includes(custServSearchTerm.toLowerCase())
  );

  const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={22} />
  }

  const onSwitchChange = (value: boolean) => {

    setClientProspect(value);
  }

  return (
    <Drawer
      variant="temporary"
      open={drawerOpen}
      anchor='right'
      ModalProps={{ keepMounted: true }}
      PaperProps={{ 'aria-labelledby': 'kanban-negotiation-title' }}
      sx={negotiationDrawerSx}
      onClose={() => {
        if (!isSubmitting) handleClose()
      }}
    >
      {loading && (
        <Backdrop
          sx={{
            color: '#fff',
            zIndex: theme => theme.zIndex.drawer + 2,
            position: 'absolute',
            backgroundColor: 'rgba(0, 0, 0, 0.7)'
          }}
          open={loading}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <CircularProgress color='inherit' size={60} />
            <Typography variant='h6'>
              {readOnly ? 'Cargando negociación...' : 'Preparando edición...'}
            </Typography>
          </Box>
        </Backdrop>
      )}

      <Box
        component='form'
        noValidate
        onSubmit={handleSubmit(updateTask)}
        sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}
      >
        <NegotiationDrawerHeader
          title={readOnly ? 'Ver Negociación' : whatsFor === 'edit' ? 'Editar Negociación' : 'Crear Negociación'}
          titleId='kanban-negotiation-title'
          subtitle={readOnly ? 'Consulta los detalles de la negociación' : whatsFor === 'edit'
            ? 'Actualiza los detalles de la oportunidad de venta'
            : 'Registra una nueva oportunidad de venta'}
          onClose={handleClose}
          disabled={isSubmitting}
        />

        <Box sx={negotiationDrawerContentSx}>
          <NegotiationSection
            title={clientProspect ? 'Cliente y Contacto' : 'Prospecto y Contacto'}
            icon='user'
            color='primary'
            trailing={!readOnly && (
              <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                <Typography variant='body2'>Prospectos</Typography>
                <Switch
                  checked={clientProspect}
                  color='default'
                  size='small'
                  onChange={event => onSwitchChange(event.target.checked)}
                  inputProps={{ 'aria-label': 'Seleccionar cliente' }}
                />
                <Typography variant='body2'>Clientes</Typography>
              </Stack>
            )}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                {clientProspect ? (
                  <SearchSelect
                    label='Cliente'
                    icon='building'
                    value={clientSelected}
                    onChange={OnClientSelected}
                    search={ClientSearchTerm}
                    onSearchChange={setClientSearchTerm}
                    allValue='Todos'
                    allLabel='Todos los Clientes'
                    disabled={readOnly}
                  >
                    {filteredClientsForSelect.map(client => (
                      <MenuItem value={client.customerCode} key={client.customerCode}>{client.customerName}</MenuItem>
                    ))}
                  </SearchSelect>
                ) : (
                  <SearchSelect
                    label='Prospecto'
                    icon='building'
                    value={prospectSelected}
                    onChange={OnProspectSelected}
                    search={prospectSearchTerm}
                    onSearchChange={setProspectSearchTerm}
                    allValue='Todos'
                    allLabel='Todos los Prospectos'
                    disabled={readOnly}
                  >
                    {filteredProspectsForSelect.map(prospect => (
                      <MenuItem value={prospect.prospectCode} key={prospect.prospectCode}>{prospect.prospectName}</MenuItem>
                    ))}
                  </SearchSelect>
                )}
              </Grid>
              <Grid item xs={12} sm={6}>
                <SearchSelect
                  label='Contacto'
                  icon='user'
                  value={contactsSelected}
                  onChange={OnContactSelected}
                  search={ContactsSearchTerm}
                  onSearchChange={setContactsSearchTerm}
                  allValue='Todos'
                  allLabel='Todos los Contactos'
                  disabled={readOnly}
                >
                  {filteredContactsForSelect.map(contact => (
                    <MenuItem value={contact.contactCode} key={contact.contactCode}>{contact.contactName}</MenuItem>
                  ))}
                </SearchSelect>
              </Grid>
            </Grid>
          </NegotiationSection>

          <NegotiationSection title='Detalle de la Negociación' icon='tag' color='info'>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name='description'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      multiline
                      minRows={1}
                      required
                      label='Descripción de negociación'
                      error={Boolean(errors.description)}
                      helperText={errors.description?.message}
                      disabled={readOnly}
                      InputProps={{ startAdornment: <NegotiationFieldIcon icon='tag' /> }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField
                  select
                  fullWidth
                  label='Tipo de servicio'
                  value={serviceTypeSelected}
                  onChange={event => setServiceTypeSelected(event.target.value)}
                  disabled
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='apps' /> }}
                >
                  <MenuItem value='Todos'>Todos los Servicios</MenuItem>
                  {serviceTypeForSelect.map(serviceType => (
                    <MenuItem key={serviceType.serviceTypeCode} value={serviceType.serviceTypeCode}>
                      {serviceType.serviceTypeName}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField
                  select
                  fullWidth
                  label='Producto'
                  value={productsSelected}
                  onChange={event => ProductsServSelected(event.target.value)}
                  disabled
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='package' /> }}
                >
                  <MenuItem value='Todos'>Todos los Productos</MenuItem>
                  {productsForSelect.map(product => (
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
                  value={planventafielSelected}
                  onChange={event => OnPlanventafielSelected(event.target.value)}
                  disabled={readOnly}
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='stack-2' /> }}
                >
                  <MenuItem value={0}>Todos los Planes</MenuItem>
                  {PlansVentafielForSelect.map(plan => (
                    <MenuItem value={plan.planPrice} key={plan.planCode}>{plan.planNames}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  select
                  fullWidth
                  label='Contrato'
                  value={contractsSelected}
                  onChange={event => OnContractSelected(Number(event.target.value))}
                  disabled={readOnly}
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
                  fullWidth
                  label='Moneda'
                  value={currencySelected}
                  onChange={event => setCurrencySelected(event.target.value)}
                  disabled
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='currency-dollar' /> }}
                >
                  <MenuItem value='Todos'>Todas las Monedas</MenuItem>
                  {currencyForSelect.map(currency => (
                    <MenuItem key={currency.currencyCode} value={currency.currencyCode}>{currency.currencyName}</MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <CustomTextField
                  fullWidth
                  disabled
                  label='Total'
                  value={planventafielSelected}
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
                      onChange={event => field.onChange(Number(event.target.value))}
                      error={Boolean(errors.quantity)}
                      helperText={errors.quantity?.message}
                      disabled={readOnly}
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
                <SearchSelect
                  label='Vendedor'
                  icon='user'
                  value={SellersSelected}
                  onChange={OnSellerSelected}
                  search={sellerSearchTerm}
                  onSearchChange={setSellerSearchTerm}
                  allValue='Todos'
                  allLabel='Todos los Vendedores'
                  disabled={readOnly}
                >
                  {filteredsellersForSelect.map(seller => (
                    <MenuItem key={seller.sellerCode} value={seller.sellerCode}>
                      <div className='flex items-center'>
                        <div className='mr-2'>{getFilterAvatar({ avatar: seller.sellerPhoto })}</div>
                        <span>{seller.sellerName}</span>
                      </div>
                    </MenuItem>
                  ))}
                </SearchSelect>
              </Grid>
              <Grid item xs={12} sm={6}>
                <SearchSelect
                  label='Servicio al Cliente'
                  icon='headset'
                  value={custServSelected}
                  onChange={value => OnCustServSelected(Number(value))}
                  search={custServSearchTerm}
                  onSearchChange={setCustServSearchTerm}
                  allValue={0}
                  allLabel='Todos los Servicios al Cliente'
                  disabled={readOnly}
                >
                  {filteredCustServForSelect.map(custServ => (
                    <MenuItem key={custServ.employeeId} value={custServ.employeeId}>
                      <div className='flex items-center'>
                        <div className='mr-2'>{getFilterAvatar({ avatar: custServ.customerServicePhoto })}</div>
                        <span>{custServ.customerServiceName}</span>
                      </div>
                    </MenuItem>
                  ))}
                </SearchSelect>
              </Grid>
            </Grid>
          </NegotiationSection>

          <NegotiationSection title='Fecha de cierre' icon='calendar-event' color='primary'>
            <AppReactDatepicker
              selected={date ? new Date(date) : new Date()}
              id='kanban-negotiation-close-date'
              onChange={(selectedDate: Date | null) => {
                if (selectedDate) setDate(selectedDate)
              }}
              locale={es}
              dateFormat="d 'de' MMMM 'de' yyyy"
              disabled={readOnly}
              customInput={
                <CustomTextField
                  fullWidth
                  label='Fecha de cierre'
                  InputProps={{ startAdornment: <NegotiationFieldIcon icon='calendar-event' /> }}
                />
              }
            />
          </NegotiationSection>

          {saveError && <Typography color='error' role='alert' variant='body2'>{saveError}</Typography>}
        </Box>

        {!readOnly && <NegotiationDrawerFooter onClose={handleClose} isSubmitting={isSubmitting} />}
      </Box>
    </Drawer>
  )
}

export default KanbanDrawer
