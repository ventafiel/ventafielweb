'use client'

import DialogCloseButton from "@/components/utils/DialogCloseButton";
import {  Card, CardContent, Checkbox, Dialog, DialogTitle, Grid, List, ListItem, ListItemAvatar, ListItemButton, ListItemText, ListSubheader, TextField, Typography, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import classnames from 'classnames'


import {GetModulos, GetAcciones, UpdateProducts, GetProducts} from "@/libs/MiEmpresaApi/UserList"

import type { ProductoType, ModuloType, PermisosType } from "@/types/apps/MiEmpresa/UsuariosTypes";


type Prop = {
    open: boolean,
    onClose: () => void, 
    Filtros: any,
    Products: any
}

type RolType = {
    rolid?: number,
    nombre?: string
} []

type AddGeneralsDatainfoEmpresa = {
    data?: ModuloType
  }

type AddGeneralsDataPermisos = {
    data?: PermisosType
  }

  const  executerequest =  async (requests: any, params: any)  =>  {
    return await requests(params)
}

export default function Accesos({ open, onClose, Filtros, Products }: Prop) {


    const [data] = useState({
        Modulo: [{
            ProductoID: 0,
            moduloid: 0,
            nombre: '',
            link: '',
            Acceso: 0
        }],

        permisos: [{
            ProductoID: 0,
            moduloid: 0,
            PermisoID: 0,
            nombre: '',
            link: '',
            Acceso: 0
        }]
    
    })



    const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
        modulos: [{
            nombre: data.Modulo[0].nombre,
            moduloid: data.Modulo[0].moduloid,
            ProductoID: data.Modulo[0].ProductoID,
            link: data.Modulo[0].link,
            Acceso: data.Modulo[0].Acceso
        }]
    }

    const initialPermisoslData: AddGeneralsDataPermisos['data'] = {
        permisos: [{
            nombre: data.permisos[0].nombre,
            moduloid: data.permisos[0].moduloid,
            ProductoID: data.permisos[0].ProductoID,
            PermisoID: data.permisos[0].PermisoID,
            link: data.permisos[0].link,
            Acceso: data.permisos[0].Acceso
        }]
    }




    const valueslocal = JSON.parse(localStorage.getItem("Values")!)
    

    const [visible, setVisible] = useState('hidden')
    const [visiblePermisos, setvisiblePermisos] = useState('hidden')

    const [Modulos, SetModulos] = useState<ModuloType>(initialgenearlData)
    const [Permisos, SetPermisos] = useState<PermisosType>(initialPermisoslData)
 
    const [Rol, SetRol] = useState(...[Filtros as RolType])

    const [ProductsData, SetProductsData] = useState(...[Products as ProductoType])


    const handleClose = () => {
        setVisible("hidden")
        setvisiblePermisos("hidden")
        onClose()
      }

    const Handlerproductos = async (rolid: number) => {
        const Params = {
            empresaId: valueslocal.empresaId,
            RolId: rolid
        }
        const ProductosRequest = await GetProducts(Params)
        SetProductsData(ProductosRequest as ProductoType)
    }

    const HandlerModulos = async (params: any) => {
        const DataRequest = await GetModulos(params)
        SetModulos(prevState => ({ ...prevState, ...DataRequest }))
    }

    const HandlerPermisos = async (params: any) => {
        const DataRequest = await GetAcciones(params)
        SetPermisos(prevState => ({ ...prevState, ...DataRequest }))
    }


    const handleOpen = (Modulo: number) => async () => {
        const params = {
            empresaId: valueslocal.empresaId,
            productoId: Modulo,
            RolId: Number(Rol.map(x=> x.rolid))
        }
        const DataRequest = await GetModulos(params)
        SetModulos(prevState => ({ ...prevState, ...DataRequest }))
        setVisible("visible")
        setvisiblePermisos("hidden")
    }

    const handleOpcionesOpen = (Modulo: number, Opcion: number) => async () => {
        const params = {
            empresaId: valueslocal.empresaId,
            productoId: Modulo,
            RolId: Number(Rol.map(x=> x.rolid)),
            ModuloId: Opcion
        }
        const DataRequest = await GetAcciones(params)
        SetPermisos(prevState => ({ ...prevState, ...DataRequest }))
        setvisiblePermisos("visible")
    }


      const handleToggle = (Producto: number, Modulo: number, Permiso: number, seccion: number, value: boolean) => async () => {

        const params = {
            empresaId: valueslocal.empresaId,
            productoId: Producto,
            RolId: Number(Rol.map(x=> x.rolid)),
            ModuloId: Modulo,
            PermisoID: Permiso,
            Value: value
        }

        switch(seccion){
            case 0:
                await UpdateProducts(params)
                await Handlerproductos(Number(Rol.map(x=> x.rolid))) 
                break;
            case 1:
                await UpdateProducts(params)
                await HandlerModulos(params)
                break;
            case 2:
                await UpdateProducts(params)
                await HandlerPermisos(params)
              break;
        }

      };


      useEffect(()=> {
        SetRol(Filtros as RolType)
        SetProductsData(Products as ProductoType)
    }, [Filtros, SetRol])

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
                    value={Number(Rol.map(x=> x.rolid)) || 0}>

                    </TextField>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={8}>
                    <TextField
                    disabled={true}
                    className={'is-[640px]'}
                    label={'Nombre'}
                    value={String(Rol.map(x=> x.nombre)) || ""}>

                    </TextField>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3.3}>
                    <Card>
                        <CardContent>
                        <List dense sx={{ width: '90%', maxWidth: 360, bgcolor: 'background.paper'}}>
                        <ListSubheader component="div" id="nested-list-subheader">
                           <h2>Productos</h2> 
                        </ListSubheader>
                        {ProductsData.productos?.map((value) => {
                             return (
                                <ListItem
                                key={value.ProductoID}
                                secondaryAction={
                                    <Checkbox
                                    //disabled={value.Acceso == 1 ? false : true}

                                    edge={'end'}
                                    onChange={handleToggle(value.ProductoID, 0, 0, 0, value.Acceso == 1 ? false : true)}
                                    checked={value.Acceso == 1}
                                    inputProps={{ 'aria-labelledby': value.nombre }}
                                    />

                                }
                                
                                disablePadding
                                >

                                <ListItemButton 
                                //disabled={value.Acceso == 1 ? false : true} 

                                onClick={handleOpen(value.ProductoID)}>
                                    <ListItemAvatar>
                                    <i className={classnames("tabler-chevron-right", `text-[30px]`)}/>
                                    </ListItemAvatar>
                                    <ListItemText id={value.nombre} primary={`${value.nombre}`} />
                                </ListItemButton>

                                </ListItem>
                             )
                        })}
                    </List>
                        </CardContent>
                    </Card>

                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3.5} style={{visibility: visible as "hidden"}}>
                    <Card>
                        <CardContent>
                        <List  dense sx={{ width: '90%', maxWidth: 360, bgcolor: 'background.paper'}}>
                        <ListSubheader component="div" id="nested-list-subheader">
                           <h2>Modulos</h2> 
                        </ListSubheader>
                        {Modulos.modulos?.map((value) => {
                             return (
                                <ListItem
                                key={value.moduloid}
                                secondaryAction={
                                    <Checkbox
                                    edge={'end'}
                                    onChange={handleToggle(value.ProductoID, value.moduloid, 0, 1, value.Acceso == 1 ? false : true)}
                                    checked={value.Acceso == 1}
                                    inputProps={{ 'aria-labelledby': value.nombre }}
                                    />

                                }
                                
                                disablePadding
                                >

                                <ListItemButton onClick={handleOpcionesOpen(value.ProductoID ,value.moduloid)}>
                                    <ListItemAvatar>
                                    <i className={classnames("tabler-chevron-right", `text-[30px]`)}/>
                                    </ListItemAvatar>
                                    <ListItemText id={value.link} primary={`${value.nombre}`} />
                                </ListItemButton>
                                </ListItem>
                             )
                        })}
                    </List>
                        </CardContent>
                    </Card>

                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3.5} style={{visibility: visiblePermisos as "hidden"}}>
                    <Card>
                        <CardContent>
                        <List  dense sx={{ width: '90%', maxWidth: 360, bgcolor: 'background.paper'}}>
                        <ListSubheader component="div" id="nested-list-subheader">
                           <h2>Funciones</h2> 
                        </ListSubheader>
                        {Permisos.permisos?.map((value) => {
                             return (
                                <ListItem
                                key={value.PermisoID}
                                secondaryAction={
                                    <Checkbox
                                    edge={'end'}
                                    onChange={handleToggle(value.ProductoID, value.moduloid, value.PermisoID, 2, value.Acceso == 1 ? false : true)}
                                    checked={value.Acceso == 1}
                                    inputProps={{ 'aria-labelledby': value.nombre }}
                                    />

                                }
                                
                                disablePadding
                                >

                                <ListItemButton>
                                    <ListItemAvatar>
                                    <i className={classnames("tabler-chevron-right", `text-[30px]`)}/>
                                    </ListItemAvatar>
                                    <ListItemText id={value.link} primary={`${value.nombre}`} />
                                </ListItemButton>
                                </ListItem>
                             )
                        })}
                    </List>
                        </CardContent>
                    </Card>

                </Grid>
            </Grid>
        </CardContent>
        </Dialog>
    )
}
