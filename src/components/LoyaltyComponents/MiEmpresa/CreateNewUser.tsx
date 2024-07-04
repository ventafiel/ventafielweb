'use client'

import CustomAvatar from "@/@core/components/mui/Avatar"
import DialogCloseButton from "@/components/utils/DialogCloseButton"
import { Button, CardContent, Dialog, DialogContent, DialogTitle, Grid, MenuItem, TextField, Typography } from "@mui/material"
import classnames from 'classnames'
import { useEffect, useState } from "react"

import {CreateUsuario, UpdateUsuario} from "@/libs/MiEmpresaApi/UserList"



type Prop = {
    open: boolean
    onClose: () => void
    Filtros: any
  }

type User = { 
        Photo?: string,
        nombre?: string,
        clave?: string,
        correo?: string,
        Rol?: number,
        siteadmin?: boolean,
        Acceso?: boolean
    }


 type AddGeneralsDatainfoEmpresa = {
    data?: User
  }
 
 type Filtro = {
    Roles?: {rolid?: number,nombre?: string} [],
    User?: {nombre?: string,correo?: string, usuarioid?: number} []
 }
 

export default function CreateUser({ open, onClose, Filtros }: Prop) {

    const valueslocal = JSON.parse(localStorage.getItem("Values")!)

    const [dataFiltro, setDataFiltro] = useState(...[Filtros as Filtro])

    const [data] = useState({
            Photo: '', 
            nombre: '', 
            clave:'', 
            correo:'', 
            Rol: 0, 
            siteadmin:false, 
            Acceso: false}
)

    
    const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
            Photo: data.Photo,
            nombre: data.nombre,
            clave: data.clave,
            correo: data.correo,
            Rol: data.Rol,
            siteadmin: data.siteadmin,
            Acceso: data.Acceso
    }

    const [Data, SetData] = useState<User>(initialgenearlData)


    useEffect(()=> {
        setDataFiltro(Filtros as Filtro)
    }, [Filtros, setDataFiltro])

    const handleClose = () => {
        onClose()
      }

      const handleCreate = async () => {
        const params = {
            usuarioid: 42,
            empresaid: valueslocal.empresaId,
            nombre: String(Data.nombre),
            correo: String(Data.correo),
            password : String(Data.clave),
            rol: Number(Data.Rol),
            tipo : 'p',
            hereda  : 'N',
            admin   : Data.siteadmin == true ? 'S' : 'N',
        }

        if(dataFiltro.User?.length! > 0){
            params.usuarioid = Number(dataFiltro.User?.map(x=> x.usuarioid))
            await UpdateUsuario(params);
        }
        else {
            await CreateUsuario(params);
        }

        location.reload();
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
                        label={dataFiltro.User?.map(x=> x.nombre) || "Nombre"}
                        className={'is-[900px]'}
                        onChange={x=> {SetData({...Data, nombre: x.target.value})}}>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                        <TextField
                        disabled={dataFiltro.User?.length! > 0}
                        label={' Contraseña'}
                        value={dataFiltro.User?.map(x=> x.nombre)}
                        type="password"
                        className={'is-[460px]'}
                        onChange={x=> {SetData({...Data, clave: x.target.value})}}>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                        <TextField
                        label={'Repetir Contraseña'}
                        type="password"
                        disabled={dataFiltro.User?.length! > 0}
                        value={dataFiltro.User?.map(x=> x.nombre)}
                        className={'is-[460px]'}>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                        <TextField
                        type="email"
                        label={dataFiltro.User?.map(x=> x.correo) || "Correo"}
                        className={'is-[460px]'}
                        onChange={x=> {SetData({...Data, correo: x.target.value})}}>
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
                        disabled={dataFiltro.User?.length! > 0}
                        className={'is-[280px]'}
                        onChange={x=> {SetData({...Data, Rol: Number(x.target.value)})}}>
                        {dataFiltro.Roles?.map((x)=> (
                            <MenuItem value={x.rolid} key={x.rolid} >
                                {x.nombre}
                            </MenuItem>
                        ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={4}>
                        <TextField
                        select
                        disabled={dataFiltro.User?.length! > 0}
                        label={'Administrador de Sitio'}
                        className={'is-[280px]'}
                        onChange={x=> {SetData({...Data, siteadmin:  x.target.value == "true" ? true : false})}}>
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
                        disabled={dataFiltro.User?.length! > 0}
                        label={'Otorgar Acceso a Clientes'}
                        className={'is-[280px]'}
                        onChange={x=> {SetData({...Data, Acceso: x.target.value == "true" ? true : false})}}>
                        <MenuItem value={'true'}>
                        {'Si'}
                        </MenuItem>
                        <MenuItem value={'false'}>
                        {'No'}
                        </MenuItem>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={2} style={{marginLeft: '350px'}}>
                        <Button size='large' variant='contained' color="primary" onClick={handleCreate}>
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
