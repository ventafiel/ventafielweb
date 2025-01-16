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
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import type { AppCRMTypes, AppStatusHistoryTypes } from '@/types/apps/CRM/AppCRMTypes';
import { PostNewApp, UpdateAppInfo, DisableAppInfo, NextStatusApp, GetAppStatusHistoryList } from '@/libs/CRMApi/AppsRequests';
import { Icon, Typography } from '@mui/material';
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores';

import { TraduccionPages } from '@/utils/TraduccionPages';
import { useParams } from 'next/navigation';

//import { red } from '@mui/material/colors';
import Grid from '@mui/material/Grid';
import TableHistoryStatusApp from './TableHistoryStatusAppCRM';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
        padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
        padding: theme.spacing(1),
    },
}));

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
}

export default function NewAppDialog({ OpenDialog, CloseDialog, whatIsThisFor = 0, dataForForm = {} }: props) {
    const valor = JSON.parse(localStorage.getItem('Values')!);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState<AppCRMTypes>(dataForForm);
    const [stateSelected, setStateSelected] = useState<number>(dataForForm.appStatus ?? 0);
    const [DataAppStatusHistory, setDataAppStatusHistory] = useState<Array<AppStatusHistoryTypes>>([])
    const params = useParams();

    //const [AppStatus, setAppStatus] = useState<number>(0)
    //const defaultSellerId = valor.sellerId == '4' ? '0' : (String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId)
    //const [seller, setSeller] = useState(defaultSellerId)

    useEffect(() => {
        if (dataForForm.appStatus != null) {
            setStateSelected(dataForForm.appStatus)
        }
    }, [dataForForm.appStatus])

    // useEffect(() => {
    //     setFormData({ ...formData, creatorId: valor.sellerId })
    // }, [OpenDialog])

    useEffect(() => {
        whatIsThisFor === 0 ? setFormData({ ...formData, creatorId: valor.sellerId }) :
            setFormData({ ...dataForForm, creatorId: valor.sellerId })

        if (whatIsThisFor === 1) {
            GetAppsStatusHistory(dataForForm.id)
        }

        setOpen(OpenDialog);
    }, [OpenDialog, whatIsThisFor])

    // useEffect(() => {
    //     if (whatIsThisFor === 1) {
    //         GetAppsStatusHistory(dataForForm.id)
    //     }

    //     whatIsThisFor === 0 ? setFormData({}) :
    //         setFormData(dataForForm)

    // }, [whatIsThisFor, OpenDialog])

    // const handleClickOpen = () => {
    //     setOpen(true);
    // };

    const GetAppsStatusHistory = (appId: number | undefined) => {
        GetAppStatusHistoryList({ AppId: appId }).then((appHistoric: Array<AppStatusHistoryTypes>) => {

            setDataAppStatusHistory(appHistoric)
        })
    }

    const handleSellerSelect = (selectedSellerId: string) => {

        //setSeller(selectedSellerId)
        setFormData({ ...formData, responsibleId: Number(selectedSellerId) })

        // getfilterdatos(selectedSellerId, typePlanFilter)
    }

    const handleClose = () => {
        setOpen(false);
        CloseDialog(false);

    };

    const SaveForm = () => {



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
                maxWidth={whatIsThisFor === 1 ? 'lg' : 'sm'}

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
                                        <TextField select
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
                                            <MenuItem value={2} >
                                                {TraduccionPages(params).AppModule.Status_list[4]}
                                            </MenuItem>
                                            <MenuItem value={3} >
                                                {TraduccionPages(params).AppModule.Status_list[5]}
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
                                        </TextField>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <CustomSelectVendedores label="" supervisor={0} onSellerSelect={handleSellerSelect} />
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
                                        <Grid item xs={6}>
                                            <TextField
                                                error={false}
                                                id="outlined-error-helper-text"
                                                label={TraduccionPages(params).AppModule.VerDetalles.Inputs.NombreApp}
                                                required
                                                size='small'
                                                disabled={whatIsThisFor === 1}
                                                defaultValue={dataForForm?.appName || ""}
                                                onChange={e => { setFormData({ ...formData, appName: e.target.value }) }}

                                                // defaultValue="Hello World"
                                                helperText=""

                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField
                                                error={false}
                                                id="outlined-error-helper-text"
                                                label={TraduccionPages(params).AppModule.VerDetalles.Inputs.ClienteApp}
                                                required
                                                size='small'
                                                disabled={whatIsThisFor === 1}
                                                defaultValue={dataForForm?.clientName || ""}
                                                onChange={e => { setFormData({ ...formData, clientName: e.target.value }) }}

                                                // defaultValue="Hello World"
                                                helperText=""
                                            />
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
