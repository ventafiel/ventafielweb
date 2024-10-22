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
import { CreateClient, UpdateClient } from '@/libs/CRMApi/ClientesRequestApi'
import type { ClientesInfo } from '@/types/apps/CRM/ClientesTableTypes'
import { GetCiudad, GetPais } from '@/libs/CRMApi/VendedoresRequest'
import type { Ciudad, Pais } from '@/types/apps/CRM/VendedoresTableTypes'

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
})



// interface formValidation {

// }

interface props {
    openClientCreationModal: boolean
    ClientFormType: number
    RowDataToEdit?: ClientesInfo
    closeClientCreationModal: (val: boolean) => void
}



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

    useEffect(() => {



    }, [RowDataToEdit])

    useEffect(() => {

        GetPais().then(response => {
            setPais(response)
        })

        if (ClientFormType === 1) {

            if (RowDataToEdit) {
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
                    ContactPhone: RowDataToEdit.primaryContactNumber || '',
                    ContactEmail: '',
                })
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


        setValidationErrors(newErrors)

        return isValid
    }

    const SubmmitForm = () => {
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

            CreateClient(params)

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

            UpdateClient(params)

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

    return (
        <Dialog open={open} onClose={handleClose} aria-labelledby='form-dialog-title' maxWidth={'lg'} fullWidth={true}>
            <DialogTitle id='form-dialog-title'>{TraduccionPages(params).CRM.FormClientes.Title}</DialogTitle>
            <DialogContent>
                <Box component='form' noValidate autoComplete='off' className='flex gap-10'>
                    <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }}>
                        <Grid item xs={6}>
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
                        <Grid item xs={6}>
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
                        <Grid item xs={4}>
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
                        <Grid item xs={4}>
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
                        <Grid item xs={4}>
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
                        <Grid item xs={6}>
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
                        <Grid item xs={6}>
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
                        <Grid item xs={4}>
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

                                <MenuItem value={1}>Por Venta</MenuItem>
                                <MenuItem value={2}>Por Intercambio</MenuItem>

                            </CustomTextField>
                        </Grid>
                    </Grid>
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
