import * as React from 'react';
import type { ChangeEvent } from 'react';
import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Swal from 'sweetalert2'
import AppInfoTab from './AppInfoTab';
import ClientInfoTab from './ClientInfoTab';
import ContactInfoTab from './ContactInfoTab';
import { validateForm, validateFormApp } from './validationUtils';


// import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';

//import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import type { AppCRMTypes, AppStatusHistoryTypes, AppCRMValidationTypes, ProspectsSelector, Product, AppCategory, ReservationType, ClientParams } from '@/types/apps/CRM/AppCRMTypes';
import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes'
import { /*GetAppInfoByProspect,*/ PostNewApp, UpdateAppInfo, DisableAppInfo, NextStatusApp, GetAppStatusHistoryList } from '@/libs/CRMApi/AppsRequests';
import { Icon, Typography, TextField, CircularProgress } from '@mui/material';
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores';
import { initialFormData, ValidationErrorsAtom, ClientInformationForm, initialFormvalidationData } from '@/types/apps/CRM/AppCRMTypes';

import { TraduccionPages } from '@/utils/TraduccionPages';
import { useParams } from 'next/navigation';

//import { red } from '@mui/material/colors';
import Grid from '@mui/material/Grid';
import TableHistoryStatusApp from './TableHistoryStatusAppCRM';
import AppInformationForm from './AppInformationForm';
import CustomTextField from '@/@core/components/mui/TextField'
import { useAtom } from 'jotai';
import { atomWithReset, useResetAtom } from 'jotai/utils';
import { /*moduleFromAtom,*/ ProspectContactCode } from '../Atoms';
import { GetProspectosList } from '@/libs/CRMApi/ProspectosRequestApi';

// from dialogo de creacion de clientes
// import  { type ChangeEvent, type CheckChangeEvent } from '@mui/material';
import type { Ciudad, Pais } from '@/types/apps/CRM/VendedoresTableTypes';
import { GetCiudad, GetPais } from '@/libs/CRMApi/VendedoresRequest'
import {
  CreateEmpresaInVentafiel,
  CreateAppForm, GetAllProducts, GetReservationTypes, GetAppCategories
  ,
  UpdateClient, UpdateEmpresa, UpdateContactoInEmpresaVentafiel,
  UpdateAppForm,
  UpdateProductos,

  /*CrearSolicitudMercadeo,*/
  CrearSolicitudMercadeo,
  CrearSolicitudInnovacionApp,
  ReasignarSolicitudInnovacion,
  GetEmpresaByRnc,
  CreateClient,
  GetCustomerByRnc,
  ContratoExiste,
  CrearSolicitudContabilidad,
  CreateContactoInEmpresaVentafiel
} from '@/libs/CRMApi/ClientesRequestApi'

// import FormControl from '@mui/material/FormControl';
// import InputLabel from '@mui/material/InputLabel';
// import OutlinedInput from '@mui/material/OutlinedInput';
import Checkbox from '@mui/material/Checkbox';
import Radio from '@mui/material/Radio';

// import ListItemText from '@mui/material/ListItemText';
// import FormHelperText from '@mui/material/FormHelperText';

// import FormGroup from '@mui/material/FormGroup';
// import FormControlLabel from '@mui/material/FormControlLabel';
// import { FormLabel } from 'react-bootstrap';
import Divider from '@mui/material/Divider';
import type { ClientesInfo } from '@/types/apps/CRM/ClientesTableTypes'
import { GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests';



const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));





// const ITEM_HEIGHT = 48;
// const ITEM_PADDING_TOP = 8;

// const MenuProps = {
//     PaperProps: {
//         style: {
//             maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
//             width: 250,
//         },
//     },
// };

const initialvalidation = atomWithReset(initialFormvalidationData)
const initialFormDataAtom = atomWithReset(initialFormData)

/*
    whatIsThisFor:
    0 = post
    1 = view
    2 = modify
*/

/** Propiedades del diálogo utilizado para crear, consultar o modificar aplicaciones del CRM. */
type props = {
  OpenDialog: boolean
  CloseDialog: (isopen: boolean, shouldRefresh?: boolean) => void
  whatIsThisFor: number
  dataForForm?: AppCRMTypes | undefined
  dataForClient?: ProspectosTableTypes | undefined
  RowDataToEdit?: ClientesInfo
  disableProspectSelector: boolean
  isClient?: boolean
}

/**
 * Obtiene el nombre que se enviará en la solicitud interna de Mercadeo.
 * Prioriza el formulario detallado y usa como respaldo el formulario general de la aplicación.
 *
 * @param clientAppName Nombre registrado en la información detallada de la aplicación.
 * @param formAppName Nombre registrado en el formulario general del CRM.
 * @returns El nombre normalizado o una cadena vacía si ninguno está disponible.
 */
const getSolicitudMercadeoAppName = (clientAppName?: string, formAppName?: string): string =>
  clientAppName?.trim() || formAppName?.trim() || ''

/**
 * Administra el formulario y las operaciones disponibles sobre una aplicación del CRM.
 * La solicitud de Mercadeo se genera una sola vez y únicamente durante una creación.
 *
 * @param props Configuración, datos iniciales y controladores del diálogo.
 * @returns El diálogo de gestión de aplicaciones.
 */
export default function NewAppDialog({ OpenDialog, CloseDialog, whatIsThisFor = 0, dataForForm = {}, disableProspectSelector = false, dataForClient, RowDataToEdit, isClient = false }: props) {
  const valor = JSON.parse(localStorage.getItem('Values')!);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useAtom(initialFormDataAtom);
  const resetFormData = useResetAtom(initialFormDataAtom)
  const [stateSelected, setStateSelected] = useState<number>(dataForForm.appStatus ?? 0);
  const [DataAppStatusHistory, setDataAppStatusHistory] = useState<Array<AppStatusHistoryTypes>>([])
  const [formValidation, setFormValidation] = useAtom<AppCRMValidationTypes>(initialvalidation)
  const resetFormValidation = useResetAtom(initialvalidation)
  const params = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [userId, setUserId] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // const [, setmoduleFrom] = useAtom<string>(moduleFromAtom)
  const [prospectSelect, setProspectSelect] = useState<ProspectsSelector[]>([])

  // const [prospectSelected, setProspectSelected] = useState<ProspectsSelector>({ companyName: "", contactCode: "" })
  const [contactCode, /*setContactCode*/] = useAtom(ProspectContactCode);
  // const [prospectContactCode, setProspectContactCode] = useState<string | undefined>("")

  //const [AppStatus, setAppStatus] = useState<number>(0)
  //const defaultSellerId = valor.sellerId == '4' ? '0' : (String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId)
  //const [seller, setSeller] = useState(defaultSellerId)
  const [value, setValue] = React.useState((whatIsThisFor !== 0 && whatIsThisFor !== 5) ? (whatIsThisFor !== 6 ? 'AppCreation' : 'App') : (isClient ? 'Cliente' : 'App'));

  // del dialogo de creacion de clientes

  const [validationErros, setValidationErrors] = useAtom(ValidationErrorsAtom)
  const resetValidationErrors = useResetAtom(ValidationErrorsAtom)
  const [clientInformationForm, setclientInformationForm] = useAtom(ClientInformationForm)
  const [ProductsSelected, setProductsSelected] = useState<string[]>([]);
  const [ProductsSelectedId, setProductsSelectedId] = React.useState<string[]>([]);
  const [tipoMarketplace, setTipoMarketplace] = useState<string>('');
  const [pais, setPais] = useState<Array<Pais>>([]);
  const [paisid, setPaisId] = useState(0)
  const [, setCiudad] = useState<Array<Ciudad>>([])
  const [Category, setCategory] = React.useState<AppCategory[]>([]);
  const [Products, setProducts] = React.useState<Product[]>([]);
  const [, setReservation] = React.useState<ReservationType[]>([]);
  const [initialStatus, setInitialStatus] = useState(0)

  useEffect(() => {
    GetUserIDBySeller(valor.sellerId).then(id => setUserId(id))
  }, [valor.sellerId])

  useEffect(() => {
    resetValidationErrors()
    setValue((whatIsThisFor !== 0 && whatIsThisFor !== 5) ? (whatIsThisFor !== 6 ? 'AppCreation' : 'App') : (isClient ? 'Cliente' : 'App'));
    GetAppCategoriesAsync();
    GetProductsAsync();
    GetReservationTypesAsync();
  }, [open, isClient])

  useEffect(() => {
    if (dataForForm.appStatus != null) {
      setStateSelected(dataForForm.appStatus)
      setInitialStatus(dataForForm.appStatus)
    }
  }, [dataForForm.appStatus])

  useEffect(() => {
    OpenDialog && resetFormData();
    getProspectos();

    // Resetear el valor del tab según isClient cuando se abre el diálogo
    if (OpenDialog) {
      setValue(isClient ? 'Cliente' : 'App');
    }

    // setProspectContactCode(contactCode)
    whatIsThisFor === 0 ? setFormData((prev) => ({ ...prev, creatorId: valor.sellerId, appRNC: dataForClient?.vatRegistrationNumber, prospectCode: dataForClient?.code || (!!contactCode ? contactCode : dataForForm.prospectCode) })) :
      setFormData({ ...dataForForm, creatorId: valor.sellerId, prospectCode: dataForClient?.code || (!!contactCode ? contactCode : dataForForm.prospectCode) });

    if (whatIsThisFor === 0) {
      if (OpenDialog) {
        GetPais().then(response => {
          setPais(response)
        })

        setclientInformationForm({
          ClientType: 1,
          ClientCode: '',
          BusinessName: dataForClient?.companyName,
          BusinessRNC: dataForClient?.vatRegistrationNumber,
          BusinessAdress: dataForClient?.address,
          BusinessCountry: dataForClient?.countryName?.toString(),
          BusinessCity: dataForClient?.city?.toString(),
          BusinessState: '',
          BusinessPhone: dataForClient?.phoneNumber,
          BusinessEmail: dataForClient?.email,
          ContactName: dataForClient?.firstName + ' ' + dataForClient?.surName,
          ContactPhone: dataForClient?.phoneNumber,
          ContactEmail: dataForClient?.email,
          SocialNetOrSiteLink: '',
          AppName: '',
          AppCategory: '',
          AppWebLink: '',
          AppShortDescription: '',
          AppDescription: '',
          AppPrivacyPolices: '',
          AppInstagram: '',
          ProductType: [],
          ReservationType: '0',
          TipoEmpresaMarketplace: '',
        })
      }
    }

    if (whatIsThisFor === 1) {
      GetAppsStatusHistory(dataForForm.id)
    }

    if (whatIsThisFor === 5) {
      GetPais().then(response => {
        setPais(response)
      })

      const productIds: string[] = []

      RowDataToEdit?.productsIds?.forEach(productId => {
        productIds.push(productId.toString())
      })

      setclientInformationForm({
        ClientType: 1,
        ClientCode: RowDataToEdit?.clientCode || '',
        BusinessName: RowDataToEdit?.name || '',
        BusinessRNC: RowDataToEdit?.vatRegistrationNumber || '',
        BusinessAdress: RowDataToEdit?.address || '',
        BusinessCountry: RowDataToEdit?.principalContact?.pais || '',
        BusinessCity: RowDataToEdit?.principalContact?.ciudad || '',
        BusinessState: RowDataToEdit?.principalContact?.estado || '',
        BusinessPhone: RowDataToEdit?.phoneNumber || '',
        BusinessEmail: RowDataToEdit?.email || '',
        ContactName: RowDataToEdit?.primaryContactName || '',
        ContactPhone: RowDataToEdit?.phoneNumber || '',
        ContactEmail: RowDataToEdit?.principalContact?.correo || '',
        SocialNetOrSiteLink: RowDataToEdit?.appForm?.paginaWeb || '',
        AppName: RowDataToEdit?.appForm?.nombre || '',
        AppCategory: RowDataToEdit?.appForm?.categoria || '',
        AppWebLink: RowDataToEdit?.appForm?.paginaWeb || '',
        AppInstagram: RowDataToEdit?.appInstagram || '',
        AppShortDescription: RowDataToEdit?.appForm?.descripcionBreve || '',
        AppDescription: RowDataToEdit?.appForm?.descripcionCompleta || '',
        AppPrivacyPolices: RowDataToEdit?.appForm?.politicaPrivacidad || '',
        ProductType: productIds || [],
        ReservationType: RowDataToEdit?.reservationId?.toString() || '',
        TipoEmpresaMarketplace: RowDataToEdit?.TipoEmpresaMarketplace || '',
        appCreation: !isClient
      })
      setProductsSelected(RowDataToEdit?.productsNames || [])
    }

    if (whatIsThisFor === 6) {
      GetPais().then(response => {
        setPais(response)
      })

      const productIds: string[] = []

      RowDataToEdit?.productsIds?.forEach(productId => {
        productIds.push(productId.toString())
      })

      setclientInformationForm({
        ClientType: 1,
        ClientCode: RowDataToEdit?.clientCode || '',
        BusinessName: RowDataToEdit?.name || '',
        BusinessRNC: RowDataToEdit?.vatRegistrationNumber || '',
        BusinessAdress: RowDataToEdit?.address || '',
        BusinessCountry: RowDataToEdit?.principalContact?.pais || '',
        BusinessCity: RowDataToEdit?.principalContact?.ciudad || '',
        BusinessState: RowDataToEdit?.principalContact?.estado || '',
        BusinessPhone: RowDataToEdit?.phoneNumber || '',
        BusinessEmail: RowDataToEdit?.email || '',
        ContactName: RowDataToEdit?.primaryContactName || '',
        ContactPhone: RowDataToEdit?.phoneNumber || '',
        ContactEmail: RowDataToEdit?.principalContact?.correo || '',
        SocialNetOrSiteLink: RowDataToEdit?.appForm?.paginaWeb || '',
        AppName: RowDataToEdit?.appForm?.nombre || '',
        AppCategory: RowDataToEdit?.appForm?.categoria || '',
        AppWebLink: RowDataToEdit?.appForm?.paginaWeb || '',
        AppInstagram: RowDataToEdit?.appInstagram || '',
        AppShortDescription: RowDataToEdit?.appForm?.descripcionBreve || '',
        AppDescription: RowDataToEdit?.appForm?.descripcionCompleta || '',
        AppPrivacyPolices: RowDataToEdit?.appForm?.politicaPrivacidad || '',
        ProductType: productIds || [],
        ReservationType: RowDataToEdit?.reservationId?.toString() || '',
        TipoEmpresaMarketplace: RowDataToEdit?.TipoEmpresaMarketplace || '',
        appCreation: !isClient
      })
      setProductsSelected(RowDataToEdit?.productsNames || [])
    }

    setOpen(OpenDialog);
  }, [OpenDialog, whatIsThisFor, RowDataToEdit, isClient])

  useEffect(() => {
    const productsIds = Products.filter(prod => ProductsSelected.includes(prod.nombre)).map(prod => prod.servicioid.toString())

    setProductsSelectedId(productsIds)
    setclientInformationForm(prevForm => ({
      ...prevForm,
      ProductType: productsIds
    }))
  }, [ProductsSelected])

  const getProspectos = async () => {
    const param = {
      companyCode: "TB",
      pageNumber: 1,
      typePlan: "",
      sellerId: "0",
      supervisorId: 0,
      currentUserEmail: "abalaguer@tennosbusiness.com"
    };

    await GetProspectosList(param).then((resp: ProspectsSelector[]) => {
      resp.sort((a, b) => {
        if (!!a.companyName && !!b.companyName) {
          return a.companyName.localeCompare(b.companyName)
        }
        else {
          return 0;
        }
      })
      setProspectSelect(resp)
    })
  }

  useEffect(() => {
    if (paisid !== 0) {
      GetCiudad(paisid).then(response => {
        setCiudad(response)
      })
    }
  }, [paisid])

  useEffect(() => {
    if (dataForClient?.countryId !== 0) {
      GetCiudad(dataForClient?.countryId).then(response => {
        setCiudad(response)
      })
    }
  }, [dataForClient?.countryId])

  useEffect(() => {
    setclientInformationForm(prevForm => ({
      ...prevForm,
      AppName: formData.appName
    }))
  }, [formData.appName])

  /*
      useEffect(() => {
          setFormData(prev => ({ ...prev, appName: clientInformationForm.AppName }))

      }, [clientInformationForm.AppName])
  */

  const GetAppCategoriesAsync = async () => {
    const products = await GetAppCategories()

    setCategory(products)
  }

  const GetProductsAsync = async () => {
    const products = await GetAllProducts()

    setProducts(products)
  }

  useEffect(() => {
    if (whatIsThisFor !== 5 && whatIsThisFor !== 6) {
      const nuevos = Products
        .filter(prod =>
          (prod.tipoServicio === 'Ventafiel_Administration' || prod.tipoServicio === 'Ventafiel_Module') &&
          prod.nombre !== 'Reservaciones'
        )
        .map(prod => prod.nombre);

      setProductsSelected(prev => Array.from(new Set([...prev, ...nuevos])));
    }
  }, [Products]);

  const GetReservationTypesAsync = async () => {
    const products = await GetReservationTypes()

    setReservation(products)
  }

  const GetAppsStatusHistory = (appId: number | undefined) => {
    GetAppStatusHistoryList({ AppId: appId }).then((appHistoric: Array<AppStatusHistoryTypes>) => {
      setDataAppStatusHistory(appHistoric)
    })
  }

  const handleSellerSelect = (selectedSellerId: string) => {

    //setSeller(selectedSellerId)
    setFormData({ ...formData, responsibleId: Number(selectedSellerId) })

    //validate_responsibleId()

    // getfilterdatos(selectedSellerId, typePlanFilter)
  }

  const handleClose = (shouldRefresh = false) => {
    resetFormData();
    resetFormValidation()
    CloseDialog(false, shouldRefresh);

    //setOpen(false);

  };

  const validate_appName = () => {
    if (!formData.appName) {
      setFormValidation({ ...formValidation, appName: false, appNameText: "El nombre de la App es requerido" })
    }
    else {
      setFormValidation({ ...formValidation, appName: true, appNameText: "" })
    }
  }

  const validate_appRNC = () => {
    if (!formData.appRNC) {
      setFormValidation({ ...formValidation, appRNC: false, appNameText: "El RNC de la App es requerido" })
    }
    else {
      setFormValidation({ ...formValidation, appRNC: true, appNameText: "" })
    }
  }

  const isFormValid: () => boolean = () => {
    let isItValid: boolean = true;
    let firstErrorTab: string | null = null; // Variable para rastrear la primera pestaña con error

    const errors: AppCRMValidationTypes = {
      appName: true,
      appNameText: "",
      appRNC: true,
      appRNCText: "",
      clientName: true,
      clientNameText: "",
      appStatus: true,
      appStatusText: "",
      creationDate: true,
      creationDateText: "",
      updatedDate: true,
      updatedDateText: "",
      updated: true,
      updatedText: "",
      isEneabled: true,
      isEneabledText: "",
      creator: true,
      creatorText: "",
      creatorId: true,
      creatorIdText: "",
      responsible: true,
      responsibleText: "",
      responsibleId: true,
      responsibleIdText: "",
      lastStausUpdatedDate: true,
      lastStausUpdatedDateText: ""
    };

    if (!formData.appName) {
      errors.appName = false;
      errors.appNameText = "El nombre de la App es requerido";
      isItValid = false;
      firstErrorTab = firstErrorTab || "AppCreation";
    }

    if ((whatIsThisFor === 0 || whatIsThisFor === 2) && !formData.appRNC) {
      errors.appRNC = false;
      errors.appRNCText = "El RNC de la App es requerido";
      isItValid = false;
      firstErrorTab = firstErrorTab || "AppCreation";
    }

    setFormValidation({
      ...formValidation,
      appName: errors.appName,
      appNameText: errors.appNameText,
      appRNC: errors.appRNC,
      appRNCText: errors.appRNCText,
      responsibleId: errors.responsibleId,
      responsibleIdText: errors.responsibleIdText
    });

    if (!isItValid && firstErrorTab) {
      setValue(firstErrorTab); // Cambiar a la pestaña con el primer error
    }

    return isItValid;
  };

  const SaveForm = async () => {
    let isItValid = false

    if ((whatIsThisFor === 0 || whatIsThisFor === 5)) {
      isItValid = ValidateForm();

    } else if (whatIsThisFor === 6) {
      if (!isClient) {
        isItValid = ValidateFormApp();
      }

    }
    else {
      isItValid = isFormValid();
    }

    if (isItValid) {
      setIsLoading(true);

      if (whatIsThisFor === 0) {
        setLoadingMessage('Esto tomará unos segundos. Estamos creando la aplicación...');
      } else if (whatIsThisFor === 2) {
        setLoadingMessage('Actualizando aplicación...');
      } else if (whatIsThisFor === 3) {
        setLoadingMessage('Eliminando aplicación...');
      } else if (whatIsThisFor === 4) {
        setLoadingMessage('Cambiando estado...');
      } else if (whatIsThisFor === 5) {
        setLoadingMessage('Actualizando cliente...');
      } else if (whatIsThisFor === 6) {
        setLoadingMessage('Actualizando aplicación...');
      }

      try {
        if (whatIsThisFor === 0) {

          if (isClient) {
            const params = {
              ClientType: clientInformationForm.ClientType,
              BusinessName: clientInformationForm.BusinessName,
              BusinessRNC: clientInformationForm.BusinessRNC,
              BusinessAdress: clientInformationForm.BusinessAdress,
              BusinessCountry: clientInformationForm.BusinessCountry,
              BusinessCity: clientInformationForm.BusinessCity,
              BusinessState: clientInformationForm.BusinessState,
              BusinessPhone: clientInformationForm.BusinessPhone,
              BusinessEmail: clientInformationForm.BusinessEmail,
              ContactName: clientInformationForm.ContactName,
              ContactPhone: clientInformationForm.ContactPhone,
              ContactEmail: clientInformationForm.ContactEmail
            }

            //TODO: revisar si es necesario x
            await CreateClient(params).then(async (client) => {
              let oldClientCode = ''

              if (String(client.Message).includes('cliente ya existe en la base de datos')) {
                await GetCustomerByRnc(clientInformationForm.BusinessRNC).then((res) => {
                  client.No = res.ClientCode
                  client.Primary_Contact_No = res.PrimaryContactNumber
                })
              }

              const clientParams: ClientParams = {
                clientCode: client.No,
                contactCode: client.Primary_Contact_No,
              }

              /*const NewNoticficationParams = {
                  Description: `Cliente de ventafiel creado, Favor crear Contrato, Código: ${client.No}`,
                  RelatedEntityID: `Código Cliente: ${client.No}`,
                  DepartmentFor: "Contabilidad",
                  Motivo: "Creacion Cliente"
              }

              await CreateMagynetNotification(NewNoticficationParams)*/

              await fn_CreateEmpresaInVentafiel(clientParams)

              ContratoExiste(client.No).then(async (exists) => {
                if (!(exists as string).includes('CONTR') && oldClientCode !== client.No) {
                  oldClientCode = client.No

                  await CrearSolicitudContabilidad({
                    clientCode: client.No,
                  })
                }
              })


            }).catch(async (client) => {
              let oldClientCode = ''


              await GetCustomerByRnc(clientInformationForm.BusinessRNC).then((res) => {
                client.No = res.ClientCode
                client.Primary_Contact_No = res.PrimaryContactNumber
              })

              const clientParams: ClientParams = {
                clientCode: client.No,
                contactCode: client.Primary_Contact_No
              }

              /*const NewNoticficationParams = {
                  Description: `Cliente de ventafiel creado, Favor crear Contrato, Código: ${client.No}`,
                  RelatedEntityID: `Código Cliente: ${client.No}`,
                  DepartmentFor: "Contabilidad",
                  Motivo: "Creacion Cliente"
              }

              await CreateMagynetNotification(NewNoticficationParams)*/

              try {
                await fn_CreateEmpresaInVentafiel(clientParams)

                ContratoExiste(client.No).then(async (exists) => {
                  if (!(exists as string).includes('CONTR') && oldClientCode !== client.No) {
                    oldClientCode = client.No

                    await CrearSolicitudContabilidad({
                      clientCode: client.No,
                    })
                  }
                })
              } catch (error) {

              }
            })
          } else {
            await fn_CreateEmpresaInVentafiel({} as ClientParams)

          }
        }

        // La solicitud de mercadeo solo corresponde a la creación de una nueva aplicación.
        if (whatIsThisFor === 0) {
          try {
            await CrearSolicitudMercadeo({
              creadoPor: valor.empresaName,
              vendedor: clientInformationForm.ContactName,
              prospecto: clientInformationForm.BusinessName,
              appName: getSolicitudMercadeoAppName(clientInformationForm.AppName, formData.appName)
            })
          } catch (error) {
            console.error('Error creando la solicitud de mercadeo:', error)
            Swal.fire({
              icon: 'warning',
              title: 'Solicitud de mercadeo no registrada',
              text: 'La aplicación se creó, pero la solicitud de mercadeo no se pudo registrar.'
            })
          }
        }

        if (whatIsThisFor === 2) {
          await UpdateAppInfo(formData).then(() => {
            Swal.fire({
              icon: 'success',
              title: TraduccionPages(params).Messages.Creado.Titulo,
              text: TraduccionPages(params).Messages.Creado.Mensaje
            })
            handleClose(true);
          }).catch(() => {
            Swal.fire({
              icon: 'error',
              title: TraduccionPages(params).Messages.Creado.Error.Titulo,
              text: TraduccionPages(params).Messages.Creado.Error.Mensaje
            })
          })
        }

        if (whatIsThisFor === 3) {
          await DisableAppInfo(formData).then(() => {
            Swal.fire({
              icon: 'success',
              title: TraduccionPages(params).Messages.Eliminado.Titulo,
              text: TraduccionPages(params).Messages.Eliminado.Mensaje
            })
            handleClose(true);
          }).catch(() => {
            Swal.fire({
              icon: 'error',
              title: TraduccionPages(params).Messages.Eliminado.Error.Titulo,
              text: TraduccionPages(params).Messages.Eliminado.Error.Mensaje
            })
          })
        }

        if (whatIsThisFor === 4) {
          await NextStatusApp(formData).then(() => {
            if (formData.appStatus == 1 && initialStatus != 1) {
              CrearSolicitudInnovacionApp({
                appName: formData.appName,
                currentUserId: userId
              }).then((e) => {
                ReasignarSolicitudInnovacion({
                  internalRequestId: Number(e.Id),
                })
              })
            }

            Swal.fire({
              icon: 'success',
              title: TraduccionPages(params).Messages.CambioEstado.Titulo,
              text: TraduccionPages(params).Messages.CambioEstado.Mensaje
            })
            handleClose(true);
          }).catch(() => {
            Swal.fire({
              icon: 'error',
              title: TraduccionPages(params).Messages.CambioEstado.Error.Titulo,
              text: TraduccionPages(params).Messages.CambioEstado.Error.Mensaje
            })
            handleClose();
          })
        }

        if (whatIsThisFor === 5) {
          const paramsClient = {
            ClientType: clientInformationForm.ClientType,
            ClientCode: clientInformationForm.ClientCode,
            BusinessName: clientInformationForm.BusinessName,
            BusinessRnc: clientInformationForm.BusinessRNC,
            BusinessAdress: clientInformationForm.BusinessAdress,
            BusinessCountry: clientInformationForm.BusinessCountry,
            BusinessCity: clientInformationForm.BusinessCity,
            BusinessState: clientInformationForm.BusinessState,
            BusinessPhone: clientInformationForm.BusinessPhone,
            BusinessEmail: clientInformationForm.BusinessEmail,
            ContactName: clientInformationForm.ContactName,
            ContactPhone: clientInformationForm.ContactPhone,
            ContactEmail: clientInformationForm.ContactEmail
          }

          const paramsForEmpresa = {
            Empresa: {
              ...paramsClient,
              EmpresaId: RowDataToEdit?.empresaId,
              ReservationType: clientInformationForm.ReservationType
            },
            ProductsSelected: ProductsSelectedId
          }

          const paramsForAppForm = {
            AppName: clientInformationForm.AppName,
            AppContactEmail: clientInformationForm.ContactEmail,
            AppSite: clientInformationForm.AppWebLink,
            AppCategory: clientInformationForm.AppCategory,
            AppPrivacyPolicy: clientInformationForm.AppPrivacyPolices,
            AppShortDescription: clientInformationForm.AppShortDescription,
            AppDescription: clientInformationForm.AppDescription,
            AppLinkStore: "",
            EmpresaId: RowDataToEdit?.empresaId,
            AppInstagram: clientInformationForm.AppInstagram
          }

          const PrincipalContactParams = {
            EmpresaId: !RowDataToEdit?.empresaId ? 0 : RowDataToEdit?.empresaId,
            ContactId: !RowDataToEdit?.principalContact?.id ? 0 : RowDataToEdit?.principalContact?.id,
            ContactName: clientInformationForm.ContactName,
            ContactEmail: clientInformationForm.ContactEmail,
            ContactPhone: clientInformationForm.ContactPhone,
            ContactAdress: clientInformationForm.BusinessAdress,
            BusinessCity: clientInformationForm.BusinessCity,
            BusinessState: clientInformationForm.BusinessState,
            BusinessCountry: clientInformationForm.BusinessCountry
          }

          let success = true
          let successCount = 0
          let message = ""

          await UpdateClient(paramsClient).then(() => {
            //success = true
            successCount++
            message += "Cliente actualizado correctamente"
          }).catch(() => {
            success = false
            message += "\nError al actualizar el cliente"
          })
          await UpdateEmpresa(paramsForEmpresa).then(() => {
            //success = true
            successCount++
            message += "\nEmpresa actualizada correctamente"
          }).catch(() => {
            success = false
            message += "\nError al actualizar la empresa"
          })
          await UpdateContactoInEmpresaVentafiel(PrincipalContactParams).then(() => {
            //success = true
            successCount++
            message += "\nContacto actualizado correctamente"
          }).catch(() => {
            success = false
            message += "\nError al actualizar el contacto"
          })
          await UpdateAppForm(paramsForAppForm).then(() => {
            //success = true
            successCount++
            message += "\nApp actualizada correctamente"
          }).catch(() => {
            success = false
            message += "\nError al actualizar la app"
          })

          if (success && successCount === 4) {
            Swal.fire({
              icon: 'success',
              title: "Actualización exitosa",
              text: message
            })
          }
          else {
            Swal.fire({
              icon: 'error',
              title: "Error en alguna de las actualizaciones",
              text: message
            })
          }
        }

        if (whatIsThisFor === 6) {
          const paramsClient = {
            ClientType: clientInformationForm.ClientType,
            ClientCode: clientInformationForm.ClientCode,
            BusinessName: clientInformationForm.BusinessName,
            BusinessRnc: clientInformationForm.BusinessRNC,
            BusinessAdress: clientInformationForm.BusinessAdress,
            BusinessCountry: clientInformationForm.BusinessCountry,
            BusinessCity: clientInformationForm.BusinessCity,
            BusinessState: clientInformationForm.BusinessState,
            BusinessPhone: clientInformationForm.BusinessPhone,
            BusinessEmail: clientInformationForm.BusinessEmail,
            ContactName: clientInformationForm.ContactName,
            ContactPhone: clientInformationForm.ContactPhone,
            ContactEmail: clientInformationForm.ContactEmail
          }

          const paramsForEmpresa = {
            Empresa: {
              ...paramsClient,
              EmpresaId: RowDataToEdit?.empresaId,
              ReservationType: clientInformationForm.ReservationType
            },
            ProductsSelected: ProductsSelectedId
          }

          const paramsForAppForm = {
            AppName: clientInformationForm.AppName,
            AppContactEmail: clientInformationForm.ContactEmail,
            AppSite: clientInformationForm.AppWebLink,
            AppCategory: clientInformationForm.AppCategory,
            AppPrivacyPolicy: clientInformationForm.AppPrivacyPolices,
            AppShortDescription: clientInformationForm.AppShortDescription,
            AppDescription: clientInformationForm.AppDescription,
            AppLinkStore: "",
            EmpresaId: RowDataToEdit?.empresaId,
            AppInstagram: clientInformationForm.AppInstagram
          }

          let success = true
          let successCount = 0
          let message = ""

          await UpdateProductos(paramsForEmpresa).then(() => {
            //success = true
            successCount++
            message += "\nProductos actualizados correctamente"
          }).catch(() => {
            success = false
            message += "\nError al actualizar los productos"
          })
          await UpdateAppForm({ ...paramsForAppForm, AppName: RowDataToEdit?.appForm?.nombre }).then(() => {
            //success = true
            successCount++
            message += "\nApp actualizada correctamente"
          }).catch(() => {
            success = false
            message += "\nError al actualizar la app"
          })

          if (success && successCount === 2) {
            Swal.fire({
              icon: 'success',
              title: "Actualización exitosa",
              text: message
            })
          }
          else {
            Swal.fire({
              icon: 'error',
              title: "Error en alguna de las actualizaciones",
              text: message
            })
          }
        }

        handleClose(true);
      } finally {
        setIsLoading(false);
        setLoadingMessage('');
      }
    }
  }

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const filteredProspects = prospectSelect.filter(prospect =>
    prospect.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // del formulario de creacion de clientes


  const fn_CreateEmpresaInVentafiel = async (clientParams: ClientParams) => {
    const paramsEmpresa = {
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
        TipoEmpresaMarketplace: clientInformationForm.TipoEmpresaMarketplace,
        clientCode: clientParams.clientCode || dataForClient?.contactCode || dataForClient?.code || '',
        contactCode: clientParams.contactCode || dataForClient?.contactCode || '',
        prospectCode: formData.prospectCode || dataForClient?.code || '',
      }
    }

    if (isClient) {

      const empresaid = await GetEmpresaByRnc(clientInformationForm.BusinessRNC)

      if (empresaid != 0 && empresaid !== undefined) {
        await fn_CreatePrimaryContact(empresaid)
      }
    } else {
      await CreateEmpresaInVentafiel(paramsEmpresa).then(async (empresa) => {
        await fn_CreateAppForm(empresa.empresacreada.empresaid);

        //await fn_CreatePrimaryContact(empresa.empresacreada.empresaid)
      }).catch(async () => {

        const empresaid = await GetEmpresaByRnc(clientInformationForm.BusinessRNC)


        await fn_CreatePrimaryContact(empresaid)


      })
    }



  }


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
    }

    if (isClient) {
      await CreateContactoInEmpresaVentafiel(params)
    } else {
      await CreateContactoInEmpresaVentafiel(params).then(async () => {
        await fn_CreateAppForm(empresaId);
      })
    }
  }


  const fn_CreateAppForm = async (empresaId: number) => {
    const paramsApp = {
      AppName: clientInformationForm.AppName,
      AppContactEmail: clientInformationForm.ContactEmail,
      AppSite: clientInformationForm.AppWebLink,
      AppCategory: clientInformationForm.AppCategory,
      AppPrivacyPolicy: clientInformationForm.AppPrivacyPolices,
      AppShortDescription: clientInformationForm.AppShortDescription,
      AppDescription: clientInformationForm.AppDescription,
      AppLinkStore: "",
      EmpresaId: empresaId
    }

    await CreateAppForm(paramsApp).then(async () => {
      await PostNewApp({ ...formData, TipoMarketplace: tipoMarketplace, contactCode: dataForClient?.contactCode, code: dataForClient?.code }).then(async () => {
        Swal.fire({
          icon: 'success',
          title: 'Aplicación creada',
          text: 'La aplicación se ha creado correctamente'
        })
        handleClose(true);
      }).catch(() => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Ha ocurrido un error al crear la aplicación'
        })
      })
    });
  }

  const ValidateForm = () => {
    const validationResult = validateForm(clientInformationForm);

    setValidationErrors(validationResult.errors);

    if (!validationResult.isValid && validationResult.firstErrorTab) {
      setValue(validationResult.firstErrorTab);
    }


    return validationResult.isValid;
  }

  const ValidateFormApp = () => {
    const validationResult = validateFormApp(clientInformationForm);

    if (!isClient) {
      setValidationErrors(validationResult.errors);
    }


    if (!validationResult.isValid && validationResult.firstErrorTab) {
      setValue(validationResult.firstErrorTab);
    }


    return validationResult.isValid;
  }

  const handleProductsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { target: { value, checked } } = event;

    if (typeof value === 'string') {
      if (checked) {
        setProductsSelected([...ProductsSelected, value]);
      } else {
        setProductsSelected(ProductsSelected.filter(produc => produc.toLowerCase() !== value.toLowerCase()));
      }
    }
    else {
      setProductsSelected(value);
    }
  };

  const handleReservetionChange = (event: ChangeEvent<HTMLInputElement>) => {
    setclientInformationForm(prevForm => ({
      ...prevForm,
      ReservationType: event.target.value
    }))
  };

  const onChangingAppName = (value: string) => {
    setclientInformationForm(prevForm => ({
      ...prevForm,
      AppName: value
    }))
    setFormData({ ...formData, appName: value })
  }

  const OnInstagramChange = (value: string) => {
    setclientInformationForm(prevForm => ({
      ...prevForm,
      AppInstagram: value,
      SocialNetOrSiteLink: value
    }))
  }

  useEffect(() => {
    ProductsSelected
  }, [ProductsSelected])

  return (
    <React.Fragment>
      {/* <Button variant="outlined" onClick={handleClickOpen}>
                Open dialog
            </Button> */}
      <BootstrapDialog
        onClose={() => handleClose()}
        aria-labelledby="customized-dialog-title"
        open={open}
        fullWidth
        maxWidth={whatIsThisFor === 1 ? 'lg' : (whatIsThisFor === 0 || whatIsThisFor === 5 || whatIsThisFor === 6) ? 'xl' : 'sm'}
        style={{ width: '100%' }}
      >
        <DialogTitle sx={{ m: 0, p: 2, textAlign: 'center' }} id="customized-dialog-title" >
          {whatIsThisFor === 0 && TraduccionPages(params).AppModule.NuevaApp.Titulo}
          {whatIsThisFor === 1 && TraduccionPages(params).AppModule.VerDetalles.Titulo}
          {whatIsThisFor === 2 && TraduccionPages(params).AppModule.ModificarApp.Titulo}
          {whatIsThisFor === 3 && TraduccionPages(params).AppModule.EliminarApp.Titulo}
          {whatIsThisFor === 4 && TraduccionPages(params).AppModule.CambiarEstado.Titulo}
          {whatIsThisFor === 5 && 'Editar Cliente'}
          {whatIsThisFor === 6 && 'Editar Aplicación'}
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={() => handleClose()}
          disabled={isLoading}
          sx={(theme) => ({
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme.palette.grey[500],
          })}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent color='red' sx={{ m: 10, p: 10 }}>
          {isLoading ? (
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '400px',
              gap: 3
            }}>
              <img
                src="/images/loadingAnimation.gif"
                alt="Cargando..."
                style={{ width: '400px', height: '300px' }}
              />
              <Typography variant="h4" color="primary">
                {loadingMessage}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ width: '100%', typography: 'body1' }}>
              <TabContext value={value} >
                <Box sx={{ borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'center' }} className='mb-5'>
                  {(whatIsThisFor === 0 || whatIsThisFor === 5 || whatIsThisFor === 6) &&
                    <TabList onChange={handleChange} aria-label="lab API tabs example" >
                      {((whatIsThisFor !== 0 && whatIsThisFor !== 5 && whatIsThisFor !== 6) && isClient) && <Tab label="Creacion App" value="AppCreation" />}
                      {((whatIsThisFor === 0 || whatIsThisFor === 5) && isClient) && <Tab label="Información del Cliente" value="Cliente" />}
                      {((whatIsThisFor === 0 || whatIsThisFor === 5) && isClient) && <Tab label="Información del Contacto" value="Contact" />}
                      {((whatIsThisFor === 0 || whatIsThisFor === 5 || whatIsThisFor === 6) && !isClient) && <Tab label="Información de la App" value="App" />}
                      {((whatIsThisFor === 0 || whatIsThisFor === 5 || whatIsThisFor === 6) && !isClient) && <Tab label="Información de Productos" value="Product" />}
                    </TabList>
                  }
                </Box>

                {whatIsThisFor !== 6 && <TabPanel value="AppCreation">
                  {whatIsThisFor === 3 ? (
                    <Grid container spacing={2}>
                      <Grid item xs={1}>
                        <Icon style={{ color: 'red' }} className='tabler-alert-triangle'></Icon>
                      </Grid>
                      <Grid item xs={11}>
                        <Typography variant='subtitle1' fontWeight={600} fontSize={16} color={'red'}> {TraduccionPages(params).AppModule.EliminarApp.Descripcion} </Typography>
                      </Grid>
                    </Grid>
                  ) : whatIsThisFor === 4 ? (
                    <Grid container spacing={2}>
                      {/* <Grid item xs={1}>

                                        <Icon style={{ color: 'orange' }} className='tabler-alert-triangle'></Icon>
                                    </Grid>
                                    <Grid item xs={11} marginBottom={10}>
                                        <Typography variant='subtitle1' fontWeight={600} fontSize={16} color={'orange'}> Desea cambiar el Estado o Responsable de esta App ? </Typography>
                                    </Grid> */}
                      <Grid item xs={6}>
                        <CustomTextField select
                          label={TraduccionPages(params).AppModule.Tabla.Encabezados[3]}
                          size='small'
                          value={stateSelected} onChange={e => { setFormData({ ...formData, appStatus: Number(e.target.value) }); setStateSelected(Number(e.target.value)) }} className='is-[250px]'>
                          <MenuItem value={5} >
                            {TraduccionPages(params).AppModule.Status_list[1]}
                          </MenuItem>
                          <MenuItem value={0} >
                            {TraduccionPages(params).AppModule.Status_list[2]}
                          </MenuItem>
                          <MenuItem value={1} >
                            {TraduccionPages(params).AppModule.Status_list[3]}
                          </MenuItem>
                          <MenuItem value={4} >
                            {TraduccionPages(params).AppModule.Status_list[10]}
                          </MenuItem>
                          <MenuItem value={10} >
                            {TraduccionPages(params).AppModule.Status_list[11]}
                          </MenuItem>
                          <MenuItem value={2} >
                            {TraduccionPages(params).AppModule.Status_list[4]}
                          </MenuItem>
                          <MenuItem value={6} >
                            {TraduccionPages(params).AppModule.Status_list[6]}
                          </MenuItem>
                          <MenuItem value={8} >
                            {TraduccionPages(params).AppModule.Status_list[8]}
                          </MenuItem>
                          <MenuItem value={3} >
                            {TraduccionPages(params).AppModule.Status_list[5]}
                          </MenuItem>

                          <MenuItem value={7} >
                            {TraduccionPages(params).AppModule.Status_list[7]}
                          </MenuItem>
                          <MenuItem value={9} >
                            {TraduccionPages(params).AppModule.Status_list[9]}
                          </MenuItem>

                          {/* {supervisores.map(option => (
                                            <MenuItem key={option.supervisorData.sellerId} value={option.supervisorData.sellerId}>
                                                <div className='flex items-center'>
                                                    <div className='mr-2'>
                                                        {getFilterAvatar({ avatar: option.supervisorData.foto })}
                                                    </div>
                                                    <span>{option.supervisorData.nombre}</span>
                                                </div>
                                            </MenuItem>
                                        ))} */}
                        </CustomTextField>
                      </Grid>
                      <Grid item xs={6}>
                        <CustomSelectVendedores selectedSeller={formData.responsibleId?.toString()} label="Responsable" supervisor={4} onSellerSelect={handleSellerSelect} />
                      </Grid>
                    </Grid>
                  ) : (
                    <Box
                      component="form"
                      sx={{ '& .MuiTextField-root': { m: 1, width: '100%' } }}
                      noValidate
                      autoComplete="off"
                      style={{ display: 'flex', justifyContent: 'center' }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={3}>
                          <CustomTextField
                            error={!formValidation.appName}
                            id="outlined-error-helper-text"
                            label={TraduccionPages(params).AppModule.VerDetalles.Inputs.NombreApp}
                            required
                            size='small'

                            // disabled={(whatIsThisFor === 0 && !!formData.appName) || whatIsThisFor === 1}
                            defaultValue={formData.appName || ""}
                            onInput={validate_appName}
                            onBlur={validate_appName}
                            onChange={e => { setFormData({ ...formData, appName: e.target.value }) }}

                            // defaultValue="Hello World"
                            helperText={formValidation.appNameText}
                          />
                        </Grid>
                        <Grid item xs={3}>
                          <CustomTextField
                            error={!formValidation.appRNC}
                            id="outlined-error-helper-text"
                            label={'RNC'}
                            required
                            size='small'

                            // disabled={whatIsThisFor === 2} // Disable when in modify mode
                            defaultValue={formData.appRNC || ""}
                            onInput={validate_appRNC}
                            onBlur={validate_appRNC}
                            onChange={e => { setFormData({ ...formData, appRNC: e.target.value }) }}
                            helperText={formValidation.appNameText}
                          />
                        </Grid>
                        <Grid item xs={3}>
                          <CustomTextField
                            select
                            label={'Prospecto'}
                            size='small'
                            style={{ width: '100%' }}
                            fullWidth
                            defaultValue={formData.prospectCode}
                            value={formData.prospectCode}
                            onChange={e => setFormData({ ...formData, prospectCode: e.target.value })}
                            onInput={e => e.stopPropagation()}
                            onKeyDown={e => e.stopPropagation()}
                            onKeyDownCapture={e => e.stopPropagation()}
                            onKeyUp={e => e.stopPropagation()}
                            onKeyUpCapture={e => e.stopPropagation()}
                            className='is-[250px]'
                            disabled={disableProspectSelector}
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
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                                onMouseDown={e => e.stopPropagation()} // También evita el cierre
                              />
                            </MenuItem>

                            {/* Opciones filtradas */}
                            {filteredProspects.map((prospect) => (
                              <MenuItem key={prospect.contactCode} value={prospect.contactCode}>
                                {prospect.companyName}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        </Grid>
                        <Grid item xs={3}>
                          <CustomTextField select
                            fullWidth
                            style={{ width: '100%' }}
                            label='Categoria'//{TraduccionPages(params).AppModule.Tabla.Encabezados[3]}
                            size='small'
                            defaultValue={formData.internalCategory}
                            value={formData.internalCategory}
                            onChange={e => { setFormData({ ...formData, internalCategory: Number(e.target.value) }) }}

                            // disabled={(whatIsThisFor === 0 && !!formData.internalCategory) || whatIsThisFor === 1}
                            className='is-[250px]'
                          >

                            <MenuItem value={0} >
                              {/* Ventafiel-R */}
                              Restaurante
                            </MenuItem>
                            <MenuItem value={1} >
                              {/* Ventafiel-PS */}
                              Servicios Profesionales
                            </MenuItem>
                            <MenuItem value={2} >
                              {/* Ventafiel-ES */}
                              Servicios Empresariales
                            </MenuItem>
                            <MenuItem value={3} >
                              Industria
                            </MenuItem>
                            <MenuItem value={4} >
                              Tienda
                            </MenuItem>

                            {/* {supervisores.map(option => (
                                                                <MenuItem key={option.supervisorData.sellerId} value={option.supervisorData.sellerId}>
                                                                    <div className='flex items-center'>
                                                                        <div className='mr-2'>
                                                                            {getFilterAvatar({ avatar: option.supervisorData.foto })}
                                                                        </div>
                                                                        <span>{option.supervisorData.nombre}</span>
                                                                    </div>
                                                                </MenuItem>
                                                            ))} */}
                          </CustomTextField>
                        </Grid>
                        {
                          whatIsThisFor === 1 &&

                          //App - Opciones - Ver Detalles
                          <Grid item xs={12}>
                            <AppInformationForm
                              clientInformationForm={clientInformationForm}
                              setclientInformationForm={setclientInformationForm}
                              validationErros={validationErros}
                              Category={Category}
                              OnInstagramChange={OnInstagramChange}
                              disabled={whatIsThisFor === 1}
                              empresaid={dataForForm.empresaid}
                              loadDataFromAPI={whatIsThisFor === 1 || whatIsThisFor === 6}
                            />
                            <TableHistoryStatusApp dataAppStatusHistory={[...DataAppStatusHistory]} />
                          </Grid>
                        }
                      </Grid>
                    </Box>


                  )}
                </TabPanel>}

                {/* Tab Información del Cliente */}
                <TabPanel value="Cliente">
                  <ClientInfoTab
                    clientInformationForm={clientInformationForm}
                    setclientInformationForm={setclientInformationForm}
                    validationErros={validationErros}
                    formData={formData}
                    setFormData={setFormData}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    filteredProspects={filteredProspects}
                    disableProspectSelector={disableProspectSelector}
                    pais={pais}
                    setPaisId={setPaisId}
                    TraduccionPages={TraduccionPages}
                    params={params}
                  />
                </TabPanel>

                {/* Tab Información de Contacto */}

                <TabPanel value="Contact">
                  <ContactInfoTab
                    clientInformationForm={clientInformationForm}
                    setclientInformationForm={setclientInformationForm}
                    validationErros={validationErros}
                    whatIsThisFor={whatIsThisFor}
                    TraduccionPages={TraduccionPages}
                    params={params}
                  />
                </TabPanel>

                {/* Tab Información de la App */}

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
                    <Grid item xs={11}>
                      {Products.some(product => product.tipoServicio === 'Ventafiel_Module') && (
                        <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 2, md: 2 }} className='flex justify-center mt-3'>
                          <Grid item xs={12}>
                            <Typography fontSize={16}>Modulos Ventafiel</Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Divider />
                          </Grid>
                          {Products.filter((product) => product.tipoServicio === 'Ventafiel_Module').map((product) => (

                            // <MenuItem key={product.servicioid} value={product.nombre}>
                            //     <Checkbox checked={ProductsSelected.includes(product.nombre)} />
                            //     <ListItemText primary={product.nombre} />
                            // </MenuItem>

                            <Grid key={product.servicioid} item xs={3}>
                              <Checkbox value={product.nombre} onChange={handleProductsChange} checked={ProductsSelected.includes(product.nombre)} /> {product.nombre}
                            </Grid>
                          ))}
                        </Grid>
                      )}

                      {ProductsSelected.includes("Reservaciones") && (
                        <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }} className='mt-5 mb-5'>
                          {/* <Grid item xs={12}>
                                                            <Divider />

                                                        </Grid> */}
                          <Grid item xs={12}>
                            <Typography fontSize={16}>Tipos de Reservaciones</Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Divider />
                          </Grid>
                          <Grid item xs={3}>
                            <Radio value={'0'} disabled onChange={handleReservetionChange} checked={clientInformationForm.ReservationType == '0'} /> Reservacion Espacio
                          </Grid>
                          <Grid item xs={3}>
                            <Radio value={'1'} disabled onChange={handleReservetionChange} checked={clientInformationForm.ReservationType == '1'} /> Reservacion Personal
                          </Grid>
                          <Grid item xs={3}>
                            <Radio value={'2'} disabled onChange={handleReservetionChange} checked={clientInformationForm.ReservationType == '2'} /> Reservacion Empresarial
                          </Grid>



                          {/* <Grid item xs={12}>
                                                            <Divider />

                                                        </Grid> */}

                        </Grid>
                      )}

                      {Products.some(product => product.tipoServicio === 'Other_Services') && (
                        <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 2, md: 2 }} className='flex justify-center mt-5'>
                          <Grid item xs={12}>
                            <Typography fontSize={16}>Otros Servicios</Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Divider />
                          </Grid>
                          {Products.filter((product) => product.tipoServicio === 'Other_Services').map((product) => (

                            // <MenuItem key={product.servicioid} value={product.nombre}>
                            //     <Checkbox checked={ProductsSelected.includes(product.nombre)} />
                            //     <ListItemText primary={product.nombre} />
                            // </MenuItem>

                            <Grid key={product.servicioid} item xs={2}>
                              <Checkbox value={product.nombre} onChange={handleProductsChange} checked={ProductsSelected.includes(product.nombre)} /> {product.nombre}
                            </Grid>
                          ))}
                        </Grid>
                      )}

                      {Products.some(product => product.tipoServicio === 'Ventafiel_Administration') && (
                        <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 2, md: 2 }} className='flex justify-center mt-5 hidden'>
                          <Grid item xs={12}>
                            <Typography fontSize={16}>Administración</Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Divider />
                          </Grid>
                          {Products.filter((product) => product.tipoServicio === 'Ventafiel_Administration').map((product) => (

                            // <MenuItem key={product.servicioid} value={product.nombre}>
                            //     <Checkbox checked={ProductsSelected.includes(product.nombre)} />
                            //     <ListItemText primary={product.nombre} />
                            // </MenuItem>

                            <Grid key={product.servicioid} item xs={3}>
                              <Checkbox value={product.nombre} onChange={handleProductsChange} checked={ProductsSelected.includes(product.nombre)} /> {product.nombre}
                            </Grid>
                          ))}
                        </Grid>
                      )}
                    </Grid>
                  </Grid>
                </TabPanel>
              </TabContext>
            </Box>
          )}
        </DialogContent>
        <DialogActions style={{ display: 'flex', justifyContent: 'center' }} sx={{ mb: 5, pb: 5 }}>
          <Button variant='contained' color='inherit' autoFocus onClick={() => handleClose()} disabled={isLoading}>
            {TraduccionPages(params).AppModule.Buttons.Cancelar}
          </Button>
          <Button autoFocus variant='contained' onClick={SaveForm} disabled={whatIsThisFor === 1 || isLoading}>
            {isLoading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} color="inherit" />
                <span>Procesando...</span>
              </Box>
            ) : (
              whatIsThisFor === 3 ? TraduccionPages(params).AppModule.Actions_Helper.Eliminar : whatIsThisFor === 4 ? TraduccionPages(params).AppModule.Buttons.Continuar :
                TraduccionPages(params).AppModule.Buttons.Guardar
            )}
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </React.Fragment>
  );
}
