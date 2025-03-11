import * as React from 'react';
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


// import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

//import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import type { AppCRMTypes, AppStatusHistoryTypes, AppCRMValidationTypes, ProspectsSelector } from '@/types/apps/CRM/AppCRMTypes';
import { /*GetAppInfoByProspect,*/ PostNewApp, UpdateAppInfo, DisableAppInfo, NextStatusApp, GetAppStatusHistoryList } from '@/libs/CRMApi/AppsRequests';
import { Icon, Typography, TextField } from '@mui/material';
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores';

import { TraduccionPages } from '@/utils/TraduccionPages';
import { useParams } from 'next/navigation';

//import { red } from '@mui/material/colors';
import Grid from '@mui/material/Grid';
import TableHistoryStatusApp from './TableHistoryStatusAppCRM';
import CustomTextField from '@/@core/components/mui/TextField'
import { /*atom,*/ useAtom } from 'jotai';
import { atomWithReset, useResetAtom } from 'jotai/utils';
import { /*moduleFromAtom,*/ ProspectContactCode } from '../Atoms';
import { GetProspectosList } from '@/libs/CRMApi/ProspectosRequestApi';



const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
        padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
        padding: theme.spacing(1),
    },
}));

const initialFormData: AppCRMTypes = {
    id: 0,
    empresaid: 0,
    appName: "",
    appRNC: "",
    clientName: "",
    appStatus: 0,
    creationDate: new Date(),
    updatedDate: new Date(),
    updated: false,
    isEneabled: false,
    appDetails: [],
    creator: {
        name: "",
        photo: ""
    },
    creatorId: 0,
    creatorName: "",
    creatorPhoto: "",
    responsible: {
        name: "",
        photo: ""
    },
    responsibleId: 0,
    responsibleName: "",
    responsiblePhoto: "",
    lastStausUpdatedDate: new Date(),
    prospectCode: "",
    internalCategory: 0,
    DaysSinceItsCreation: "",
    DaysSinceStatusChanged: "",
}

const initialFormvalidationData: AppCRMValidationTypes = {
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

}

const initialvalidation = atomWithReset(initialFormvalidationData)
const initialFormDataAtom = atomWithReset(initialFormData)

/*
    whatIsThisFor:
    0 = post
    1 = view
    2 = modify
*/

type props = {
    OpenDialog: boolean
    CloseDialog: (isopen: boolean) => void
    whatIsThisFor: number
    dataForForm: AppCRMTypes | undefined
    disableProspectSelector: boolean
}

export default function NewAppDialog({ OpenDialog, CloseDialog, whatIsThisFor = 0, dataForForm = {}, disableProspectSelector = false }: props) {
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

    // const [, setmoduleFrom] = useAtom<string>(moduleFromAtom)
    const [prospectSelect, setProspectSelect] = useState<ProspectsSelector[]>([])

    // const [prospectSelected, setProspectSelected] = useState<ProspectsSelector>({ companyName: "", contactCode: "" })
    const [contactCode, /*setContactCode*/] = useAtom(ProspectContactCode);
    // const [prospectContactCode, setProspectContactCode] = useState<string | undefined>("")

    //const [AppStatus, setAppStatus] = useState<number>(0)
    //const defaultSellerId = valor.sellerId == '4' ? '0' : (String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId)
    //const [seller, setSeller] = useState(defaultSellerId)

    useEffect(() => {
        if (dataForForm.appStatus != null) {
            setStateSelected(dataForForm.appStatus)
        }
    }, [dataForForm.appStatus])


    useEffect(() => {
        OpenDialog && resetFormData();
        getProspectos();

        // setProspectContactCode(contactCode)
        whatIsThisFor === 0 ? setFormData({ ...formData, creatorId: valor.sellerId, prospectCode: !!contactCode ? contactCode : dataForForm.prospectCode }) :
            setFormData({ ...dataForForm, creatorId: valor.sellerId, prospectCode: !!contactCode ? contactCode : dataForForm.prospectCode });

        // if (whatIsThisFor === 0 || whatIsThisFor === 2) {
        //     if (OpenDialog) {
        //         getAppInfo()
        //     }

        // }

        if (whatIsThisFor === 1) {
            GetAppsStatusHistory(dataForForm.id)
        }

        // setProspectContactCode(contactCode)

        //setmoduleFrom("App")
        setOpen(OpenDialog);
    }, [OpenDialog, whatIsThisFor])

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

    const handleClose = () => {
        resetFormData();
        resetFormValidation()
        setOpen(false);
        CloseDialog(false);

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
        }

        // if (!isValidFromOutside) {
        //     isItValid = false;
        // }
        // else {

        if (!formData.appName) {
            //validate_appName();
            errors.appName = false
            errors.appNameText = "El nombre de la App es requerido"

            isItValid = false
        }

        if ((whatIsThisFor === 0 || whatIsThisFor === 2) && !formData.appRNC) {
            //validate_appName();
            errors.appRNC = false
            errors.appRNCText = "El RNC de la App es requerido"

            isItValid = false
        }

        // if (!formData.clientName) {
        //     //validate_clientName();
        //     errors.clientName = false
        //     errors.clientNameText = "El nombre del Cliente es requerido"

        //     isItValid = false
        // }

        // if (!formData.responsibleId) {
        //     //validate_clientName();
        //     errors.responsibleId = false
        //     errors.responsibleIdText = "Seleccionar un responsable es requerido"

        //     isItValid = false
        // }

        setFormValidation({
            ...formValidation,
            appName: errors.appName,
            appNameText: errors.appNameText,
            appRNC: errors.appRNC,
            appRNCText: errors.appRNCText,

            // clientName: errors.clientName,
            // clientNameText: errors.clientNameText,
            responsibleId: errors.responsibleId,
            responsibleIdText: errors.responsibleIdText
        })

        // }

        return isItValid
    }

    const SaveForm = () => {

        const isItValid = isFormValid()

        if (isItValid) {
            whatIsThisFor === 0 && PostNewApp(formData).then(() => {

                Swal.fire({
                    icon: 'success',
                    title: TraduccionPages(params).Messages.Creado.Titulo,
                    text: TraduccionPages(params).Messages.Creado.Mensaje
                })

                handleClose();
            }).catch(() => {
                Swal.fire({
                    icon: 'error',
                    title: TraduccionPages(params).Messages.Creado.Error.Titulo,
                    text: TraduccionPages(params).Messages.Creado.Error.Mensaje
                })

            })

            whatIsThisFor === 2 && UpdateAppInfo(formData).then(() => {

                Swal.fire({
                    icon: 'success',
                    title: TraduccionPages(params).Messages.Creado.Titulo,
                    text: TraduccionPages(params).Messages.Creado.Mensaje
                })

                handleClose();
            }).catch(() => {
                Swal.fire({
                    icon: 'error',
                    title: TraduccionPages(params).Messages.Creado.Error.Titulo,
                    text: TraduccionPages(params).Messages.Creado.Error.Mensaje
                })
            })


            whatIsThisFor === 3 && DisableAppInfo(formData).then(() => {

                Swal.fire({
                    icon: 'success',
                    title: TraduccionPages(params).Messages.Eliminado.Titulo,
                    text: TraduccionPages(params).Messages.Eliminado.Mensaje
                })

                handleClose();
            }).catch(() => {
                Swal.fire({
                    icon: 'error',
                    title: TraduccionPages(params).Messages.Eliminado.Error.Titulo,
                    text: TraduccionPages(params).Messages.Eliminado.Error.Mensaje
                })
            })


            whatIsThisFor === 4 && NextStatusApp(formData).then(() => {
                Swal.fire({
                    icon: 'success',
                    title: TraduccionPages(params).Messages.CambioEstado.Titulo,
                    text: TraduccionPages(params).Messages.CambioEstado.Mensaje
                })

                handleClose();
            }).catch(() => {
                Swal.fire({
                    icon: 'error',
                    title: TraduccionPages(params).Messages.CambioEstado.Error.Titulo,
                    text: TraduccionPages(params).Messages.CambioEstado.Error.Mensaje
                })
                handleClose();

            })

            handleClose();
        }
    }

    const filteredProspects = prospectSelect.filter(prospect =>
        prospect.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <React.Fragment>
            {/* <Button variant="outlined" onClick={handleClickOpen}>
                Open dialog
            </Button> */}
            <BootstrapDialog
                onClose={handleClose}
                aria-labelledby="customized-dialog-title"
                open={open}
                fullWidth
                maxWidth={whatIsThisFor === 1 ? 'lg' : whatIsThisFor === 0 ? 'md' : 'sm'}

                style={{ width: '100%' }}
            >
                <DialogTitle sx={{ m: 0, p: 2, textAlign: 'center' }} id="customized-dialog-title" >
                    {whatIsThisFor === 0 && TraduccionPages(params).AppModule.NuevaApp.Titulo}
                    {whatIsThisFor === 1 && TraduccionPages(params).AppModule.VerDetalles.Titulo}
                    {whatIsThisFor === 2 && TraduccionPages(params).AppModule.ModificarApp.Titulo}
                    {whatIsThisFor === 3 && TraduccionPages(params).AppModule.EliminarApp.Titulo}
                    {whatIsThisFor === 4 && TraduccionPages(params).AppModule.CambiarEstado.Titulo}
                </DialogTitle>
                <IconButton
                    aria-label="close"
                    onClick={handleClose}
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
                    {
                        whatIsThisFor === 3 ?
                            <>
                                <Grid container spacing={2}>
                                    <Grid item xs={1}>

                                        <Icon style={{ color: 'red' }} className='tabler-alert-triangle'></Icon>
                                    </Grid>
                                    <Grid item xs={11}>
                                        <Typography variant='subtitle1' fontWeight={600} fontSize={16} color={'red'}> {TraduccionPages(params).AppModule.EliminarApp.Descripcion} </Typography>
                                    </Grid>
                                </Grid>
                            </> :
                            whatIsThisFor === 4 ?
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
                                :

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

                                                // disabled={(whatIsThisFor === 0 && !!formData.appName) || whatIsThisFor === 1}
                                                defaultValue={formData.appRNC || ""}
                                                onInput={validate_appRNC}
                                                onBlur={validate_appRNC}
                                                onChange={e => { setFormData({ ...formData, appRNC: e.target.value }) }}

                                                // defaultValue="Hello World"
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

                                                <MenuItem value={1} >
                                                    Ventafiel-R
                                                    {/* {TraduccionPages(params).AppModule.Status_list[3]} */}
                                                </MenuItem>
                                                <MenuItem value={2} >
                                                    Ventafiel-PS
                                                    {/* {TraduccionPages(params).AppModule.Status_list[4]} */}
                                                </MenuItem>
                                                <MenuItem value={3} >
                                                    Ventafiel-ES
                                                    {/* {TraduccionPages(params).AppModule.Status_list[5]} */}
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


                                            <Grid item xs={12}>
                                                <TableHistoryStatusApp dataAppStatusHistory={[...DataAppStatusHistory]} />
                                            </Grid>


                                        }
                                    </Grid>
                                </Box>
                    }
                </DialogContent>
                <DialogActions style={{ display: 'flex', justifyContent: 'center', }} sx={{ mb: 5, pb: 5 }}>
                    <Button variant='contained' color='inherit' autoFocus onClick={handleClose}>
                        {TraduccionPages(params).AppModule.Buttons.Cancelar}
                    </Button>
                    <Button autoFocus variant='contained' onClick={SaveForm} disabled={whatIsThisFor === 1}>
                        {whatIsThisFor === 3 ? TraduccionPages(params).AppModule.Actions_Helper.Eliminar : whatIsThisFor === 4 ? TraduccionPages(params).AppModule.Buttons.Continuar :
                            TraduccionPages(params).AppModule.Buttons.Guardar
                        }
                    </Button>

                </DialogActions>
            </BootstrapDialog>
        </React.Fragment>
    );
}
