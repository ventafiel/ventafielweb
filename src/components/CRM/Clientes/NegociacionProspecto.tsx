// React Imports
import { useEffect, useState, useRef } from 'react'

// import type { ChangeEvent } from 'react'

// MUI Imports
import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'

// import Switch from '@mui/material/Switch';
// import Stack from '@mui/material/Stack';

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
import { useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { /*description,*/ minLength, nonEmpty, object, pipe, string, number, minValue } from 'valibot'
import type { InferInput } from 'valibot'

// Type Imports
// import type { ColumnType, TaskType, NegotiationType } from '@/types/apps/kanbanTypes'
// import type { AppDispatch } from '@/redux-store'
import type {
  SellersSelector, CustomerServiceSelector, PlansVentafielSelector,
  ProductSelector, ServiceTypeSelector, CurrencySelector,
  NegotiationProspect,
} from '@/types/apps/CRM/Negotiations/NegotiationsTypes'

// Slice Imports
// import { /*editTask,*/ deleteTask } from '@/redux-store/slices/kanban'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

// import FiltroTipoPlan from '@/components/CRM/FiltroTipoPlan'
import {
  GetSellersToSelect, GetCustomerServicesToSelect, GetProductsToSelect,
  GetDeaslsTypesToSelect, GetCurrenciesToSelect, GetPlansVentafielToSelect,
  AddNewNegotiation,
  GetUserIDBySeller, /*UpdateNegotiation*/
} from '@/libs/CRMApi/NegotiationsRequests'
import Swal from 'sweetalert2'

// Data Imports
// import { chipColor } from './TaskCard'
// import select from '../../../@core/theme/overrides/select';
// import htmlToDraft from 'html-to-draftjs';
// import { HtmlContext } from 'next/dist/server/future/route-modules/app-page/vendored/contexts/entrypoints'

type NegociacionProspectoProps = {
  open: boolean
  onClose: () => void
  prospect: NegotiationProspect
}

type FormData = InferInput<typeof schema>



const schema = object({
  description: pipe(string(), nonEmpty('La descripción de la negociación es requerida'), minLength(1)),
  quantity: pipe(number(), minValue(1, 'La cantidad de transacciones es requerida')),
})

const NegociacionProspecto = (props: NegociacionProspectoProps) => {
  // Props
  const { open, onClose, prospect } = props

  // States
  const [date, setDate] = useState<Date | undefined>(new Date())
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const [badgeText, setBadgeText] = useState(task.badgeText || [])
  // const [fileName, setFileName] = useState<string>('')
  // const [comment, setComment] = useState<string>('')
  // const [typePlanFilter, setTypePlanFilter] = useState<number>(0);

  // const [Data, SetData] = useState<string>();
  const [contractsSelected, setContractSelected] = useState<number>(1);
  const [sellersForSelect, setSellersForSelect] = useState<SellersSelector[]>([]);
  const [SellersSelected, setSellersSelected] = useState<string>("Todos");
  const [sellerSearchTerm, setSellerSearchTerm] = useState<string>('');
  const [custServForSelect, setCustServForSelect] = useState<CustomerServiceSelector[]>([]);
  const [custServSelected, setCustServSelected] = useState<number>(0);
  const [custServSearchTerm, setCustServSearchTerm] = useState<string>("");
  const [productsForSelect, setProductsForSelect] = useState<ProductSelector[]>([]);
  const [productsSelected, ProductsServSelected] = useState<string | number>(28);
  const [quantity, setQuantity] = useState<number>(0);
  const [description, setDescription] = useState<string>('');

  // const [productsSearchTerm, ProductsServSearchTerm] = useState<string>('');
  const [serviceTypeForSelect, setServiceTypeForSelect] = useState<ServiceTypeSelector[]>([]);
  const [serviceTypeSelected, setServiceTypeSelected] = useState<string | number>(1);

  // const [serviceTypeSearchTerm, setServiceTypeSearchTerm] = useState<string>('');
  const [currencyForSelect, setCurrencyForSelect] = useState<CurrencySelector[]>([]);
  const [currencySelected, setCurrencySelected] = useState<string | number>(3);

  // const [clientProspect, setClientProspect] = useState<boolean>(currentNegotiation?.customerCode !== null ? true : false);
  const [PlansVentafielForSelect, setPlansVentafielForSelect] = useState<PlansVentafielSelector[]>([]);
  const [planventafielSelected, setPlanventafielSelected] = useState<string | number>(0);

  const [userMagynet, setUserMagynet] = useState<number>(0);

  // const [clientProspect, setClientProspect] = useState<boolean>(false);

  // const [currencySearchTerm, setCurrencySearchTerm] = useState<string>('');

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Hooks
  const {
    handleSubmit,
    reset,
    formState: { }
  } = useForm<FormData>({
    defaultValues: {
      description: '',
      quantity: 0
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
    onClose()

    // reset({ title: task.title })

    // setBadgeText(task.badgeText || [])
    setDate(new Date())

    // setFileName('')
    // setComment('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getUserId = async () => {
    await GetUserIDBySeller(valor.sellerId)
      .then((resp) => {
        setUserMagynet(Number(resp));
      })
      .catch((error) => {
        console.error('Error fetching user ID:', error);
      });
  }

  useEffect(() => {
    getUserId();
  }, [])

  // Update Task
  const updateTask = async () => {
    // dispatch(editTask({ id: task.id, title: data.title, badgeText, dueDate: date }))
    // handleClose()
    await AddNewNegotiation({
      CurrencyID: currencySelected,

      Amount: planventafielSelected,
      Comment: "",
      Name: description,
      Probability: 0,
      InitialDate: new Date(),
      ContactDocument: prospect.prospectId ? prospect.prospectId : prospect.contactCode,
      ContactName: prospect.contactName,

      UnitPrice: planventafielSelected,
      CompanyID: 'TB',
      DealsTypeID: serviceTypeSelected,
      PhaseID: 1,
      CustomerCode: null,
      ContractTimeID: contractsSelected,
      Quantity: quantity,
      FinalDate: date ? new Date(date) : new Date(),
      CreatedBy: userMagynet,
      ProductID: 28,
      SellerId: SellersSelected,
      SupportSellerId: null,
      CustomerServiceId: custServSelected,
      ResponsibleID: userMagynet,
      UpdatedBy: userMagynet

    })
      .then(() => {

        Swal.fire({
          icon: 'success',
          title: 'Negociacion Creada',
          text: 'Se a creado la negociacion ' + description + " con exito",
          confirmButtonText: 'Aceptar'
        }).then(() => {
          handleClose();
        })

      })
      .finally(() => {
        handleClose();
      })
      ;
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

  const GetSellersForSelect = async () => {
    await GetSellersToSelect().then((resp: SellersSelector[]) => {

      setSellersForSelect(resp)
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
    GetSellersForSelect();
    GetCustomerServicesForSelect();
    GetProductsForSelect();
    GetDeaslsTypesForSelect();
    GetCurrenciesForSelect();
    GetPlansVentafielForSelect();
  }, [])


  // To set the initial values according to the task
  useEffect(() => {
    // reset({ title: task.title })

    // setBadgeText(task.badgeText || [])
    setDate(new Date())
  }, [reset])

  // const ValorData = (datos: number) => {
  //   setTypePlanFilter(datos);

  // }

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

  // const onSwitchChange = (value: boolean) => {

  //   setClientProspect(value);
  // }

  return (
    <div>
      <Drawer
        open={open}
        anchor='right'
        variant='temporary'
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400, md: 1000 } } }}
        onClose={handleClose}
      >
        <div className='flex justify-between items-center pli-6 plb-5 border-be'>
          <Typography variant='h5'>Crear Negociación de Prospecto</Typography>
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
                    <Grid item xs={5}>
                      <CustomTextField
                        fullWidth
                        label='Descripcion'
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                      />
                    </Grid>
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
                      <CustomTextField
                        fullWidth
                        label='Cantidad de transacciones'
                        value={quantity}
                        onChange={e => setQuantity(Number(e.target.value))}
                      />
                    </Grid>
                  </Grid>

                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      select
                      disabled
                      fullWidth
                      label='Prospecto'
                      value={prospect.contactCode}
                    >
                      <MenuItem value={prospect.contactCode}>
                        {prospect.contactName}
                      </MenuItem>
                    </CustomTextField>
                  </Grid>

                  <br />
                  <Grid item xs={12}>

                    <CustomTextField
                      select
                      disabled
                      fullWidth
                      label='Contacto'
                      value={prospect.contactCode}
                    >
                      <MenuItem value={prospect.contactCode}>
                        {prospect.contactName}
                      </MenuItem>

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
                      customInput={<CustomTextField label='Due Date' fullWidth />}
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
            <div className='flex gap-4'>


              <Button variant='tonal' color='secondary' type='button' onClick={handleClose}>
                Cancelar
              </Button>

              <Button variant='contained' color='primary' onClick={() => updateTask()} >
                Guardar
              </Button>

              {/*
              <Button variant='tonal' color='error' type='reset' onClick={handleReset}>
                Eliminar
              </Button> */}
            </div>
          </form>
        </div>
      </Drawer>
    </div>
  )
}

export default NegociacionProspecto
