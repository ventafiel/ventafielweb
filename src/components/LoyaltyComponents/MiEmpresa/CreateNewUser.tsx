'use client'

import CustomAvatar from "@/@core/components/mui/Avatar"
import DialogCloseButton from "@/components/utils/DialogCloseButton"
import { Button, CardContent, Dialog, DialogContent, DialogTitle, Grid, MenuItem, TextField, Typography } from "@mui/material"
import classnames from 'classnames'
import { useEffect, useState } from "react"



type Prop = {
    open: boolean
    onClose: () => void
    Filtros: any
  }

type User = {
    User: {    
        Photo?: string,
        Nombre?: string,
        Password?: string,
        Correo?: string,
        Rol?: number,
        Administrador?: boolean,
        Acceso?: boolean}

 }

 type AddGeneralsDatainfoEmpresa = {
    data?: User
  }
 
 type Filtro = {
    roles?: {rolid: number,nombre: string} []
 }
 

export default function CreateUser({ open, onClose, Filtros }: Prop) {

    const [dataFiltro, setDataFiltro] = useState(...[Filtros as Filtro])

    const [data] = useState({
        User: {
            Photo: '', 
            Nombre: '', 
            Password:'', 
            Correo:'', 
            Rol: 0, 
            Administrador:false, 
            Acceso: false}
})

    
    const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
        User:{
            Photo: data.User.Photo,
            Nombre: data.User.Nombre,
            Password: data.User.Password,
            Correo: data.User.Correo,
            Rol: data.User.Rol,
            Administrador: data.User.Administrador,
            Acceso: data.User.Acceso
        }
    }

    const [Data, SetData] = useState<User>(initialgenearlData)


    useEffect(()=> {
        setDataFiltro(Filtros as Filtro)
    }, [Filtros, setDataFiltro])

    const handleClose = () => {
        onClose()
      }

    return (
        <Dialog
        onClose={handleClose}
        open={open}
        fullWidth={true}
        maxWidth={'lg'}>

         <DialogTitle align="center">
            <Typography variant='h3' component='span'>
                Crear Usuario
            </Typography>
            <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                <Grid container spacing={8} marginTop={3} marginLeft={10} >
                    <Grid item xs={12} sm={8} md={6} lg={1}>
                        <CustomAvatar variant="circular" size={70} >
                            <i className={classnames("tabler-camera-plus", `text-[30px]`)}/>
                        </CustomAvatar>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={9}>
                        <TextField
                        label={'Nombre'}
                        className={'is-[900px]'}
                        onChange={x=> {SetData({...Data, User:{Nombre: x.target.value}})}}>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                        <TextField
                        label={'Contraseña'}
                        type="password"
                        className={'is-[460px]'}
                        onChange={x=> {SetData({...Data, User:{Password: x.target.value}})}}>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                        <TextField
                        label={'Repetir Contraseña'}
                        type="password"
                        className={'is-[460px]'}>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                        <TextField
                        label={'Correo Electronico'}
                        type="email"
                        className={'is-[460px]'}
                        onChange={x=> {SetData({...Data, User:{Correo: x.target.value}})}}>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                        <TextField
                        label={'Codigo'}
                        type="text"
                        disabled={true}
                        value={"AUTOMATICO"}
                        className={'is-[460px]'}
                        >
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={4}>
                        <TextField
                        select
                        label={'Rol'}
                        className={'is-[280px]'}
                        onChange={x=> {SetData({...Data, User:{Rol: Number(x.target.value)}})}}>
                        {dataFiltro.roles?.map((x)=> (
                            <MenuItem value={x.rolid} key={x.rolid} >
                                {x.nombre}
                            </MenuItem>
                        ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={4}>
                        <TextField
                        select
                        label={'Administrador de Sitio'}
                        className={'is-[280px]'}
                        onChange={x=> {SetData({...Data, User:{Administrador: x.target.value == "true" ? true : false}})}}>
                        <MenuItem value={'true'}>
                        {'Si'}
                        </MenuItem>
                        <MenuItem value={'false'}>
                        {'No'}
                        </MenuItem>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={3}>
                        <TextField
                        select
                        label={'Otorgar Acceso a Clientes'}
                        className={'is-[280px]'}
                        onChange={x=> {SetData({...Data, User:{Acceso: x.target.value == "true" ? true : false}})}}>
                        <MenuItem value={'true'}>
                        {'Si'}
                        </MenuItem>
                        <MenuItem value={'false'}>
                        {'No'}
                        </MenuItem>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={2} style={{marginLeft: '350px'}}>
                        <Button size='large' variant='contained' color="primary">
                            Guardar
                        </Button>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={3}>
                        <Button size='large' variant='contained' color="inherit" onClick={handleClose}>
                            Cancelar
                        </Button>
                    </Grid>
                </Grid>
            </CardContent>
        </DialogContent>

        </Dialog>
    )
}
