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
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import Swal from 'sweetalert2';
import type { AppCRMDetailTypes, AppsStoresCategories } from '@/types/apps/CRM/AppCRMTypes';
import { AddOrUpdateAppDetail, GetAppStoresCategories } from '@/libs/CRMApi/AppsRequests';
import { TraduccionPages } from '@/utils/TraduccionPages';
import { useParams } from 'next/navigation';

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

type props = {
    OpenDialog: boolean
    StoreFrom: number
    CloseDialog: (isopen: boolean) => void
    dataDetails: AppCRMDetailTypes | undefined
}


export default function AppStoresInfoDialog({ OpenDialog, dataDetails, CloseDialog, StoreFrom }: props) {
    const [open, setOpen] = useState(false);
    const [AppStoreTitle, setAppStoreTitle] = useState<string>('');
    const [AppId, setAppId] = useState<number | undefined>(0)

    // const [age, setAge] = React.useState('');
    const [DataDetails, setDataDetails] = useState<AppCRMDetailTypes | undefined>(dataDetails)
    const [PlayStoreCategoryData, setPlayStoreCategoryData] = useState<Array<AppsStoresCategories>>([])
    const [AppStoreCategoryData, setAppStoreCategoryData] = useState<Array<AppsStoresCategories>>([])

    //Parametros para pasarlo como argumento por TraduccionPages
    const params = useParams();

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

        setAppId(dataDetails?.app_Id)

        // dataDetails?.store_to_be_Uploaded === StoreFrom ?
        setDataDetails({ ...dataDetails, store_to_be_Uploaded: StoreFrom })

        // : setDataDetails({})
    }, [dataDetails, StoreFrom])

    // const handleClickOpen = () => {
    //     setOpen(true);
    // };

    // const handleChange = (event: SelectChangeEvent) => {
    //     setAge(event.target.value);
    // };


    const handleClose = () => {
        setDataDetails({});
        setOpen(false);
        CloseDialog(false);

    };

    const SaveForm = () => {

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
                                        error={false}
                                        required
                                        id="web-site"
                                        label={TraduccionPages(params).AppModule.AppStoresInfo.Google.Pagina_web}
                                        defaultValue={DataDetails?.web_Site || ""}
                                        helperText=""
                                        size='small'
                                        onChange={e => setDataDetails({ ...DataDetails, web_Site: e.target.value })}
                                    />
                                </Grid>
                            }
                            <Grid item xs={StoreFrom === 1 ? 4 : 6}>
                                {StoreFrom === 1 &&
                                    <FormControl sx={{ width: '100%' }} size='small' error={false} style={{ position: 'relative', top: 4, left: 4 }}>
                                        <InputLabel id="App-Category-label">{TraduccionPages(params).AppModule.AppStoresInfo.Categoria_Aplicacion}</InputLabel>
                                        <Select
                                            labelId="App-Category-label"
                                            id="App-Category"
                                            fullWidth
                                            value={`${DataDetails?.app_Category}` || ""}
                                            defaultValue={`${DataDetails?.app_Category}` || ""}
                                            label={TraduccionPages(params).AppModule.AppStoresInfo.Categoria_Aplicacion}
                                            onChange={e => setDataDetails({ ...DataDetails, app_Category: Number(e.target.value) })}

                                            size='small'

                                        >
                                            {
                                                PlayStoreCategoryData.map(category => (
                                                    <MenuItem key={category.id} value={category.id}>{category.category}</MenuItem>
                                                ))
                                            }


                                        </Select>
                                        {false && <FormHelperText>Error</FormHelperText>}
                                    </FormControl>
                                }
                                {
                                    StoreFrom === 2 &&
                                    <FormControl sx={{ width: '100%' }} size='small' error={false} style={{ position: 'relative', top: 4, left: 4 }}>
                                        <InputLabel id="App-Category-label">{TraduccionPages(params).AppModule.AppStoresInfo.Categoria_Aplicacion}</InputLabel>
                                        <Select
                                            labelId="App-Category-label"
                                            id="App-Category"
                                            fullWidth
                                            value={`${DataDetails?.app_Category}` || ""}
                                            defaultValue={`${DataDetails?.app_Category}` || ""}
                                            label={TraduccionPages(params).AppModule.AppStoresInfo.Categoria_Aplicacion}
                                            onChange={e => setDataDetails({ ...DataDetails, app_Category: Number(e.target.value) })}

                                            size='small'

                                        >
                                            {
                                                AppStoreCategoryData.map(category => (
                                                    <MenuItem key={category.id} value={category.id}>{category.category}</MenuItem>
                                                ))
                                            }

                                        </Select>
                                        {false && <FormHelperText>Error</FormHelperText>}
                                    </FormControl>
                                }

                            </Grid>
                            <Grid item xs={StoreFrom === 1 ? 4 : 6}>
                                <TextField style={{ width: '100%' }}
                                    error={false}
                                    required
                                    id="privacy-policy"
                                    label={TraduccionPages(params).AppModule.AppStoresInfo.Politica_Privacidad}
                                    fullWidth
                                    defaultValue={DataDetails?.privacy_Policy || ""}
                                    helperText=""
                                    size='small'
                                    onChange={e => setDataDetails({ ...DataDetails, privacy_Policy: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>

                                <TextField style={{ width: '100%' }}
                                    error={false}
                                    id="short-description"
                                    label={TraduccionPages(params).AppModule.AppStoresInfo.Descripcion_Corta}
                                    required
                                    size='small'
                                    fullWidth
                                    defaultValue={DataDetails?.short_Description || ""}
                                    onChange={e => setDataDetails({ ...DataDetails, short_Description: e.target.value })}

                                    // defaultValue="Hello World"
                                    helperText=""
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField style={{ width: '100%' }}
                                    error={false}
                                    id="full-description"
                                    label={TraduccionPages(params).AppModule.AppStoresInfo.Descripcion_Completa}
                                    required
                                    size='small'
                                    multiline
                                    rows={5}
                                    defaultValue={DataDetails?.long_Description || ""}
                                    onChange={e => setDataDetails({ ...DataDetails, long_Description: e.target.value })}

                                    // defaultValue="Hello World"
                                    helperText=""
                                />

                            </Grid>
                            <Grid item xs={12}>
                                <Button
                                    component="label"
                                    role={undefined}
                                    variant="contained"
                                    tabIndex={-1}
                                    startIcon={<CloudUploadIcon />}
                                >
                                    {TraduccionPages(params).AppModule.AppStoresInfo.Buttons.Subir_Archivos}
                                    <VisuallyHiddenInput
                                        type="file"
                                        onChange={(event) => console.log(event.target.files)}
                                        multiple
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
                        {TraduccionPages(params).AppModule.AppStoresInfo.Buttons.Cancelar}
                    </Button>
                    <Button autoFocus variant='contained' onClick={SaveForm}>
                        {TraduccionPages(params).AppModule.AppStoresInfo.Buttons.Guardar}
                    </Button>

                </DialogActions>
            </BootstrapDialog>
        </React.Fragment>
    );
}
