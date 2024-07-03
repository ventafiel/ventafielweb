'use client'

import DialogCloseButton from "@/components/utils/DialogCloseButton"
import { Button, CardContent, Dialog, DialogContent, DialogTitle, Grid,  MenuItem,  TextField, Typography } from "@mui/material"
import { useEffect, useState } from "react"

import {NewRol, UpdateRol} from "@/libs/MiEmpresaApi/UserList"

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
 

export default function UsuarioRol({ open, onClose, Filtros }: Prop) {

    const valueslocal = JSON.parse(localStorage.getItem("Values")!)

    
    const [dataFiltro, setDataFiltro] = useState(...[Filtros as Rol])
    const [data] = useState(...[Filtros as Rol])


    useEffect(()=> {
        setDataFiltro(Filtros as Rol)
    }, [Filtros, setDataFiltro])

    const handleClose = () => {
        onClose()
      }

      console.log(dataFiltro)
    
    const handlerCreate = async () => {
        const params = {
            empresaid: valueslocal.empresaId,
            nombre: dataFiltro.Roles?.map(x=> x.nombre),
            clienteid: 0,
            rolid: Number(dataFiltro.Roles?.map(x=> x.rolid))
        }
        if(params.rolid > 0){
            await UpdateRol(params)
        }
         else {
            await NewRol(params)
        }
        location.reload()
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
                        label={'Nombre Rol'}
                        className={'is-[460px]'}
                        value={dataFiltro.Rol || ""}
                        onChange={x=> {setDataFiltro({...dataFiltro, Roles:[{nombre: x.target.value, rolid: Number(x.target.value)}]})}}>
                            {data.Roles?.map(x=> (
                                <MenuItem value={x.rolid} key={x.rolid}>
                                    {x.nombre}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={8} md={6} lg={2}>
                        <Button size='large' variant='contained' color="primary" onClick={handlerCreate}>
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
