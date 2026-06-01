// React Imports
import { useEffect, useState, useRef } from 'react'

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
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'

// import Tooltip from '@mui/material/Tooltip'
// import InputAdornment from '@mui/material/InputAdornment'
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';

//import type { SelectChangeEvent } from '@mui/material/Select'

// Third-party Imports
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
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

// import FiltroTipoPlan from '@/components/CRM/FiltroTipoPlan'
import {
  GetClientsToSelect, GetProspectsToSelect, GetContactsToSelect,
  GetCustomerServicesToSelect, GetProductsToSelect,
  GetDeaslsTypesToSelect, GetCurrenciesToSelect, GetPlansVentafielToSelect,
  AddNewNegotiation, UpdateNegotiation
} from '@/libs/CRMApi/NegotiationsRequests'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import Swal from 'sweetalert2'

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

const KanbanDrawer = (props: KanbanDrawerProps) => {
  // Props
  const { drawerOpen,/* dispatch,*/ setDrawerOpen, task, currentNegotiation, NegotiantionCreated, whatsFor, readOnly = false, loading = false /*columns, setColumns*/ } = props

  // States
  const [date, setDate] = useState<Date | undefined>(task?.dueDate)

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
  const [clientProspect, setClientProspect] = useState<boolean>(currentNegotiation?.customerCode !== null ? true : false);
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
    formState: { errors }
  } = useForm<FormData>({
    defaultValues: {
      description: task?.description || '',
      quantity: currentNegotiation?.quantity || 0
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

  // Close Drawer
  const handleClose = () => {
    setDrawerOpen(false)

    // reset({ title: task.title })

    // setBadgeText(task.badgeText || [])
    setDate(task?.dueDate)

    // setFileName('')
    // setComment('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Update Task
  const updateTask = async (data: FormData) => {
    // dispatch(editTask({ id: task.id, title: data.title, badgeText, dueDate: date }))
    // handleClose()
    if (whatsFor === "create") {
      await AddNewNegotiation({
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
        PhaseID: 1,
        CustomerCode: clientSelected,
        ContractTimeID: contractsSelected,
        Quantity: data.quantity,
        FinalDate: date ? new Date(date) : new Date(),
        CreatedBy: SellersSelected,
        ProductID: productsSelected,
        SellerId: SellersSelected,
        SupportSellerId: null,
        CustomerServiceId: custServSelected
      })
        .then(() => {

          Swal.fire({
            icon: 'success',
            title: 'Negociacion Creada',
            text: 'Se a creado la negociacion ' + data.description + " con exito",
            confirmButtonText: 'Aceptar'
          }).then(() => {
            handleClose();

            NegotiantionCreated();
          })

        })
        .finally(() => {
          handleClose();
        })
        ;

    }
    else if (whatsFor === "edit" && task) {
      await UpdateNegotiation({
        Id: task.id,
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
        PhaseID: currentNegotiation?.phaseId,
        CustomerCode: clientSelected,
        ContractTimeID: contractsSelected,
        Quantity: data.quantity,
        FinalDate: date ? new Date(date) : new Date(),
        CreatedBy: SellersSelected,
        ProductID: productsSelected,
        SellerId: SellersSelected,
        SupportSellerId: null,
        CustomerServiceId: custServSelected
      }).then(() => {
        NegotiantionCreated();
        handleClose();
        Swal.fire({
          icon: 'success',
          title: 'Negociacion Editada',
          text: 'Se a editado la negociacion ' + data.description + " con exito",
          confirmButtonText: 'Aceptar'
        }).then(() => {
          handleClose();
        })
      })
    }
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

    if (hasCustomerCode) {
      setClientSelected(currentNegotiation.customerCode || "Todos")
    } else {
      setProspectSelected(currentNegotiation.contactDocument || "")
    }

    setPlanventafielSelected(currentNegotiation.unitPrice || 0)
    setContactSelected(currentNegotiation.contactDocument || "")
    setSellersSelected(currentNegotiation.sellerId?.toString() || "")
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
    if (task && currentNegotiation) {
      reset({
        description: task.description || '',
        quantity: currentNegotiation.quantity || 0
      })

      // setBadgeText(task.badgeText || [])
      setDate(task.dueDate)
    }
  }, [task, currentNegotiation, reset])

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
      open={drawerOpen}
      anchor='right'
      variant='temporary'
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400, md: 1000 } } }}
      onClose={handleClose}
    >
        {/* Loading Overlay */}
        {loading && (
          <Backdrop
            sx={{
              color: '#fff',
              zIndex: (theme) => theme.zIndex.drawer + 2,
              position: 'absolute',
              backgroundColor: 'rgba(0, 0, 0, 0.7)'
            }}
            open={loading}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <CircularProgress color="inherit" size={60} />
              <Typography variant="h6">
                {readOnly ? 'Cargando negociación...' : 'Preparando edición...'}
              </Typography>
            </Box>
          </Backdrop>
        )}

        <div className='flex justify-between items-center pli-6 plb-5 border-be'>
          {
            whatsFor === "create" &&
            <Typography variant='h5'>Crear Negociación</Typography>
          }
          {
            whatsFor === "edit" && !readOnly &&
            <Typography variant='h5'>Editar Negociación</Typography>
          }
          {
            readOnly &&
            <Typography variant='h5'>Ver Negociación</Typography>
          }
          {!readOnly && (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography>Prospectos</Typography>
              <Switch checked={clientProspect} color="default" onChange={x => {
                onSwitchChange(x.target.checked)
              }} />
              <Typography>Clientes</Typography>
            </Stack>
          )}
          <IconButton size='small' onClick={handleClose}>
            <i className='tabler-x text-2xl text-textPrimary' />
          </IconButton>
        </div>
        <div className='p-6'>
          <form className='flex flex-col gap-y-5' onSubmit={handleSubmit(updateTask)}>
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={3} >
                <Grid item xs={6}>
                  <Grid item xs={12}>
                    <Controller
                      name='description'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          fullWidth
                          multiline
                          minRows={1}
                          label='Descripcion de negociación'
                          {...field}
                          error={Boolean(errors.description)}
                          helperText={errors.description?.message}
                          disabled={readOnly}
                        />
                      )}
                    />
                  </Grid>
                  <br />

                  <Grid container spacing={1} >
                    <Grid item xs={7}>
                      {/* <FiltroTipoPlan ValorData={x => ValorData(Number(x))} size='is-[250px]' valordefecto={0} label='Tipo de Plan' /> */}
                      <CustomTextField
                        select
                        fullWidth
                        label='Plan'
                        value={planventafielSelected}
                        onChange={x => {
                          OnPlanventafielSelected(x.target.value)
                        }}
                        disabled={readOnly}
                      >
                        {/* Campo de búsqueda */}

                        <MenuItem value={0}>
                          Todos los Planes
                        </MenuItem>
                        {
                          PlansVentafielForSelect?.map((plan) => (
                            <MenuItem value={plan?.planPrice} key={plan?.planCode}>
                              {plan?.planNames}
                            </MenuItem>
                          ))
                        }
                      </CustomTextField>
                    </Grid>
                    <Grid item xs={5}>
                      <Controller
                        name='quantity'
                        control={control}
                        render={({ field }) => (
                          <CustomTextField
                            fullWidth
                            type='number'
                            label='Cantidad de Transacciones'
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            error={Boolean(errors.quantity)}
                            helperText={errors.quantity?.message}
                            disabled={readOnly}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>

                  <br />
                  {
                    clientProspect &&
                    <Grid item xs={12}>

                      <CustomTextField
                        select
                        fullWidth
                        label='Cliente'
                        value={clientSelected}
                        onChange={x => {
                          OnClientSelected(x.target.value)
                        }}
                        onInput={e => e.stopPropagation()}
                        onKeyDown={e => e.stopPropagation()}
                        onKeyDownCapture={e => e.stopPropagation()}
                        onKeyUp={e => e.stopPropagation()}
                        onKeyUpCapture={e => e.stopPropagation()}
                        SelectProps={{
                          MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                        }}
                        disabled={readOnly}
                      >
                        {/* Campo de búsqueda */}
                        <MenuItem>
                          <TextField
                            autoFocus
                            placeholder="Buscar..."
                            size="small"
                            fullWidth
                            value={ClientSearchTerm}
                            onChange={e => setClientSearchTerm(e.target.value)}
                            onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                            onMouseDown={e => e.stopPropagation()} // También evita el cierre
                          />
                        </MenuItem>
                        <MenuItem value="Todos">
                          Todos los Clientes
                        </MenuItem>
                        {filteredClientsForSelect?.map((client) => (
                          <MenuItem value={client?.customerCode} key={client?.customerCode}>
                            {client?.customerName}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                      {/* )}
                    /> */}
                    </Grid>
                  }

                  {
                    !clientProspect &&
                    <Grid item xs={12}>

                      <CustomTextField
                        select
                        fullWidth
                        label='Prospecto'
                        value={prospectSelected}
                        onChange={x => {
                          OnProspectSelected(x.target.value)
                        }}
                        onInput={e => e.stopPropagation()}
                        onKeyDown={e => e.stopPropagation()}
                        onKeyDownCapture={e => e.stopPropagation()}
                        onKeyUp={e => e.stopPropagation()}
                        onKeyUpCapture={e => e.stopPropagation()}
                        SelectProps={{
                          MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                        }}
                        disabled={readOnly}
                      >
                        {/* Campo de búsqueda */}
                        <MenuItem>
                          <TextField
                            autoFocus
                            placeholder="Buscar..."
                            size="small"
                            fullWidth
                            value={prospectSearchTerm}
                            onChange={e => setProspectSearchTerm(e.target.value)}
                            onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                            onMouseDown={e => e.stopPropagation()} // También evita el cierre
                          />
                        </MenuItem>
                        <MenuItem value="Todos">
                          Todos los Prospectos
                        </MenuItem>
                        {filteredProspectsForSelect?.map((prospect) => (
                          <MenuItem value={prospect?.prospectCode} key={prospect?.prospectCode}>
                            {prospect?.prospectName}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                      {/* )}
                    /> */}
                    </Grid>
                  }

                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      select
                      fullWidth
                      label='Contacto'
                      value={contactsSelected}
                      onChange={x => {
                        OnContactSelected(x.target.value)
                      }}
                      onInput={e => e.stopPropagation()}
                      onKeyDown={e => e.stopPropagation()}
                      onKeyDownCapture={e => e.stopPropagation()}
                      onKeyUp={e => e.stopPropagation()}
                      onKeyUpCapture={e => e.stopPropagation()}
                      SelectProps={{
                        MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                      }}
                      disabled={readOnly}
                    >
                      {/* Campo de búsqueda */}
                      <MenuItem>
                        <TextField
                          autoFocus
                          placeholder="Buscar..."
                          size="small"
                          fullWidth
                          value={ContactsSearchTerm}
                          onChange={e => setContactsSearchTerm(e.target.value)}
                          onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                          onMouseDown={e => e.stopPropagation()} // También evita el cierre
                        />
                      </MenuItem>
                      <MenuItem value="Todos">
                        Todos los Contactos
                      </MenuItem>
                      {
                        filteredContactsForSelect?.map((contact) => (
                          <MenuItem value={contact?.contactCode} key={contact?.contactCode}>
                            {contact?.contactName}
                          </MenuItem>
                        ))
                      }
                    </CustomTextField>

                  </Grid>
                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      select
                      fullWidth
                      label='Contrato'
                      value={contractsSelected}
                      onChange={x => {
                        OnContractSelected(Number(x.target.value))
                      }}
                      disabled={readOnly}
                    >

                      {
                        [1, 2, 3, 4, 5, 6].map(id => (
                          <MenuItem value={id} key={id}>
                            a {id === 1 ? id + ' año' : id + ' años'}
                          </MenuItem>
                        ))
                      }
                    </CustomTextField>

                  </Grid>
                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      select
                      fullWidth
                      label='Vendedor'
                      value={SellersSelected}
                      onChange={x => {
                        OnSellerSelected(x.target.value)
                      }}
                      onInput={e => e.stopPropagation()}
                      onKeyDown={e => e.stopPropagation()}
                      onKeyDownCapture={e => e.stopPropagation()}
                      onKeyUp={e => e.stopPropagation()}
                      onKeyUpCapture={e => e.stopPropagation()}
                      SelectProps={{
                        MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                      }}
                      disabled={readOnly}
                    >
                      {/* Campo de búsqueda */}
                      <MenuItem>
                        <TextField
                          autoFocus
                          placeholder="Buscar..."
                          size="small"
                          fullWidth
                          value={sellerSearchTerm}
                          onChange={e => setSellerSearchTerm(e.target.value)}
                          onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                          onMouseDown={e => e.stopPropagation()} // También evita el cierre
                        />
                      </MenuItem>
                      <MenuItem value={"Todos"} >
                        Todos los Vendedores
                      </MenuItem>
                      {
                        filteredsellersForSelect.map(seller => (
                          <MenuItem key={seller.sellerCode} value={seller.sellerCode}>
                            <div className='flex items-center'>
                              <div className='mr-2'>
                                {getFilterAvatar({ avatar: seller.sellerPhoto })}
                              </div>
                              <span>{seller.sellerName}</span>
                            </div>
                          </MenuItem>
                        ))
                      }
                    </CustomTextField>

                  </Grid>
                </Grid>
                <Grid item xs={6}>
                  <Grid item xs={12}>
                    <CustomTextField
                      select
                      label="Producto"
                      onChange={x => {
                        ProductsServSelected(x.target.value)
                      }}
                      value={productsSelected}
                      fullWidth
                      disabled={true}
                    >
                      <MenuItem value="Todos">
                        Todos los Productos
                      </MenuItem>
                      {
                        productsForSelect.map(product => (
                          <MenuItem key={product?.productCode} value={product?.productCode} >
                            {product?.producName}
                          </MenuItem>
                        ))
                      }


                    </CustomTextField>
                  </Grid>
                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      fullWidth
                      label='Total'
                      value={planventafielSelected}
                      disabled={true}
                    />

                  </Grid>
                  <br />
                  <Grid item xs={12}>
                    <CustomTextField
                      select
                      label="service"
                      onChange={x => {
                        setServiceTypeSelected(x.target.value)
                      }}
                      value={serviceTypeSelected}
                      fullWidth
                      disabled={true}
                    >
                      <MenuItem value="Todos">
                        Todos los Servicios
                      </MenuItem>
                      {
                        serviceTypeForSelect.map(serviceType => (
                          <MenuItem key={serviceType.serviceTypeCode} value={serviceType.serviceTypeCode} >
                            {serviceType.serviceTypeName}
                          </MenuItem>
                        ))
                      }


                    </CustomTextField>
                  </Grid>

                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      fullWidth
                      label='Moneda'
                      select
                      onChange={x => {
                        setCurrencySelected(x.target.value)
                      }}
                      value={currencySelected}
                      disabled={true}
                    >
                      <MenuItem value="Todos">
                        Todas las Monedas
                      </MenuItem>
                      {
                        currencyForSelect.map(currency => (
                          <MenuItem key={currency?.currencyCode} value={currency?.currencyCode} >
                            {currency?.currencyName}
                          </MenuItem>
                        ))
                      }
                    </CustomTextField>

                  </Grid>
                  <br />
                  <Grid item xs={12}>
                    <AppReactDatepicker
                      selected={date ? new Date(date) : new Date()}
                      id='basic-input'
                      onChange={(date: Date | null) => {
                        date !== null && setDate(date)
                      }}
                      placeholderText='Click to select a date'
                      dateFormat={'d MMMM, yyyy'}
                      customInput={<CustomTextField label='Fecha de cierre' fullWidth />}
                      disabled={readOnly}
                    />
                  </Grid>
                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      select
                      fullWidth
                      label='Servicio al Cliente'
                      value={custServSelected}
                      onChange={x => {
                        OnCustServSelected(Number(x.target.value))
                      }}
                      onInput={e => e.stopPropagation()}
                      onKeyDown={e => e.stopPropagation()}
                      onKeyDownCapture={e => e.stopPropagation()}
                      onKeyUp={e => e.stopPropagation()}
                      onKeyUpCapture={e => e.stopPropagation()}
                      SelectProps={{
                        MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                      }}
                      disabled={readOnly}
                    >
                      {/* Campo de búsqueda */}
                      <MenuItem>
                        <TextField
                          autoFocus
                          placeholder="Buscar..."
                          size="small"
                          fullWidth
                          value={custServSearchTerm}
                          onChange={e => setCustServSearchTerm(e.target.value)}
                          onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                          onMouseDown={e => e.stopPropagation()} // También evita el cierre
                        />
                      </MenuItem>
                      <MenuItem value={0} >
                        Todos los Servicios al Cliente
                      </MenuItem>
                      {
                        filteredCustServForSelect.map(custServ => (
                          <MenuItem key={custServ.employeeId} value={custServ.employeeId}>
                            <div className='flex items-center'>
                              <div className='mr-2'>
                                {getFilterAvatar({ avatar: custServ.customerServicePhoto })}
                              </div>
                              <span>{custServ.customerServiceName}</span>
                            </div>
                          </MenuItem>
                        ))
                      }
                    </CustomTextField>

                  </Grid>
                </Grid>
              </Grid>
            </Box>

            <br />
            {!readOnly && (
              <div className='flex gap-4'>


                <Button variant='tonal' color='secondary' type='button' onClick={handleClose}>
                  Cancelar
                </Button>

                <Button variant='contained' color='primary' type='submit'>
                  Guardar
                </Button>

                {/*
                <Button variant='tonal' color='error' type='reset' onClick={handleReset}>
                  Eliminar
                </Button> */}
              </div>
            )}
          </form>
        </div>
    </Drawer>
  )
}

export default KanbanDrawer
