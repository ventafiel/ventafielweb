'use client'
import DialogCloseButton from "@/components/utils/DialogCloseButton";
import { CardContent, Dialog, DialogTitle, Grid, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";

type Prop = {
    open: boolean,
    onClose: () => void, 
    Filtros: any
}

type RolType = {
    codigo?: number,
    nombre?: string
} []

export default function Accesos({ open, onClose, Filtros }: Prop) {


    const [Rol, SetRol] = useState(...[Filtros as RolType])

    useEffect(()=> {
        SetRol(Filtros as RolType)
    }, [Filtros, SetRol])


    const handleClose = () => {
        onClose()
      }

    return (
        <Dialog
        onClose={onClose}
        open={open}
        fullWidth={true}
        maxWidth={'lg'}>
        <DialogTitle align="center">
            <Typography variant='h3' component='span'>
                Accesos Rol
            </Typography>
            <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <CardContent>
            <Grid container spacing={8} marginTop={3} marginLeft={10}>
                <Grid item xs={12} sm={8} md={6} lg={3.7}>
                    <TextField
                    type="number"
                    disabled={true}
                    label={'Codigo'}
                    className={'is-[300px]'}
                    value={Number(Rol.map(x=> x.codigo)) || 0}>

                    </TextField>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={4}>
                    <TextField
                    disabled={true}
                    className={'is-[640px]'}
                    label={'Nombre'}
                    value={String(Rol.map(x=> x.nombre)) || ""}>

                    </TextField>
                </Grid>
            </Grid>
        </CardContent>
        </Dialog>
    )
}
