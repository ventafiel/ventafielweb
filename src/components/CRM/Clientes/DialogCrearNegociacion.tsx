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
   CustomerServiceSelector, PlansVentafielSelector,
  ProductSelector, ServiceTypeSelector, CurrencySelector,
  NegotiationClient,
} from '@/types/apps/CRM/Negotiations/NegotiationsTypes'

// Slice Imports
// import { /*editTask,*/ deleteTask } from '@/redux-store/slices/kanban'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

// import FiltroTipoPlan from '@/components/CRM/FiltroTipoPlan'
import {
  GetCustomerServicesToSelect, GetProductsToSelect,
  GetDeaslsTypesToSelect, GetCurrenciesToSelect, GetPlansVentafielToSelect,
  AddNewNegotiation, GetUserIDBySeller 
} from '@/libs/CRMApi/NegotiationsRequests';
import Swal from 'sweetalert2'

// Data Imports
// import { chipColor } from './TaskCard'
// import select from '../../../@core/theme/overrides/select';
// import htmlToDraft from 'html-to-draftjs';
// import { HtmlContext } from 'next/dist/server/future/route-modules/app-page/vendored/contexts/entrypoints'

type NegociacionProspectoProps = {
  open: boolean
  onClose: () => void
  prospect: NegotiationClient
}

type FormData = InferInput<typeof schema>



const schema = object({
  description: pipe(string(), nonEmpty('La descripción de la negociación es requerida'), minLength(1)),
  quantity: pipe(number(), minValue(1, 'La cantidad de transacciones es requerida')),
})

const DialogCrearNegociacion = (props: NegociacionProspectoProps) => {
  // Props
  const { open, onClose, prospect } = props

  // States
  const [date, setDate] = useState<Date | undefined>(new Date())
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [userMagynet, setUserMagynet] = useState<number>(0);

  // const [badgeText, setBadgeText] = useState(task.badgeText || [])
  // const [fileName, setFileName] = useState<string>('')
  // const [comment, setComment] = useState<string>('')
  // const [typePlanFilter, setTypePlanFilter] = useState<number>(0);

  // const [Data, SetData] = useState<string>();
  const [contractsSelected, setContractSelected] = useState<number>(1);
  const [, setCustServForSelect] = useState<CustomerServiceSelector[]>([]);
  const [custServSelected, ] = useState<number>(0);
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
      Name: description,
      ContactDocument: prospect.ClienteId ? prospect.ClienteId : prospect.contactCode,
      ProductID: productsSelected,
      ContactName: prospect.contactName,
      UnitPrice: planventafielSelected,
      CompanyID: 'TB',
      DealsTypeID: serviceTypeSelected,
      PhaseID: 1,
      CustomerCode: prospect.clientCode,
      CustomerServiceId: custServSelected,
      ContractTimeID: contractsSelected,
      Quantity: quantity,
      FinalDate: date ? new Date(date) : new Date(),
      CreatedBy: userMagynet,
      SellerID: Number(valor.sellerId),
      ResponsibleID: Number(valor.sellerId),
      UpdatedBy: userMagynet

      
      // Comment: "",
      // Probability: 0,
      // InitialDate: new Date(),
      // SupportSellerId: null,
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


  const OnContractSelected = (contractCode: number) => {

    setContractSelected(contractCode);
  }


  const OnPlanventafielSelected = (custServCode: string) => {

    setPlanventafielSelected(custServCode);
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
          <Typography variant='h5'>Crear Negociación de Cliente</Typography>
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
                      label='Cliente'
                      value={prospect.ClienteId}
                    >
                      <MenuItem value={prospect.ClienteId}>
                        {prospect.ClienteName}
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
                      disabled
                      fullWidth
                      label='Vendedor'
                      value={prospect.salesPersonName || 'No disponible'}
                    >
                      <MenuItem value={prospect.salesPersonName || 'No disponible'}>
                        {prospect.salesPersonName || 'No disponible'}
                      </MenuItem>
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
                      disabled
                      label='Servicio al Cliente'
                      value={prospect.customerService || 'No disponible'}
                    >
                      <MenuItem value={prospect.customerService || 'No disponible'}>
                        {prospect.customerService || 'No disponible'}
                      </MenuItem>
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

export default DialogCrearNegociacion
