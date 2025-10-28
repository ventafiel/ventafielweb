'use client';

// React Imports
import { useState, useEffect, type ChangeEvent } from 'react';
import { useParams } from 'next/navigation';

// MUI Imports
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Checkbox from '@mui/material/Checkbox';
import Radio from '@mui/material/Radio';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import Tab from '@mui/material/Tab';
import TabPanel from '@mui/lab/TabPanel';

// Component Imports
import AppInfoTab from './AppModule/DialogCreation/AppInfoTab';

// Utils Imports
import { TraduccionPages } from '@/utils/TraduccionPages';

// API Imports
import { 
  GetAllProducts, 
  GetAppCategories, 
  CreateClient,
  CreateEmpresaInVentafiel,
  CreateContactoInEmpresaVentafiel,
  CreateAppForm,
  GetCustomerByRnc,
  GetEmpresaByRnc,
  CrearSolicitudMercadeo,
} from '@/libs/CRMApi/ClientesRequestApi';
import { PostNewApp } from '@/libs/CRMApi/AppsRequests';
import Swal from 'sweetalert2';

// Type Imports
import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes';
import type { Product, AppCategory, ClientParams } from '@/types/apps/CRM/AppCRMTypes';

// Atoms
import { useAtom } from 'jotai';
import { useResetAtom } from 'jotai/utils';
import { ClientInformationForm, ValidationErrorsAtom } from '@/types/apps/CRM/AppCRMTypes';

type DialogCrearMarketplaceProps = {
  open: boolean;
  onClose: () => void;
  prospectData: ProspectosTableTypes | null;
  onSuccess?: () => void;
};

const DialogCrearMarketplace = ({ open, onClose, prospectData, onSuccess }: DialogCrearMarketplaceProps) => {
  const params = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [value, setValue] = useState('App');
  
  const [clientInformationForm, setclientInformationForm] = useAtom(ClientInformationForm);
  const [validationErros, ] = useAtom(ValidationErrorsAtom);
  const resetValidationErrors = useResetAtom(ValidationErrorsAtom);
  
  const [ProductsSelected, setProductsSelected] = useState<string[]>([]);
  const [ProductsSelectedId, setProductsSelectedId] = useState<string[]>([]);
  const [tipoMarketplace, setTipoMarketplace] = useState<string>('');
  const [Category, setCategory] = useState<AppCategory[]>([]);
  const [Products, setProducts] = useState<Product[]>([]);
  
  const whatIsThisFor = 0; // Siempre será crear nuevo

  useEffect(() => {
    if (open) {
      resetValidationErrors();
      GetAppCategoriesAsync();
      GetProductsAsync();
      
      // Pre-llenar los datos del prospecto
      if (prospectData) {
        setclientInformationForm(prev => ({
          ...prev,
          ClientType: 1,
          BusinessName: prospectData.companyName || '',
          BusinessRNC: prospectData.vatRegistrationNumber || '',
          BusinessAdress: prospectData.address || '',
          BusinessPhone: prospectData.phoneNumber || '',
          BusinessEmail: prospectData.email || '',
          ContactName: prospectData.fullName || '',
          ContactPhone: prospectData.phoneNumber || '',
          ContactEmail: prospectData.email || '',
          AppName: prospectData.companyName || '',
        }));
      }
    }
  }, [open, prospectData]);

  useEffect(() => {
    const productsIds = Products.filter(prod => ProductsSelected.includes(prod.nombre)).map(prod => prod.servicioid.toString());

    setProductsSelectedId(productsIds);
    setclientInformationForm(prevForm => ({
      ...prevForm,
      ProductType: productsIds
    }));
  }, [ProductsSelected, Products]);

  useEffect(() => {
    // Auto-seleccionar módulos de Ventafiel por defecto
    const nuevos = Products
      .filter(prod =>
        (prod.tipoServicio === 'Ventafiel_Administration' || prod.tipoServicio === 'Ventafiel_Module') &&
        prod.nombre !== 'Reservaciones'
      )
      .map(prod => prod.nombre);

    setProductsSelected(prev => Array.from(new Set([...prev, ...nuevos])));
  }, [Products]);

  const GetAppCategoriesAsync = async () => {
    const categories = await GetAppCategories();

    setCategory(categories);
  };

  const GetProductsAsync = async () => {
    const products = await GetAllProducts();

    setProducts(products);
  };

  const handleProductsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const {
      target: { value, checked },
    } = event;

    if (typeof value === 'string') {
      if (checked) {
        setProductsSelected(prev => [...prev, value]);
      } else {
        setProductsSelected(prev => prev.filter(item => item !== value));
      }
    }
  };

  const handleReservetionChange = (event: ChangeEvent<HTMLInputElement>) => {
    setclientInformationForm(prevForm => ({
      ...prevForm,
      ReservationType: event.target.value
    }));
  };

  const onChangingAppName = (value: string) => {
    setclientInformationForm(prevForm => ({
      ...prevForm,
      AppName: value
    }));
  };

  const OnInstagramChange = (value: string) => {
    setclientInformationForm(prevForm => ({
      ...prevForm,
      AppInstagram: value,
      SocialNetOrSiteLink: value
    }));
  };

  // Función para crear empresa en Ventafiel
  const fn_CreateEmpresaInVentafiel = async (clientParams: ClientParams) => {
    const params = {
      UriParams: ProductsSelectedId,
      bodyParams: {
        BusinessName: clientInformationForm.BusinessName,
        BusinessEmail: clientInformationForm.BusinessEmail,
        BusinessPhone: clientInformationForm.BusinessPhone,
        BusinessRNC: clientInformationForm.BusinessRNC,
        BusinessAdress: clientInformationForm.BusinessAdress,
        BusinessCity: clientInformationForm.BusinessCity,
        BusinessState: clientInformationForm.BusinessState,
        BusinessCountry: clientInformationForm.BusinessCountry,
        ReservationType: clientInformationForm.ReservationType,
        TipoEmpresaMarketplace: tipoMarketplace,
        clientCode: clientParams.clientCode,
        contactCode: clientParams.contactCode
      }
    };

    try {
      const empresa = await CreateEmpresaInVentafiel(params);

      await fn_CreatePrimaryContact(empresa.empresacreada.empresaid);
    } catch (error) {
      const empresaid = await GetEmpresaByRnc(clientInformationForm.BusinessRNC);

      if (empresaid != 0 && empresaid !== undefined) {
        await fn_CreatePrimaryContact(empresaid);
      }
    }
  };

  // Función para crear contacto principal
  const fn_CreatePrimaryContact = async (empresaId: number) => {
    const params = {
      EmpresaId: empresaId,
      ContactName: clientInformationForm.ContactName,
      ContactEmail: clientInformationForm.ContactEmail,
      ContactPhone: clientInformationForm.ContactPhone,
      ContactAdress: clientInformationForm.BusinessAdress,
      BusinessCity: clientInformationForm.BusinessCity,
      BusinessState: clientInformationForm.BusinessState,
      BusinessCountry: clientInformationForm.BusinessCountry
    };

    await CreateContactoInEmpresaVentafiel(params);
    await fn_CreateAppForm(empresaId);
  };

  // Función para crear formulario de app
  const fn_CreateAppForm = async (empresaId: number) => {
    const params = {
      AppName: clientInformationForm.AppName,
      AppContactEmail: clientInformationForm.ContactEmail,
      AppSite: clientInformationForm.AppWebLink,
      AppCategory: clientInformationForm.AppCategory,
      AppPrivacyPolicy: clientInformationForm.AppPrivacyPolices,
      AppInstagram: clientInformationForm.AppInstagram,
      AppShortDescription: clientInformationForm.AppShortDescription,
      AppDescription: clientInformationForm.AppDescription,
      AppLinkStore: "",
      EmpresaId: empresaId
    };

    await CreateAppForm(params);
    
    // Finalmente crear la app en el sistema
    const appData = {
      appName: clientInformationForm.AppName,
      appRNC: clientInformationForm.BusinessRNC,
      prospectCode: prospectData?.contactCode,
      TipoMarketplace: tipoMarketplace,
      responsibleId: 0,
      creatorId: 0
    };

    await PostNewApp(appData);
  };

  const handleSubmit = async () => {
    setIsLoading(true);

    try {
      const valor = JSON.parse(localStorage.getItem('Values')!);
      let clientCode = '';
      let contactCode = '';

      // 1. Crear Cliente en Business Central (o obtener existente)

      const clientParams = {
        ClientType: clientInformationForm.ClientType,
        BusinessName: clientInformationForm.BusinessName,
        BusinessEmail: clientInformationForm.BusinessEmail,
        BusinessPhone: clientInformationForm.BusinessPhone,
        BusinessRNC: clientInformationForm.BusinessRNC,
        BusinessAdress: clientInformationForm.BusinessAdress,
        BusinessCity: clientInformationForm.BusinessCity,
        BusinessState: clientInformationForm.BusinessState,
        BusinessCountry: clientInformationForm.BusinessCountry,
        ContactName: clientInformationForm.ContactName,
        ContactPhone: clientInformationForm.ContactPhone,
        ContactEmail: clientInformationForm.ContactEmail
      };

      try {
        const client = await CreateClient(clientParams);
        
        clientCode = client.No;
        contactCode = client.Primary_Contact_No;

        if (client.Message && String(client.Message).includes('cliente ya existe en la base de datos')) {
          const existingClient = await GetCustomerByRnc(clientInformationForm.BusinessRNC);

          clientCode = existingClient.ClientCode;
          contactCode = existingClient.PrimaryContactNumber;
        }
      } catch (clientError: any) {
        
        try {
          const existingClient = await GetCustomerByRnc(clientInformationForm.BusinessRNC);
          
          if (existingClient && existingClient.ClientCode) {
            clientCode = existingClient.ClientCode;
            contactCode = existingClient.PrimaryContactNumber;
            
          } else {
            throw new Error('No se pudo crear ni encontrar el cliente. Verifique los datos.');
          }
        } catch (getRncError) {
          console.error('Error al obtener cliente por RNC:', getRncError);
          throw new Error('No se pudo crear el cliente. Verifique el RNC y los datos ingresados.');
        }
      }

      // Verificar que tenemos los códigos necesarios
      if (!clientCode || !contactCode) {
        throw new Error('No se pudo obtener los códigos del cliente');
      }


      const clientParamsVentafiel: ClientParams = {
        clientCode: clientCode,
        contactCode: contactCode
      };

      await fn_CreateEmpresaInVentafiel(clientParamsVentafiel);

      await CrearSolicitudMercadeo({
        creadoPor: valor.empresaName,
        vendedor: clientInformationForm.ContactName,
        prospecto: clientInformationForm.BusinessName,
        appName: clientInformationForm.AppName
      });

      Swal.fire({
        icon: 'success',
        title: 'Marketplace Creado',
        text: 'El marketplace se ha creado exitosamente'
      });

      if (onSuccess) {
        onSuccess();
      }
      
      handleClose();
    } catch (error: any) {
      console.error('Error al crear marketplace:', error);
      
      const errorMessage = error?.message || error?.Message || 'Error desconocido';
      
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `Error al crear el marketplace: ${errorMessage}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      resetValidationErrors();
      setProductsSelected([]);
      setTipoMarketplace('');
      onClose();
    }
  };

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle>
        <div className='flex items-center justify-between'>
          <Typography variant='h5'>Crear Marketplace - {prospectData?.companyName}</Typography>
          <IconButton onClick={handleClose} disabled={isLoading}>
            <i className='tabler-x' />
          </IconButton>
        </div>
      </DialogTitle>
      
      <DialogContent>
        <TabContext value={value}>
          <TabList onChange={handleChange} aria-label='Crear Marketplace Tabs'>
            <Tab value='App' label='Información de la App' />
            <Tab value='Product' label='Productos' />
          </TabList>
          
          <TabPanel value="App">
            <AppInfoTab
              clientInformationForm={clientInformationForm}
              setclientInformationForm={setclientInformationForm}
              validationErros={validationErros}
              Category={Category}
              onChangingAppName={onChangingAppName}
              OnInstagramChange={OnInstagramChange}
              tipoMarketplace={tipoMarketplace}
              setTipoMarketplace={setTipoMarketplace}
              whatIsThisFor={whatIsThisFor}
              TraduccionPages={TraduccionPages}
              params={params}
            />
          </TabPanel>
        
          <TabPanel value="Product">
            <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 2, md: 2 }} className='flex justify-center'>
              <Grid item xs={11} >
                {
                  Products.some(product => product.tipoServicio === 'Ventafiel_Module') &&
                  <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 2, md: 2 }} className='flex justify-center mt-3'>
                    <Grid item xs={12} >
                      <Typography fontSize={16}>Modulos Ventafiel</Typography>
                    </Grid>

                    <Grid item xs={12}>
                      <Divider />
                    </Grid>
                    
                    {Products.filter((product) => product.tipoServicio === 'Ventafiel_Module').map((product) => (
                      <Grid key={product.servicioid} item xs={3}>
                        <Checkbox 
                          value={product.nombre} 
                          onChange={handleProductsChange} 
                          checked={ProductsSelected.includes(product.nombre)} 
                        /> 
                        {product.nombre}
                      </Grid>
                    ))}
                  </Grid>
                }

                {ProductsSelected.includes("Reservaciones") &&
                  <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }} className='mt-5 mb-5'>
                    <Grid item xs={12}>
                      <Typography fontSize={16}>Tipos de Reservaciones</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider />
                    </Grid>
                    <Grid item xs={3}>
                      <Radio 
                        value={'0'} 
                        onChange={handleReservetionChange} 
                        checked={clientInformationForm.ReservationType == '0'} 
                      /> 
                      Reservacion Espacio
                    </Grid>
                    <Grid item xs={3}>
                      <Radio 
                        value={'1'} 
                        onChange={handleReservetionChange} 
                        checked={clientInformationForm.ReservationType == '1'} 
                      /> 
                      Reservacion Personal
                    </Grid>
                    <Grid item xs={3}>
                      <Radio 
                        value={'2'} 
                        onChange={handleReservetionChange} 
                        checked={clientInformationForm.ReservationType == '2'} 
                      /> 
                      Reservacion Empresarial
                    </Grid>
                  </Grid>
                }

                {
                  Products.some(product => product.tipoServicio === 'Other_Services') &&
                  <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 2, md: 2 }} className='flex justify-center mt-5'>
                    <Grid item xs={12}>
                      <Typography fontSize={16}>Otros Servicios</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider />
                    </Grid>
                    {Products.filter((product) => product.tipoServicio === 'Other_Services').map((product) => (
                      <Grid key={product.servicioid} item xs={2}>
                        <Checkbox 
                          value={product.nombre} 
                          onChange={handleProductsChange} 
                          checked={ProductsSelected.includes(product.nombre)} 
                        /> 
                        {product.nombre}
                      </Grid>
                    ))}
                  </Grid>
                }

                {
                  Products.some(product => product.tipoServicio === 'Ventafiel_Administration') &&
                  <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 2, md: 2 }} className='flex justify-center mt-5 hidden'>
                    <Grid item xs={12}>
                      <Typography fontSize={16}>Administración</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider />
                    </Grid>
                    {Products.filter((product) => product.tipoServicio === 'Ventafiel_Administration').map((product) => (
                      <Grid key={product.servicioid} item xs={3}>
                        <Checkbox 
                          value={product.nombre} 
                          onChange={handleProductsChange} 
                          checked={ProductsSelected.includes(product.nombre)} 
                        /> 
                        {product.nombre}
                      </Grid>
                    ))}
                  </Grid>
                }
              </Grid>
            </Grid>
          </TabPanel>
        </TabContext>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button 
          onClick={handleClose} 
          variant='outlined' 
          color='secondary'
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant='contained' 
          color='primary'
          disabled={isLoading || !clientInformationForm.AppName}
          startIcon={isLoading ? <CircularProgress size={20} /> : <i className='tabler-check' />}
        >
          {isLoading ? 'Creando...' : 'Crear Marketplace'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogCrearMarketplace;
