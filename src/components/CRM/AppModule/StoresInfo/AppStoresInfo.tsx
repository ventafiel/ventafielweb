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

// import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@/@core/components/mui/TextField'

//import CustomTextField from '@/@core/components/mui/TextField'
import Grid from '@mui/material/Grid';

// import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';

// import FormHelperText from '@mui/material/FormHelperText';
// import FormControl from '@mui/material/FormControl';
// import Select from '@mui/material/Select';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import Swal from 'sweetalert2';
import type { AppCRMDetailTypes, AppsStoresCategories, AppCRMDetailValidationTypes } from '@/types/apps/CRM/AppCRMTypes';
import { GetAppsDetailedInfoById, AddOrUpdateAppDetail, GetAppStoresCategories, UploadAppFile } from '@/libs/CRMApi/AppsRequests';
import { TraduccionPages } from '@/utils/TraduccionPages';
import { useParams } from 'next/navigation';

//import { /*atom,*/ useAtom } from 'jotai';
import { atomWithReset, useResetAtom } from 'jotai/utils';
import { SvgIcon, InputAdornment } from '@mui/material';



// import button from '../../../../@core/theme/overrides/button';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
        padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
        padding: theme.spacing(1),
    },
}));

const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});

const initialFormvalidationData: AppCRMDetailValidationTypes = {
    web_Site: true,
    web_SiteText: "",
    app_Category: true,
    app_CategoryText: "",
    privacy_Policy: true,
    privacy_PolicyText: "",
    short_Description: true,
    short_DescriptionText: "",
    long_Description: true,
    long_DescriptionText: "",

    // app_File: true,
    // app_FileText: "",
    store_to_be_Uploaded: true,
    store_to_be_UploadedText: ""

}

const initialvalidation = atomWithReset(initialFormvalidationData)

type props = {
    OpenDialog: boolean
    StoreFrom: number
    CloseDialog: (isopen: boolean) => void
    ThisAppId: number | undefined

    //dataDetails: AppCRMDetailTypes | undefined
}


export default function AppStoresInfoDialog({ OpenDialog, ThisAppId, /*dataDetails,*/ CloseDialog, StoreFrom }: props) {
    const [open, setOpen] = useState(false);
    const [AppStoreTitle, setAppStoreTitle] = useState<string>('');
    const [AppId, setAppId] = useState<number | undefined>(0)

    // const [age, setAge] = React.useState('');
    const [dataDetails, setdataDetails] = useState<AppCRMDetailTypes | undefined>(/*dataDetails*/)
    const [DataDetails, setDataDetails] = useState<AppCRMDetailTypes | undefined>(/*dataDetails*/)
    const [PlayStoreCategoryData, setPlayStoreCategoryData] = useState<Array<AppsStoresCategories>>([])
    const [AppStoreCategoryData, setAppStoreCategoryData] = useState<Array<AppsStoresCategories>>([])
   
    // const [formValidation, setFormValidation] = useAtom<AppCRMDetailValidationTypes>(initialvalidation)
    const resetFormValidation = useResetAtom(initialvalidation)

    //Parametros para pasarlo como argumento por TraduccionPages
    const params = useParams();


    useEffect(() => {
        if (OpenDialog) {
            GetAppsDetailData()
        }
    }, [OpenDialog])

    useEffect(() => {

        GetAppStoresCategories().then((categories) => {
            const playStore = categories.filter((c: AppsStoresCategories) => c.storeFrom === 1)
            const appStore = categories.filter((c: AppsStoresCategories) => c.storeFrom === 2)

            setPlayStoreCategoryData(playStore)
            setAppStoreCategoryData(appStore)
        })

        setOpen(OpenDialog);

        if (StoreFrom === 1) {
            setAppStoreTitle('Google')

        } else if (StoreFrom === 2) {
            setAppStoreTitle('Apple')

        }

    }, [OpenDialog, StoreFrom])

    useEffect(() => {

        setAppId(ThisAppId)

        // dataDetails?.store_to_be_Uploaded === StoreFrom ?
        setDataDetails({
            ...dataDetails,
            app_Id: ThisAppId, store_to_be_Uploaded: StoreFrom
        })

        // : setDataDetails({})
    }, [dataDetails, StoreFrom])

    // const handleClickOpen = () => {
    //     setOpen(true);
    // };

    // const handleChange = (event: SelectChangeEvent) => {
    //     setAge(event.target.value);
    // };

    const setFileInfo = async (event: React.ChangeEvent<HTMLInputElement>) => {

        if (event.target.files && event.target.files.length > 0) {
            // Accedemos al primer archivo
            const theFile = event.target.files[0];

            const fileUploaded = await UploadAppFile(theFile)


            setDataDetails({
                ...DataDetails,
                files: event.target.files, // Esto es de tipo FileList
                theFile, // El archivo específico de tipo File
                app_File: fileUploaded[0].Url,
                app_File_Name: fileUploaded[0].Name
            });

            // setFormValidation({ ...formValidation, app_File: true, app_FileText: "" })
        } else {
            console.warn("No files were selected.");
        }

    }

    const GetAppsDetailData = async () => {
        const params = {
            AppId: ThisAppId,
            StoreFrom: StoreFrom
        }

        await GetAppsDetailedInfoById(params).then((data: AppCRMDetailTypes) => {
            setdataDetails(data)
        })
            .catch((error) => {
                console.error(error)

            })
    }

    const DownloadFile = () => {
        const anchor = document.createElement("a");

        anchor.href = DataDetails?.app_File || "";
        anchor.download = DataDetails?.app_File_Name || "FileName";

        anchor.target = '_blank';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
    }

    const handleClose = () => {
        setDataDetails({});
        resetFormValidation()
        setOpen(false);
        CloseDialog(false);

    };

    // const validate_webSite = () => {
    //     if (!DataDetails?.web_Site) {
    //         setFormValidation({ ...formValidation, web_Site: false, web_SiteText: "La página web de la App es requerido" })
    //     }
    //     else {
    //         setFormValidation({ ...formValidation, web_Site: true, web_SiteText: "" })
    //     }
    // }

    // const validate_app_Category = () => {
    //     if (!DataDetails?.app_Category) {
    //         setFormValidation({ ...formValidation, app_Category: false, app_CategoryText: "Seleccionar una categoria es requerido" })
    //     }
    //     else {
    //         setFormValidation({ ...formValidation, app_Category: true, app_CategoryText: "" })
    //     }
    // }

    // const validate_privacy_Policy = () => {
    //     if (!DataDetails?.privacy_Policy) {
    //         setFormValidation({ ...formValidation, privacy_Policy: false, privacy_PolicyText: "La política de privacida es requerido" })
    //     }
    //     else {
    //         setFormValidation({ ...formValidation, privacy_Policy: true, privacy_PolicyText: "" })
    //     }
    // }

    // const validate_short_Description = () => {
    //     if (!DataDetails?.short_Description) {
    //         setFormValidation({ ...formValidation, short_Description: false, short_DescriptionText: "La descripción corta es requerido" })
    //     }
    //     else {
    //         setFormValidation({ ...formValidation, short_Description: true, short_DescriptionText: "" })
    //     }
    // }

    // const validate_long_Description = () => {
    //     if (!DataDetails?.long_Description) {
    //         setFormValidation({ ...formValidation, long_Description: false, long_DescriptionText: "La descripción completa es requerido" })
    //     }
    //     else {
    //         setFormValidation({ ...formValidation, long_Description: true, long_DescriptionText: "" })
    //     }
    // }

    // const isFormValid: () => boolean = () => {
    //     let isItValid: boolean = true;

    //     const errors: AppCRMDetailValidationTypes = {

    //         web_Site: true,
    //         web_SiteText: "",
    //         app_Category: true,
    //         app_CategoryText: "",
    //         privacy_Policy: true,
    //         privacy_PolicyText: "",
    //         short_Description: true,
    //         short_DescriptionText: "",
    //         long_Description: true,
    //         long_DescriptionText: "",

    //         // app_File: true,
    //         // app_FileText: "",
    //     }

    //     // if (!isValidFromOutside) {
    //     //     isItValid = false;
    //     // }
    //     // else {

    //     if (StoreFrom === 1 && !DataDetails?.web_Site) {
    //         //validate_appName();
    //         errors.web_Site = false
    //         errors.web_SiteText = "La página web de la App es requerido"

    //         isItValid = false
    //     }

    //     if (!DataDetails?.app_Category) {
    //         //validate_clientName();
    //         errors.app_Category = false
    //         errors.app_CategoryText = "Seleccionar una categoria es requerido"

    //         isItValid = false
    //     }

    //     if (!DataDetails?.privacy_Policy) {
    //         //validate_clientName();
    //         errors.privacy_Policy = false
    //         errors.privacy_PolicyText = "La política de privacida es requerido"

    //         isItValid = false
    //     }

    //     if (!DataDetails?.short_Description) {
    //         //validate_clientName();
    //         errors.short_Description = false
    //         errors.short_DescriptionText = "La descripción corta es requerido"

    //         isItValid = false
    //     }

    //     if (!DataDetails?.long_Description) {
    //         //validate_clientName();
    //         errors.long_Description = false
    //         errors.long_DescriptionText = "La descripción completa es requerido"

    //         isItValid = false
    //     }

    //     // if (!DataDetails?.app_File) {
    //     //     //validate_clientName();
    //     //     errors.app_File = false
    //     //     errors.app_FileText = "Seleccionar el archivo es requerido"

    //     //     isItValid = false
    //     // }


    //     setFormValidation({
    //         ...formValidation,
    //         web_Site: errors.web_Site,
    //         web_SiteText: errors.web_SiteText,
    //         app_Category: errors.app_Category,
    //         app_CategoryText: errors.app_CategoryText,
    //         privacy_Policy: errors.privacy_Policy,
    //         privacy_PolicyText: errors.privacy_PolicyText,
    //         short_Description: errors.short_Description,
    //         short_DescriptionText: errors.short_DescriptionText,
    //         long_Description: errors.long_Description,
    //         long_DescriptionText: errors.long_DescriptionText,

    //         // app_File: errors.app_File,
    //         // app_FileText: errors.app_FileText
    //     })

    //     // }

    //     return isItValid
    // }

    const SaveForm = () => {
        const isItValid = true //isFormValid()

        if (isItValid) {
            setDataDetails({ ...DataDetails, app_Id: AppId, store_to_be_Uploaded: StoreFrom })
            AddOrUpdateAppDetail(DataDetails).then(() => {

                Swal.fire({
                    icon: 'success',
                    title: 'Guardado',
                    text: 'Guardado con exito'
                })

                handleClose();
            }).catch(() => {
                Swal.fire({
                    icon: 'error',
                    title: 'ERROR',
                    text: 'No se guardo',
                })
            })

            handleClose();
        }
    }

    return (
        <React.Fragment>
            {/* <Button variant="outlined" onClick={handleClickOpen}>
                Open dialog
            </Button> */}
            <BootstrapDialog
                onClose={handleClose}
                aria-labelledby="customized-dialog-title"
                open={open}

                maxWidth={false}
            >
                <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title" style={{ display: 'flex', justifyContent: 'center' }}>
                    {AppStoreTitle}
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
                <DialogContent sx={{ m: 10, p: 10 }}>
                    <Box
                        component="form"
                        sx={{ '& .MuiTextField-root': { m: 1, width: '25ch' } }}
                        noValidate
                        autoComplete="off"
                        style={{ display: 'flex', justifyContent: 'center' }}
                    >
                        <Grid container spacing={2}>
                            {
                                StoreFrom === 1 &&
                                <Grid item xs={4}>
                                    <TextField style={{ width: '100%' }}
                                        fullWidth

                                        //error={!formValidation.web_Site}
                                        //helperText={formValidation.web_SiteText}
                                        required
                                        id="web-site"
                                        label={TraduccionPages(params).AppModule.AppStoresInfo.Google.Pagina_web}
                                        defaultValue={DataDetails?.web_Site || ""}

                                        //onInput={validate_webSite}
                                        //onBlur={validate_webSite}
                                        size='small'
                                        onChange={e => setDataDetails({ ...DataDetails, web_Site: e.target.value })}

                                    />
                                </Grid>
                            }
                            <Grid item xs={StoreFrom === 1 ? 4 : 6}>
                                {StoreFrom === 1 &&


                                    <TextField style={{ width: '100%' }}
                                        select
                                        
                                        //error={!formValidation.app_Category}
                                       // helperText={formValidation.app_CategoryText}
                                        id="App-Category"
                                        fullWidth
                                        value={`${DataDetails?.app_Category}` || ""}
                                        defaultValue={`${DataDetails?.app_Category}` || ""}
                                        label={TraduccionPages(params).AppModule.AppStoresInfo.Categoria_Aplicacion}
                                        
                                        //onBlur={validate_app_Category}
                                        onChange={e => {
                                            //validate_app_Category
                                            setDataDetails({ ...DataDetails, app_Category: Number(e.target.value) })
                                        }}
                                        required
                                        size='small'

                                    >
                                        {
                                            PlayStoreCategoryData.map(category => (
                                                <MenuItem key={category.id} value={category.id}>{category.category}</MenuItem>
                                            ))
                                        }


                                    </TextField>

                                }
                                {
                                    StoreFrom === 2 &&

                                    <TextField style={{ width: '100%' }}
                                        select
                                        id="App-Category"
                                        fullWidth
                                        value={`${DataDetails?.app_Category}` || ""}
                                        defaultValue={`${DataDetails?.app_Category}` || ""}
                                        label={TraduccionPages(params).AppModule.AppStoresInfo.Categoria_Aplicacion}
                                        
                                        //onBlur={validate_app_Category}
                                        onChange={e => {
                                            //validate_app_Category
                                            setDataDetails({ ...DataDetails, app_Category: Number(e.target.value) })
                                        }}
                                        required
                                        size='small'
                                        
                                        //error={!formValidation.app_Category}
                                        //helperText={formValidation.app_CategoryText}

                                    >
                                        {
                                            AppStoreCategoryData.map(category => (
                                                <MenuItem key={category.id} value={category.id}>{category.category}</MenuItem>
                                            ))
                                        }

                                    </TextField>
                                }

                            </Grid>
                            <Grid item xs={StoreFrom === 1 ? 4 : 6}>
                                <TextField style={{ width: '100%' }}
                                    
                                    //error={!formValidation.privacy_Policy}
                                    //helperText={formValidation.privacy_PolicyText}
                                    required
                                    id="privacy-policy"
                                    label={TraduccionPages(params).AppModule.AppStoresInfo.Politica_Privacidad}
                                    fullWidth
                                    defaultValue={DataDetails?.privacy_Policy || ""}

                                    size='small'
                                    
                                    //onInput={validate_privacy_Policy}
                                    //onBlur={validate_privacy_Policy}
                                    onChange={e => setDataDetails({ ...DataDetails, privacy_Policy: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>

                                <TextField style={{ width: '100%' }}
                                    
                                    //error={!formValidation.short_Description}
                                    //helperText={formValidation.short_Description}
                                    id="short-description"
                                    label={TraduccionPages(params).AppModule.AppStoresInfo.Descripcion_Corta}
                                    required
                                    size='small'
                                    fullWidth
                                    defaultValue={DataDetails?.short_Description || ""}
                                    
                                    //onInput={validate_short_Description}
                                    //onBlur={validate_short_Description}
                                    onChange={e => setDataDetails({ ...DataDetails, short_Description: e.target.value })}

                                // defaultValue="Hello World"

                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField style={{ width: '100%' }}
                                    
                                    // error={!formValidation.long_Description}
                                    // helperText={formValidation.long_DescriptionText}
                                    id="full-description"
                                    label={TraduccionPages(params).AppModule.AppStoresInfo.Descripcion_Completa}
                                    required
                                    size='small'
                                    multiline
                                    rows={5}
                                    defaultValue={DataDetails?.long_Description || ""}
                                  
                                    // onInput={validate_long_Description}
                                    // onBlur={validate_long_Description}
                                    onChange={e => setDataDetails({ ...DataDetails, long_Description: e.target.value })}

                                // defaultValue="Hello World"

                                />

                            </Grid>

                            <Grid item xs={8}>


                                <TextField style={{ width: '100%' }}

                                    label={"archivo"}

                                    // error={!formValidation.app_File}
                                    // helperText={formValidation.app_FileText}
                                    id="short-description"
                                    required
                                    size='small'
                                    fullWidth
                                    value={DataDetails?.app_File_Name || ""}
                                    defaultValue={DataDetails?.app_File_Name || ""}
                                    placeholder='No hay Archivos'
                                    disabled
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SvgIcon>
                                                    <svg xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 24 24" height="24px" viewBox="0 0 24 24" width="24px" fill="#5f6368"><g><path d="M0,0h24v24H0V0z" fill="none" /></g><g><path d="M14,2H6C4.9,2,4,2.9,4,4v16c0,1.1,0.9,2,2,2h12c1.1,0,2-0.9,2-2V8L14,2z M18,20H6V4h8v4h4V20z M12,17L12,17 c-1.1,0-2-0.9-2-2l0-5.5C10,9.22,10.22,9,10.5,9h0C10.78,9,11,9.22,11,9.5V15h2V9.5C13,8.12,11.88,7,10.5,7h0C9.12,7,8,8.12,8,9.5 L8,15c0,2.21,1.79,4,4,4h0c2.21,0,4-1.79,4-4v-4h-2v4C14,16.1,13.1,17,12,17z" /></g></svg>
                                                </SvgIcon>
                                            </InputAdornment>
                                        ),
                                    }}
                                />


                            </Grid>
                            <Grid item xs={2}>
                                <Button style={{ position: 'relative', top: 22 }}
                                    component="label"
                                    role={undefined}
                                    variant="contained"
                                    fullWidth
                                    tabIndex={-1}
                                    startIcon={<CloudDownloadIcon />}
                                    onClick={DownloadFile}
                                    color='inherit'
                                >
                                    {TraduccionPages(params).AppModule.Buttons.Descargar_Archivos}
                                </Button>
                            </Grid>
                            <Grid item xs={2}>

                                <Button style={{ position: 'relative', top: 22 }}
                                    component="label"
                                    role={undefined}
                                    variant="contained"
                                    fullWidth
                                    tabIndex={-1}
                                    startIcon={<CloudUploadIcon />}
                                >
                                    {TraduccionPages(params).AppModule.Buttons.Subir_Archivos}
                                    <VisuallyHiddenInput
                                        type="file"
                                        onChange={(event) => setFileInfo(event)}

                                    />
                                </Button>
                            </Grid>
                            <Grid item xs={6}>
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions style={{ display: 'flex', justifyContent: 'center', }} sx={{ mb: 5, pb: 5 }}>
                    <Button variant='contained' color='inherit' autoFocus onClick={handleClose}>
                        {TraduccionPages(params).AppModule.Buttons.Cancelar}
                    </Button>
                    <Button autoFocus variant='contained' onClick={SaveForm}>
                        {TraduccionPages(params).AppModule.Buttons.Guardar}
                    </Button>

                </DialogActions>
            </BootstrapDialog>
        </React.Fragment>
    );
}
