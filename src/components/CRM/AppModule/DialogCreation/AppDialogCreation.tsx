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
import type { AppCRMTypes } from '@/types/apps/CRM/AppCRMTypes';
import { PostNewApp, UpdateAppInfo, DisableAppInfo, NextStatusApp } from '@/libs/CRMApi/AppsRequests';
import { Icon, Typography } from '@mui/material';

//import { red } from '@mui/material/colors';
import Grid from '@mui/material/Grid';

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
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState<AppCRMTypes>(dataForForm);

    useEffect(() => {

        setOpen(OpenDialog);

    }, [OpenDialog])

    useEffect(() => {
        whatIsThisFor === 0 ? setFormData({}) :
            setFormData(dataForForm)
    }, [dataForForm, whatIsThisFor])

    // const handleClickOpen = () => {
    //     setOpen(true);
    // };

    const handleClose = () => {
        setOpen(false);
        CloseDialog(false);

    };

    const SaveForm = () => {
        whatIsThisFor === 0 && PostNewApp(formData).then(() => {
            handleClose();
        })
        whatIsThisFor === 2 && UpdateAppInfo(formData).then(() => {
            handleClose();
        })
        whatIsThisFor === 3 && DisableAppInfo(formData).then(() => {
            handleClose();
        })
        whatIsThisFor === 4 && NextStatusApp(formData).then(() => {
            handleClose();
        })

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
            >
                <DialogTitle sx={{ m: 0, p: 2, textAlign: 'center' }} id="customized-dialog-title" >
                    {whatIsThisFor === 0 && 'Creación de nueva App'}
                    {whatIsThisFor === 2 && 'Modificación de App'}
                    {whatIsThisFor === 3 && 'Eliminación de App'}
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
                <DialogContent color='red' dividers sx={{ m: 10, p: 10 }}>
                    {
                        whatIsThisFor === 3 ?
                            <>
                                <Grid container spacing={2}>
                                    <Grid item xs={1}>

                                        <Icon style={{ color: 'red' }} className='tabler-alert-triangle'></Icon>
                                    </Grid>
                                    <Grid item xs={11}>
                                        <Typography variant='subtitle1' fontWeight={600} fontSize={16} color={'red'}> Esta seguro que desea eliminar esta App? </Typography>
                                    </Grid>
                                </Grid>
                            </> :
                            whatIsThisFor === 4 ?
                                <Grid container spacing={2}>
                                    <Grid item xs={1}>

                                        <Icon style={{ color: 'orange' }} className='tabler-alert-triangle'></Icon>
                                    </Grid>
                                    <Grid item xs={11}>
                                        <Typography variant='subtitle1' fontWeight={600} fontSize={16} color={'orange'}> Esta seguro que desea pasar esta App al siguiente Estado? </Typography>
                                    </Grid>
                                </Grid>
                                :
                                <Box
                                    component="form"
                                    sx={{ '& .MuiTextField-root': { m: 1, width: '25ch' } }}
                                    noValidate
                                    autoComplete="off"
                                    style={{ display: 'flex', justifyContent: 'center' }}
                                >
                                    <TextField
                                        error={false}
                                        id="outlined-error-helper-text"
                                        label="Nombre de la Aplicación"
                                        required
                                        size='small'
                                        disabled={whatIsThisFor === 1}
                                        defaultValue={dataForForm?.appName || ""}
                                        onChange={e => { setFormData({ ...formData, appName: e.target.value }) }}

                                        // defaultValue="Hello World"
                                        helperText=""

                                    />
                                    <TextField
                                        error={false}
                                        id="outlined-error-helper-text"
                                        label="Nombre del Cliente"
                                        required
                                        size='small'
                                        disabled={whatIsThisFor === 1}
                                        defaultValue={dataForForm?.clientName || ""}
                                        onChange={e => { setFormData({ ...formData, clientName: e.target.value }) }}

                                        // defaultValue="Hello World"
                                        helperText=""
                                    />
                                </Box>
                    }
                </DialogContent>
                <DialogActions style={{ display: 'flex', justifyContent: 'center', }} sx={{ mb: 5, pb: 5 }}>
                    <Button variant='contained' color='inherit' autoFocus onClick={handleClose}>
                        Cancelar
                    </Button>
                    <Button autoFocus variant='contained' onClick={SaveForm} disabled={whatIsThisFor === 1}>
                        {whatIsThisFor === 3 ? "Eliminar" : whatIsThisFor === 4 ? 'Continuar' :
                            "Guardar"
                        }
                    </Button>

                </DialogActions>
            </BootstrapDialog>
        </React.Fragment>
    );
}
