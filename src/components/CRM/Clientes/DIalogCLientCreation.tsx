import * as React from 'react'

// React Imports
import { useState, useEffect, useRef/*, FormEvent*/ } from 'react'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

// MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

//import DialogContentText from '@mui/material/DialogContentText'
import Grid from '@mui/material/Grid';

// import Countries from '@/components/CRM/Clientes/ClientInformationData/CountriesList.js'

// Component Imports
import Box from '@mui/material/Box'
import CustomTextField from '@core/components/mui/TextField'
import MenuItem from '@mui/material/MenuItem'

// import { Row, Col, Form, FormGroup, FormLabel, FormControl } from "react-bootstrap";
// import ClientInformationStyle from "./ClientInformationStyle.module.css"
import { atom, useAtom } from 'jotai'

//import { useResetAtom } from 'jotai/utils'
import {
  CreateClient, UpdateClient, UpdateEmpresa, CreateEmpresaInVentafiel, CreateContactoInEmpresaVentafiel, UpdateContactoInEmpresaVentafiel,
  CreateAppForm, UpdateAppForm, GetAllProducts, GetReservationTypes, GetAppCategories
} from '@/libs/CRMApi/ClientesRequestApi'
import type { ClientesInfo } from '@/types/apps/CRM/ClientesTableTypes'
import { GetCiudad, GetPais } from '@/libs/CRMApi/VendedoresRequest'
import type { Ciudad, Pais } from '@/types/apps/CRM/VendedoresTableTypes'
import Divider from '@mui/material/Divider';

//#region imports para el list transfer de productos

// import List from '@mui/material/List';
// import Card from '@mui/material/Card';
// import CardHeader from '@mui/material/CardHeader';
// import ListItemButton from '@mui/material/ListItemButton';
// import ListItemText from '@mui/material/ListItemText';
// import ListItemIcon from '@mui/material/ListItemIcon';
// import Checkbox from '@mui/material/Checkbox';

//#endregion

import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import ListItemText from '@mui/material/ListItemText';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import Checkbox from '@mui/material/Checkbox';

// import { type Theme, useTheme } from '@mui/material/styles';
// import OutlinedInput from '@mui/material/OutlinedInput';
// import InputLabel from '@mui/material/InputLabel';
// import FormControl from '@mui/material/FormControl';
// import Select, { type SelectChangeEvent } from '@mui/material/Select';
// import Chip from '@mui/material/Chip';
//import { them } from '../../../@menu/horizontal-menu/index';
//import { useEmpresaid } from '../../../store/useStore';

export const RunSubmitFormAtom = atom<boolean>(false)

//const ClientInformationFormValidationAtom = atom<boolean>(false)

type ClientInformation = {
  ClientType: number,
  ClientCode: string
  BusinessName: string,
  BusinessRNC: string,
  BusinessAdress: string,
  BusinessCountry: string,
  BusinessCity: string,
  BusinessState: string,
  BusinessPhone: string,
  BusinessEmail: string,
  ContactName: string,
  ContactPhone: string,
  ContactEmail: string,
  SocialNetOrSiteLink: string,
  AppName: string,
  AppCategory: string,
  AppWebLink: string,
  AppShortDescription: string,
  AppDescription: string,
  AppPrivacyPolices: string,
  ProductType: string[],
  ReservationType: string,

}

type Product = {
  servicioid: number,
  nombre: string
}

type ReservationType = {
  id: number,
  nombre: string
}

type AppCategory = {
  id: number,
  category: string

}

type ClientParams = {
  clientCode: string
  contactCode: string
}

export const ClientInformationForm = atom<ClientInformation>({
  ClientType: 1,
  ClientCode: '',
  BusinessName: '',
  BusinessRNC: '',
  BusinessAdress: '',
  BusinessCountry: 'DO',
  BusinessCity: '',
  BusinessState: '',
  BusinessPhone: '',
  BusinessEmail: '',
  ContactName: '',
  ContactPhone: '',
  ContactEmail: '',
  SocialNetOrSiteLink: '',
  AppName: '',
  AppCategory: '',
  AppWebLink: '',
  AppShortDescription: '',
  AppDescription: '',
  AppPrivacyPolices: '',
  ProductType: [],
  ReservationType: ''
});

const ValidationErrorsAtom = atom({
  ClientType: '',
  BusinessName: '',
  BusinessRNC: '',
  BusinessAdress: '',
  BusinessCountry: '',
  BusinessCity: '',
  BusinessState: '',
  BusinessPhone: '',
  BusinessEmail: '',
  ContactName: '',
  ContactPhone: '',
  ContactEmail: '',
  SocialNetOrSiteLink: '',
  AppName: '',
  AppCategory: '',
  AppWebLink: '',
  AppShortDescription: '',
  AppDescription: '',
  AppPrivacyPolices: '',
  ProductType: '',
  ReservationType: ''
})

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;

const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

// const names = [
//   'Oliver Hansen',
//   'Van Henry',
//   'April Tucker',
//   'Ralph Hubbard',
//   'Omar Alexander',
//   'Carlos Abbott',
//   'Miriam Wagner',
//   'Bradley Wilkerson',
//   'Virginia Andrews',
//   'Kelly Snyder',
// ];

// const ITEM_HEIGHT = 48;
// const ITEM_PADDING_TOP = 8;

// const MenuProps = {
//   PaperProps: {
//     style: {
//       maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
//       width: 250,
//     },
//   },
// };

// const names = [
//   'Oliver Hansen',
//   'Van Henry',
//   'April Tucker',
//   'Ralph Hubbard',
//   'Omar Alexander',
//   'Carlos Abbott',
//   'Miriam Wagner',
//   'Bradley Wilkerson',
//   'Virginia Andrews',
//   'Kelly Snyder',
// ];

// function getStyles(name: string, personName: readonly string[], theme: Theme) {
//   return {
//     fontWeight: personName.includes(name)
//       ? theme.typography.fontWeightMedium
//       : theme.typography.fontWeightRegular,
//   };
// }


// interface formValidation {

// }

interface props {
  openClientCreationModal: boolean
  ClientFormType: number
  RowDataToEdit?: ClientesInfo
  closeClientCreationModal: (val: boolean) => void
}

//#region funciones para el list transfer de productos
// function not(a: readonly number[], b: readonly number[]) {
//   return a.filter((value) => !b.includes(value));
// }

// function intersection(a: readonly number[], b: readonly number[]) {
//   return a.filter((value) => b.includes(value));
// }

// function union(a: readonly number[], b: readonly number[]) {
//   return [...a, ...not(b, a)];
// }

//#endregion

// Main Component
const ClientCreationForm: React.FC<props> = ({ openClientCreationModal, ClientFormType, RowDataToEdit, closeClientCreationModal }: props) => {
  // States
  const [open, setOpen] = useState<boolean>(false)

  const handleClickOpen = () => setOpen(true)

  const handleClose = () => {
    closeClientCreationModal(false);
    setOpen(false)
  }

  const params = useParams()

  //const resetClientInformationForm = useResetAtom(ClientInformationForm)
  //const [FormValidated, setFormValidated] = useAtom(ClientInformationFormValidationAtom)
  //const resetFormValidated = useResetAtom(ClientInformationFormValidationAtom)
  const ClientInformationFormRef = useRef<HTMLFormElement>(null)

  //const [actualBuyingState, setActualBuyingState] = useAtom(ActualBuyingState);
  const [RunSubmitForm/*, setRunSubmitFormAtom*/] = useAtom(RunSubmitFormAtom)

  const [validationErros, setValidationErrors] = useAtom(ValidationErrorsAtom)


  const [pais, setPais] = useState<Array<Pais>>([])
  const [ciudad, setCiudad] = useState<Array<Ciudad>>([])
  const [paisid, setPaisId] = useState(0)

  const [clientInformationForm, setclientInformationForm] = useAtom(ClientInformationForm)

  const [tabValue, setTabValue] = React.useState("Client");


  const [ProductsSelected, setProductsSelected] = React.useState<string[]>([]);
  const [ProductsSelectedId, setProductsSelectedId] = React.useState<string[]>([]);
  const [Products, setProducts] = React.useState<Product[]>([]);
  const [Reservation, setReservation] = React.useState<ReservationType[]>([]);
  const [Category, setCategory] = React.useState<AppCategory[]>([]);



  // const theme = useTheme();
  // const [personName, setPersonName] = React.useState<string[]>([]);




  //#region stados para el List Transfer de Productos
  // const [checked, setChecked] = React.useState<readonly number[]>([]);
  // const [left, setLeft] = React.useState<readonly number[]>([0, 1, 2, 3]);
  // const [right, setRight] = React.useState<readonly number[]>([4, 5, 6, 7]);

  //#endregion

  useEffect(() => {
    GetAppCategoriesAsync();
    GetProductsAsync();
    GetReservationTypesAsync();
  }, [])

  useEffect(() => {
    const productsIds = Products.filter(prod => ProductsSelected.includes(prod.nombre)).map(prod => prod.servicioid.toString())

    setProductsSelectedId(productsIds)

    setclientInformationForm(prevForm => ({
      ...prevForm,
      ProductType: productsIds
    }))
  }, [ProductsSelected])

  useEffect(() => {
  }, [ProductsSelectedId])

  const GetProductsAsync = async () => {
    const products = await GetAllProducts()

    setProducts(products)
  }

  const GetReservationTypesAsync = async () => {
    const products = await GetReservationTypes()


    setReservation(products)
  }

  const GetAppCategoriesAsync = async () => {
    const products = await GetAppCategories()


    setCategory(products)
  }

  useEffect(() => {

    GetPais().then(response => {
      setPais(response)
    })

    if (ClientFormType === 1) {

      if (RowDataToEdit) {

        const productIds: string[] = []

        RowDataToEdit.productsIds?.forEach(productId => {

          productIds.push(productId.toString())
        })


        setclientInformationForm({
          ClientType: 1,
          ClientCode: RowDataToEdit.clientCode || '',
          BusinessName: RowDataToEdit.name || '',
          BusinessRNC: RowDataToEdit.vatRegistrationNumber || '',
          BusinessAdress: RowDataToEdit.address || '',
          BusinessCountry: 'DO',
          BusinessCity: RowDataToEdit.city || '',
          BusinessState: RowDataToEdit.sector || '',
          BusinessPhone: RowDataToEdit.phoneNumber || '',
          BusinessEmail: RowDataToEdit.email || '',
          ContactName: RowDataToEdit.primaryContactName || '',
          ContactPhone: RowDataToEdit.phoneNumber || '',
          ContactEmail: RowDataToEdit.principalContact?.correo || '',
          SocialNetOrSiteLink: RowDataToEdit.webPage || '',
          AppName: RowDataToEdit.appForm?.nombre || '',
          AppCategory: RowDataToEdit.appForm?.categoria || '',
          AppWebLink: RowDataToEdit.appForm?.paginaWeb || '',
          AppShortDescription: RowDataToEdit.appForm?.descripcionBreve || '',
          AppDescription: RowDataToEdit.appForm?.descripcionCompleta || '',
          AppPrivacyPolices: RowDataToEdit.appForm?.politicaPrivacidad || '',
          ProductType: productIds || [],
          ReservationType: RowDataToEdit.reservationId?.toString() || ''
        })

        setProductsSelected(RowDataToEdit.productsNames || [])
      }

    }
    else if (ClientFormType === 0) {
      setclientInformationForm({
        ClientType: 1,
        ClientCode: '',
        BusinessName: '',
        BusinessRNC: '',
        BusinessAdress: '',
        BusinessCountry: 'DO',
        BusinessCity: '',
        BusinessState: '',
        BusinessPhone: '',
        BusinessEmail: '',
        ContactName: '',
        ContactPhone: '',
        ContactEmail: '',
        SocialNetOrSiteLink: '',
        AppName: '',
        AppCategory: '',
        AppWebLink: '',
        AppShortDescription: '',
        AppDescription: '',
        AppPrivacyPolices: '',
        ProductType: [],
        ReservationType: ''
      })
    }

    // const FormType = ClientFormType
    // if{FormType == 1 }{

    // }

    if (openClientCreationModal) {

      handleClickOpen();

    }
  }, [openClientCreationModal, ClientFormType, RowDataToEdit, setclientInformationForm])

  useEffect(() => {
    if (paisid !== 0) {
      GetCiudad(paisid).then(response => {
        setCiudad(response)
      })
    }
  }, [paisid])

  // Functions Form

  useEffect(() => {
    if (RunSubmitForm === true) {
      submitClientInformationForm();
    }
  }, [RunSubmitForm])

  //   const onReset = () => {
  //     resetClientInformationForm();
  //     resetFormValidated();
  //   }

  //#region codigo para el List Transfere de productos

  // const leftChecked = intersection(checked, left);
  // const rightChecked = intersection(checked, right);

  // const handleToggle = (value: number) => () => {
  //   const currentIndex = checked.indexOf(value);
  //   const newChecked = [...checked];

  //   if (currentIndex === -1) {
  //     newChecked.push(value);
  //   } else {
  //     newChecked.splice(currentIndex, 1);
  //   }

  //   setChecked(newChecked);
  // };

  // const numberOfChecked = (items: readonly number[]) =>
  //   intersection(checked, items).length;

  // const handleToggleAll = (items: readonly number[]) => () => {
  //   if (numberOfChecked(items) === items.length) {
  //     setChecked(not(checked, items));
  //   } else {
  //     setChecked(union(checked, items));
  //   }
  // };

  // const handleCheckedRight = () => {
  //   setRight(right.concat(leftChecked));
  //   setLeft(not(left, leftChecked));
  //   setChecked(not(checked, leftChecked));
  // };

  // const handleCheckedLeft = () => {
  //   setLeft(left.concat(rightChecked));
  //   setRight(not(right, rightChecked));
  //   setChecked(not(checked, rightChecked));
  // };

  // const customList = (title: React.ReactNode, items: readonly number[]) => (
  //   <Card>
  //     <CardHeader
  //       sx={{ px: 2, py: 1 }}
  //       avatar={
  //         <Checkbox
  //           onClick={handleToggleAll(items)}
  //           checked={numberOfChecked(items) === items.length && items.length !== 0}
  //           indeterminate={
  //             numberOfChecked(items) !== items.length && numberOfChecked(items) !== 0
  //           }
  //           disabled={items.length === 0}
  //           inputProps={{
  //             'aria-label': 'all items selected',
  //           }}
  //         />
  //       }
  //       title={title}
  //       subheader={`${numberOfChecked(items)}/${items.length} selected`}
  //     />
  //     <Divider />
  //     <List
  //       sx={{
  //         width: 200,
  //         height: 230,
  //         bgcolor: 'background.paper',
  //         overflow: 'auto',
  //       }}
  //       dense
  //       component="div"
  //       role="list"
  //     >
  //       {items.map((value: number) => {
  //         const labelId = `transfer-list-all-item-${value}-label`;

  //         return (
  //           <ListItemButton
  //             key={value}
  //             role="listitem"
  //             onClick={handleToggle(value)}
  //           >
  //             <ListItemIcon>
  //               <Checkbox
  //                 checked={checked.includes(value)}
  //                 tabIndex={-1}
  //                 disableRipple
  //                 inputProps={{
  //                   'aria-labelledby': labelId,
  //                 }}
  //               />
  //             </ListItemIcon>
  //             <ListItemText id={labelId} primary={`List item ${value + 1}`} />
  //           </ListItemButton>
  //         );
  //       })}
  //     </List>
  //   </Card>
  // );

  //#endregion

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {

    setTabValue(newValue);
  };

  const ValidateForm = () => {
    let isValid = true

    const newErrors = {
      ClientType: '',
      BusinessName: '',
      BusinessRNC: '',
      BusinessAdress: '',
      BusinessCountry: '',
      BusinessCity: '',
      BusinessState: '',
      BusinessPhone: '',
      BusinessEmail: '',
      ContactName: '',
      ContactPhone: '',
      ContactEmail: '',
      SocialNetOrSiteLink: '',
      AppName: '',
      AppCategory: '',
      AppWebLink: '',
      AppShortDescription: '',
      AppDescription: '',
      AppPrivacyPolices: '',
      ProductType: '',
      ReservationType: ''
    }

    if (!clientInformationForm.ClientType) {
      newErrors.ClientType = 'El Tipo de Cliente es Requerido'
      isValid = false
    }

    if (!clientInformationForm.BusinessName) {
      newErrors.BusinessName = 'El Nombre de la Empresa es Requerido'
      isValid = false
    }

    if (!clientInformationForm.BusinessRNC) {
      newErrors.BusinessRNC = 'El RNC de la Empresa es Requerido'
      isValid = false
    }

    if (!clientInformationForm.BusinessAdress) {
      newErrors.BusinessAdress = 'La Dirección de la Empresa es Requerido'
      isValid = false
    }

    if (!clientInformationForm.BusinessCountry) {
      newErrors.BusinessCountry = 'El País es Requerido'
      isValid = false
    }

    if (!clientInformationForm.BusinessCity) {
      newErrors.BusinessCity = 'La Ciudad es Requerida'
      isValid = false
    }

    if (!clientInformationForm.BusinessState) {
      newErrors.BusinessState = 'El Estado o Sector es Requerido'
      isValid = false
    }

    if (!clientInformationForm.BusinessPhone) {
      newErrors.BusinessPhone = 'El Telefono es Requerido'
      isValid = false
    }

    if (!clientInformationForm.BusinessEmail) {
      newErrors.BusinessEmail = 'El Correo es Requerido'
      isValid = false
    }

    if (!clientInformationForm.ContactName) {
      newErrors.ContactName = 'El Nombre del Contacto es Requerido'
      isValid = false
    }

    if (!clientInformationForm.ContactPhone) {
      newErrors.ContactPhone = 'El Telefono del Contacto es Requerido'
      isValid = false
    }

    if (!clientInformationForm.ContactEmail) {
      newErrors.ContactEmail = 'El Correo del Contacto es Requerido'
      isValid = false
    }

    if (!clientInformationForm.SocialNetOrSiteLink) {
      newErrors.SocialNetOrSiteLink = 'El Sitio Web o Redes Sociales es Requerido'
      isValid = false
    }

    if (!clientInformationForm.AppName) {
      newErrors.AppName = 'El Nombre de la Aplicación es Requerido'
      isValid = false
    }

    if (!clientInformationForm.AppCategory) {
      newErrors.AppCategory = 'La Categoría de la Aplicación es Requerida'
      isValid = false
    }

    // if (!clientInformationForm.AppWebLink) {
    //   newErrors.AppWebLink = 'La URL del Sitio Web es Requerida'
    //   isValid = false
    // }

    if (!clientInformationForm.AppShortDescription) {
      newErrors.AppShortDescription = 'La Descripción Corta de la Aplicación es Requerida'
      isValid = false
    }

    if (!clientInformationForm.AppDescription) {
      newErrors.AppDescription = 'La Descripción de la Aplicación es Requerida'
      isValid = false
    }

    if (!clientInformationForm.AppPrivacyPolices) {
      newErrors.AppPrivacyPolices = 'Las Políticas de Privacidad son Requeridas'
      isValid = false
    }

    if (!clientInformationForm.ProductType || clientInformationForm.ProductType.length === 0) {
      newErrors.ProductType = 'El Tipo de Producto es Requerido'
      isValid = false
    }

    if (ProductsSelected.includes("Reservaciones")) {
      if ((typeof clientInformationForm.ReservationType) !== typeof 0) {

        newErrors.ReservationType = 'El Tipo de Reservación es Requerido'
        isValid = false

      }
    }





    setValidationErrors(newErrors)

    return isValid
  }

  const SubmmitForm = async () => {
    const isValid = ValidateForm();

    if (isValid) {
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

      await CreateClient(params).then(async (client) => {

        const clientParams: ClientParams = {
          clientCode: client.No,
          contactCode: client.Primary_Contact_No
        }

        await fn_CreateEmpresaInVentafiel(clientParams)
      })

      closeClientCreationModal(false);
      setOpen(false)
    }
  }

  const SubmmitEditForm = () => {

    const isValid = ValidateForm();

    if (isValid) {
      const params = {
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
          ...params,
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
        EmpresaId: RowDataToEdit?.empresaId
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

      UpdateClient(params)
      UpdateEmpresa(paramsForEmpresa)
      UpdateContactoInEmpresaVentafiel(PrincipalContactParams)
      UpdateAppForm(paramsForAppForm)
      closeClientCreationModal(false);
      setOpen(false)
    }

  }

  const submitClientInformationForm = () => {

    const formElement = ClientInformationFormRef.current

    if (formElement) {

      const sumitEvent = new Event('submit', { bubbles: true, cancelable: true });

      formElement.dispatchEvent(sumitEvent);
    }
  }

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
        clientCode: clientParams.clientCode,
        contactCode: clientParams.contactCode

      }
    }

    await CreateEmpresaInVentafiel(params).then(async (empresa) => {

      await fn_CreatePrimaryContact(empresa.empresacreada.empresaid)
    })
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

    await CreateContactoInEmpresaVentafiel(params).then(async (/*contact*/) => {

      await fn_CreateAppForm(empresaId);
    })
  }

  const fn_CreateAppForm = async (empresaId: number) => {
    const params = {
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

    await CreateAppForm(params);
  }

  const handleReservetionChange = (event: SelectChangeEvent) => {

    setclientInformationForm(prevForm => ({
      ...prevForm,
      ReservationType: event.target.value
    }))
  };


  const handleProductsChange = (event: SelectChangeEvent<typeof ProductsSelected>) => {
    const {
      target: { value },
    } = event;

    setProductsSelected(

      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );

  };

  // const handleProductsChange = (event: SelectChangeEvent<typeof personName>) => {
  //   const {
  //     target: { value },
  //   } = event;

  //   setPersonName(

  //     // On autofill we get a stringified value.
  //     typeof value === 'string' ? value.split(',') : value,
  //   );
  // };

  return (
    <Dialog open={open} onClose={handleClose} aria-labelledby='form-dialog-title' maxWidth={'lg'} fullWidth={true}>

      <DialogTitle id='form-dialog-title'>{/*TraduccionPages(params).CRM.FormClientes.Title*/}
        <Tabs value={tabValue} onChange={handleTabChange} centered>
          <Tab label="Información del Cliente" value="Client" />
          <Tab label="Información del Contacto" value="Contact" />
          <Tab label="Información de la App" value="App" />
          <Tab label="Información de Productos" value="Product" />
        </Tabs>

      </DialogTitle>
      <DialogContent>

        <Box component='form' noValidate autoComplete='off' className='flex gap-10'>
          <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }}>
            {
              tabValue === "Client" &&
              <>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.BusinessName}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessName}
                    defaultValue={clientInformationForm.BusinessName}
                    helperText={validationErros.BusinessName || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessName}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessName: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.BusinessEmail}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessEmail}
                    defaultValue={clientInformationForm.BusinessEmail}
                    helperText={validationErros.BusinessEmail || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessEmail}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessEmail: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.BusinessPhone}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessPhone}
                    helperText={validationErros.BusinessPhone || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessPhone}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessPhone: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.BusinessRNC}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessRNC}
                    defaultValue={clientInformationForm.BusinessRNC}
                    helperText={validationErros.BusinessRNC || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessRNC}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessRNC: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CustomTextField
                    error={!!validationErros.BusinessAdress}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessAdress}
                    defaultValue={clientInformationForm.BusinessAdress}
                    helperText={validationErros.BusinessAdress || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessAdress}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessAdress: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.BusinessCountry}
                    select
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessCountry}
                    defaultValue={clientInformationForm.BusinessCountry}
                    helperText={validationErros.BusinessCountry || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessCountry}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessCountry: e.target.value
                    }))}
                  >

                    {pais?.map(option => (
                      <MenuItem
                        key={option.paisid}
                        value={option.nombre}
                        onClick={() => {
                          setPaisId(option.paisid)
                        }}
                      >
                        {option.nombre}
                      </MenuItem>
                    ))}

                  </CustomTextField>
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.BusinessState}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessState}
                    defaultValue={clientInformationForm.BusinessState}
                    helperText={validationErros.BusinessState || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessState}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessState: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.BusinessCity}
                    select
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.BusinessCity}
                    defaultValue={clientInformationForm.BusinessCity}
                    helperText={validationErros.BusinessCity || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.BusinessCity}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      BusinessCity: e.target.value
                    }))}
                  >
                    {ciudad?.map(option => (
                      <MenuItem key={option.ciudadid} value={option.nombre}>
                        {option.nombre}
                      </MenuItem>
                    ))}

                  </CustomTextField>

                </Grid>



                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.ClientType}
                    select
                    fullWidth
                    label={TraduccionPages(params).CRM.FormClientes.ClientType}
                    defaultValue={clientInformationForm.ClientType}
                    helperText={validationErros.ClientType || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.ClientType}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      ClientType: isNaN(Number(e.target.value)) ? 0 : Number(e.target.value)
                    }))}
                  >

                    <MenuItem value={1}>Venta con transferencia</MenuItem>
                    <MenuItem value={2}>Intercambio APP</MenuItem>
                    <MenuItem value={3}>Intercambio Licencias Mensuales APP</MenuItem>
                    <MenuItem value={4}>Intercambia App y Licencias Mensuales</MenuItem>
                    <MenuItem value={5}>Solo Transacciones</MenuItem>

                  </CustomTextField>
                </Grid>
              </>}
            {
              tabValue === "Contact" &&
              <>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.ContactName}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormContactos.ContactName}
                    defaultValue={clientInformationForm.ContactName}
                    helperText={validationErros.ContactName || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.ContactName}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      ContactName: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.SocialNetOrSiteLink}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormContactos.SocialNetOrSiteLink}
                    defaultValue={clientInformationForm.SocialNetOrSiteLink}
                    helperText={validationErros.SocialNetOrSiteLink || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.SocialNetOrSiteLink}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      SocialNetOrSiteLink: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.ContactPhone}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormContactos.ContactPhone}
                    helperText={validationErros.ContactPhone || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.ContactPhone}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      ContactPhone: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.ContactEmail}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormContactos.ContactEmail}
                    defaultValue={clientInformationForm.ContactEmail}
                    helperText={validationErros.ContactEmail || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.ContactEmail}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      ContactEmail: e.target.value
                    }))}
                  />
                </Grid>
              </>}
            {
              tabValue === "App" &&
              <>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.AppName}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppName}
                    defaultValue={clientInformationForm.AppName}
                    helperText={validationErros.AppName || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppName}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      AppName: e.target.value
                    }))}
                  />
                </Grid>

                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.AppCategory}
                    select
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppCategory}
                    defaultValue={clientInformationForm.AppCategory}
                    helperText={validationErros.AppCategory || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppCategory}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      AppCategory: e.target.value.toString()
                    }))}
                  >
                    {Category.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>{cat.category}</MenuItem>
                    ))}
                    <MenuItem value={2}>Intercambio APP</MenuItem>
                    <MenuItem value={3}>Intercambio Licencias Mensuales APP</MenuItem>
                    <MenuItem value={4}>Intercambia App y Licencias Mensuales</MenuItem>
                    <MenuItem value={5}>Solo Transacciones</MenuItem>

                  </CustomTextField>
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.AppWebLink}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppWebLink}
                    defaultValue={clientInformationForm.AppWebLink}
                    helperText={validationErros.AppWebLink || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppWebLink}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      AppWebLink: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.AppPrivacyPolices}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppPrivacyPolices}
                    defaultValue={clientInformationForm.AppPrivacyPolices}
                    helperText={validationErros.AppPrivacyPolices || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppPrivacyPolices}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      AppPrivacyPolices: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={9}>
                  <CustomTextField
                    error={!!validationErros.AppShortDescription}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppShortDescription}
                    defaultValue={clientInformationForm.AppShortDescription}
                    helperText={validationErros.AppShortDescription || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppShortDescription}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      AppShortDescription: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.ContactEmail}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormContactos.ContactEmail}
                    defaultValue={clientInformationForm.ContactEmail}
                    helperText={validationErros.ContactEmail || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.ContactEmail}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      ContactEmail: e.target.value
                    }))}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CustomTextField
                    error={!!validationErros.AppDescription}
                    fullWidth
                    multiline
                    rows={5}
                    label={TraduccionPages(params).CRM.FormApp.AppDescription}
                    defaultValue={clientInformationForm.AppDescription}
                    helperText={validationErros.AppDescription || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppDescription}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      AppDescription: e.target.value
                    }))}
                  />
                </Grid>
              </>
            }
            {
              tabValue === "Product" &&
              <>
                {/* <Grid item xs={3}>
                  <FormControl sx={{ m: 1, width: 300 }}>
                    <InputLabel id="demo-multiple-chip-label">Chip</InputLabel>
                    <Select
                      labelId="demo-multiple-chip-label"
                      id="demo-multiple-chip"
                      size='small'
                      multiple
                      value={personName}
                      onChange={handleProductsChange}
                      input={<OutlinedInput id="select-multiple-chip" label="Chip" />}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((value) => (
                            <Chip key={value} label={value} />
                          ))}
                        </Box>
                      )}
                      MenuProps={MenuProps}
                    >
                      {names.map((name) => (
                        <MenuItem
                          key={name}
                          value={name}
                          style={getStyles(name, personName, theme)}
                        >
                          {name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid> */}
                <Grid item xs={4}>
                  <FormControl sx={{ m: 1, width: 300 }}>
                    <InputLabel id="demo-select-small-label">{TraduccionPages(params).CRM.FormProducts.ProductType}</InputLabel>
                    <Select
                      labelId="demo-select-small-label"
                      id="demo-multiple-checkbox"
                      size='small'
                      multiple
                      error={!!validationErros.ProductType}
                      defaultValue={clientInformationForm.ProductType}
                      label={TraduccionPages(params).CRM.FormProducts.ProductType}
                      value={ProductsSelected}
                      onChange={handleProductsChange}
                      input={<OutlinedInput label={TraduccionPages(params).CRM.FormProducts.ProductType} />}
                      renderValue={(selected) => selected.join(', ')}
                      MenuProps={MenuProps}
                    >
                      {Products.map((product) => (
                        <MenuItem key={product.servicioid} value={product.nombre}>
                          <Checkbox checked={ProductsSelected.includes(product.nombre)} />
                          <ListItemText primary={product.nombre} />
                        </MenuItem>
                      ))}
                    </Select>
                    {!!validationErros.ProductType && <FormHelperText error>{validationErros.ProductType}</FormHelperText>}
                  </FormControl>
                </Grid>
                {ProductsSelected.includes("Reservaciones") &&
                  <Grid item xs={4}>
                    <FormControl sx={{ m: 1, minWidth: 300 }} size="small">
                      <InputLabel id="demo-select-small-label">{TraduccionPages(params).CRM.FormProducts.ReservationType}</InputLabel>
                      <Select
                        labelId="demo-select-small-label"
                        id="demo-select-small"
                        error={!!validationErros.ReservationType}
                        size='small'
                        defaultValue={clientInformationForm.ReservationType}
                        value={clientInformationForm.ReservationType}
                        label={TraduccionPages(params).CRM.FormProducts.ReservationType}
                        onChange={handleReservetionChange}
                      >
                        {Reservation.map((reserv) => (
                          <MenuItem key={reserv.id} value={reserv.id}>{reserv.nombre}</MenuItem>
                        ))}
                      </Select>
                      {!!validationErros.ReservationType && <FormHelperText error >{validationErros.ReservationType}</FormHelperText>}
                    </FormControl>
                  </Grid>
                }
                {/* <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.ProductType}
                    select
                    fullWidth
                    label={TraduccionPages(params).CRM.FormProducts.ProductType}
                    defaultValue={clientInformationForm.ProductType}
                    helperText={validationErros.ProductType || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.ProductType}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      ProductType: e.target.value
                    }))}
                  >

                    <MenuItem value={1}>Venta con transferencia</MenuItem>
                    <MenuItem value={2}>Intercambio APP</MenuItem>
                    <MenuItem value={3}>Intercambio Licencias Mensuales APP</MenuItem>
                    <MenuItem value={4}>Intercambia App y Licencias Mensuales</MenuItem>
                    <MenuItem value={5}>Solo Transacciones</MenuItem>

                  </CustomTextField>
                </Grid>
                <Grid item xs={3}>
                  <CustomTextField
                    error={!!validationErros.ReservationType}
                    select
                    fullWidth
                    label={TraduccionPages(params).CRM.FormProducts.ReservationType}
                    defaultValue={clientInformationForm.ReservationType}
                    helperText={validationErros.ReservationType || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.ReservationType}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                      ...prevForm,
                      ReservationType: e.target.value
                    }))}
                  >

                    <MenuItem value={1}>Venta con transferencia</MenuItem>
                    <MenuItem value={2}>Intercambio APP</MenuItem>
                    <MenuItem value={3}>Intercambio Licencias Mensuales APP</MenuItem>
                    <MenuItem value={4}>Intercambia App y Licencias Mensuales</MenuItem>
                    <MenuItem value={5}>Solo Transacciones</MenuItem>

                  </CustomTextField>
                </Grid> */}
              </>}
          </Grid>
        </Box>
        <Divider variant="middle" style={{ paddingTop: 30 }} />
        <Box component='form' noValidate autoComplete='off' className='flex gap-10'>
          {/* <Grid
            container
            spacing={2}
            sx={{ justifyContent: 'center', alignItems: 'center' }}
          >
            <Grid item>{customList('Choices', left)}</Grid>
            <Grid item>
              <Grid container direction="column" sx={{ alignItems: 'center' }}>
                <Button
                  sx={{ my: 0.5 }}
                  variant="outlined"
                  size="small"
                  onClick={handleCheckedRight}
                  disabled={leftChecked.length === 0}
                  aria-label="move selected right"
                >
                  &gt;
                </Button>
                <Button
                  sx={{ my: 0.5 }}
                  variant="outlined"
                  size="small"
                  onClick={handleCheckedLeft}
                  disabled={rightChecked.length === 0}
                  aria-label="move selected left"
                >
                  &lt;
                </Button>
              </Grid>
            </Grid>
            <Grid item>{customList('Chosen', right)}</Grid>
          </Grid> */}
        </Box>
      </DialogContent>
      <DialogActions className='dialog-actions-dense'>
        <Button onClick={handleClose}>Descartar</Button>
        {ClientFormType === 0 && <Button onClick={SubmmitForm}>{TraduccionPages(params).CRM.FormClientes.Create}</Button>}
        {ClientFormType === 1 && <Button onClick={SubmmitEditForm}>{TraduccionPages(params).CRM.FormClientes.Edit}</Button>}
      </DialogActions>
    </Dialog>
  )
}


export default ClientCreationForm;
