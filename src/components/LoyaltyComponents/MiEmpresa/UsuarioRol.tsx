'use client'

import DialogCloseButton from '@/components/utils/DialogCloseButton'
import {
  Button,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography
} from '@mui/material'
import { useEffect, useState } from 'react'

import { GetUser, AsignarRolUsuario } from '@/libs/MiEmpresaApi/UserList'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useTour } from '@reactour/tour'

type Prop = {
  open: boolean
  onClose: () => void
  Filtros: any
  params: any
  Refrescardata: () => void
  isCliente?: boolean
}

type Rol = {
  Roles?: { rolid?: number; nombre?: string }[]
  Usuario?: { usuarioid?: number; nombre?: string }[]
  Rol?: string
}

type cliente = {
  clienteid?: number
}[]

export default function UsuarioRol({ open, onClose, Filtros, params, Refrescardata, isCliente = false }: Prop) {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 26) {
      setCurrentStep(26)
    }
  })

  const valueslocal = JSON.parse(localStorage.getItem('Values')!)

  const [dataFiltro, setDataFiltro] = useState(...[Filtros as Rol])
  const [data, SetData] = useState(...[Filtros as Rol])

  useEffect(() => {
    setDataFiltro(Filtros as Rol)
    SetData(Filtros as Rol)
  }, [Filtros, setDataFiltro])

  const handleClose = () => {
    onClose()
    setCurrentStep(27)
  }

  const handlerSave = async () => {
    const usuario = Number(dataFiltro.Usuario?.map(x => x.usuarioid))

    const cliente: cliente = await GetUser(usuario)

    console.log(Number(cliente.map(x => x.clienteid)))

    const params = {
      empresaid: (isCliente) ? 0 : valueslocal.empresaId,
      usuarioid: Number(usuario),
      clienteid: (isCliente) ? valueslocal.clienteId : 0,
      rolid: Number(dataFiltro.Roles?.map(x => x.rolid))
    }

    console.log(params)

    if (params.rolid > 0) {
      await AsignarRolUsuario(params).then(() => {
        Refrescardata()
      })
    }

    onClose()

    // location.reload()
  }

  return (
    <Dialog
      onClose={handleClose}
      aria-labelledby='customized-dialog-title'
      open={open}
      maxWidth='md'
      fullWidth
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
    >
      {' '}
      <DialogTitle align='center'>
        <Typography variant='h3' component='span'>
          {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CrearRol}
        </Typography>
        <DialogCloseButton onClick={handleClose}>
          <i className='tabler-x' />
        </DialogCloseButton>
      </DialogTitle>
      <DialogContent>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6 step-27'>
          <Grid container spacing={8} marginTop={3} marginLeft={10}>
            <Grid item xs={12} sm={8} md={6} lg={4}>
              <TextField
                label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.NombreUsuario}
                value={dataFiltro.Usuario?.map(x => x.nombre) || ''}
                disabled={true}
              ></TextField>
            </Grid>
            <Grid item xs={12} sm={8} md={6} lg={8}>
              <TextField
                select
                label={dataFiltro.Rol}
                className={'is-[460px]'}
                onChange={x => {
                  setDataFiltro({ ...dataFiltro, Roles: [{ nombre: x.target.value, rolid: Number(x.target.value) }] })
                }}
              >
                {data.Roles?.map(x => (
                  <MenuItem value={x.rolid} key={x.rolid}>
                    {x.nombre}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>{' '}
            <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
              <Grid item>
                <Button size='large' variant='contained' color='inherit' onClick={handleClose}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Cancelar}
                </Button>
              </Grid>
              <Grid item>
                <Button size='large' variant='contained' color='primary' onClick={handlerSave}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Guardar}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </DialogContent>
    </Dialog>
  )
}
