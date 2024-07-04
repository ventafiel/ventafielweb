'use client'

import DialogCloseButton from "@/components/utils/DialogCloseButton"
import { Button, CardContent, Dialog, DialogContent, DialogTitle, Grid,  MenuItem,  TextField, Typography } from "@mui/material"
import { useEffect, useState } from "react"

import {GetUser, AsignarRolUsuario} from "@/libs/MiEmpresaApi/UserList"

type Prop = {
    open: boolean
    onClose: () => void
    Filtros: any
  }

type Rol = {
    Roles?: {rolid?: number,nombre?: string} [],
    Usuario?: {usuarioid?: number, nombre?: string} [],
    Rol?: string
}

type cliente = {
    clienteid?: number 
} []
 

export default function UsuarioRol({ open, onClose, Filtros }: Prop) {

    const valueslocal = JSON.parse(localStorage.getItem("Values")!)
    
    const [dataFiltro, setDataFiltro] = useState(...[Filtros as Rol])
    const [data, SetData] = useState(...[Filtros as Rol])


    useEffect(()=> {
        setDataFiltro(Filtros as Rol)
        SetData(Filtros as Rol)
    }, [Filtros, setDataFiltro])

    const handleClose = () => {
        onClose()
      }
    
    const handlerSave = async () => {
        const usuario = Number(dataFiltro.Usuario?.map(x=> x.usuarioid))

        const cliente:cliente = await GetUser(usuario)

        console.log(Number(cliente.map(x=> x.clienteid)))

        const params = {
            empresaid: valueslocal.empresaId,
            usuarioid: Number(usuario),
            clienteid: Number(cliente.map(x=> x.clienteid)),
            rolid: Number(dataFiltro.Roles?.map(x=> x.rolid))
        }

        console.log(params)

        if(params.rolid > 0){
            await AsignarRolUsuario(params)
        }
        
         onClose()

         location.reload()
    }

    return (
        <Dialog
        onClose={handleClose}
        open={open}
        fullWidth={true}
        maxWidth={'lg'}>

         <DialogTitle align="center">
            <Typography variant='h3' component='span'>
                Crear Rol
            </Typography>
            <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                <Grid container spacing={8} marginTop={3} marginLeft={10} >
                    <Grid item xs={12} sm={8} md={6} lg={4}>
                        <TextField
                        label={'Usuario Nombre'}
                        value={dataFiltro.Usuario?.map(x=> x.nombre) || ""}
                        className={'is-[300px]'}
                        disabled={true}
                        >
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={8}>
                        <TextField
                        select
                        label={dataFiltro.Rol }
                        className={'is-[460px]'}
                        onChange={x=> {setDataFiltro({...dataFiltro, Roles:[{nombre: x.target.value, rolid: Number(x.target.value)}]})}}>
                            {data.Roles?.map(x=> (
                                <MenuItem value={x.rolid} key={x.rolid}>
                                    {x.nombre}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={2}>
                        <Button size='large' variant='contained' color="primary" onClick={handlerSave}>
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
