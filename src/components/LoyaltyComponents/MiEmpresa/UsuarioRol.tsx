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

import { AsignarRolUsuario } from '@/libs/MiEmpresaApi/UserList'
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

export default function UsuarioRol({ open, onClose, Filtros, params, Refrescardata, isCliente = false }: Prop) {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 26) {
      setCurrentStep(26)
    }
  })

  const valueslocal = JSON.parse(localStorage.getItem('Values')!)

  const [dataFiltroRol, setdataFiltroRol] = useState(...[Filtros as Rol])
  const [dataRol, SetDataRol] = useState(...[Filtros as Rol])
  const [selectedRolId, setSelectedRolId] = useState<number | ''>('')

  useEffect(() => {
    setdataFiltroRol(Filtros as Rol)
    SetDataRol(Filtros as Rol)

    const roles = (Filtros as Rol)?.Roles || []
    const rolName = (Filtros as Rol)?.Rol
    const rolByName = roles.find(r => r.nombre === rolName)?.rolid
    const firstValidRolId = roles.find(r => typeof r.rolid === 'number')?.rolid

    setSelectedRolId(typeof rolByName === 'number' ? rolByName : (typeof firstValidRolId === 'number' ? firstValidRolId : ''))
  }, [Filtros, setdataFiltroRol])

  const handleClose = () => {
    onClose()
    setCurrentStep(27)
  }

  const handlerSave = async () => {
    const usuario = Number(dataFiltroRol.Usuario?.[0]?.usuarioid || 0)

    const rolid = Number(selectedRolId || dataFiltroRol.Roles?.[0]?.rolid || 0)

    const params = {
      empresaid: (isCliente) ? 0 : valueslocal.empresaId,
      usuarioid: Number(usuario),
      clienteid: (isCliente) ? valueslocal.clienteId : 0,
      rolid,
      currentUsuarioid: valueslocal.usuarioid
    }

    console.log(params)

    try {
      if (params.rolid > 0) {
        await AsignarRolUsuario(params)
        Refrescardata()
      }
    } catch (error) {
      console.error('Error al asignar rol:', error)
    } finally {
      handleClose()
    }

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
                value={dataFiltroRol.Usuario?.map(x => x.nombre) || ''}
                disabled={true}
              ></TextField>
            </Grid>
            <Grid item xs={12} sm={8} md={6} lg={8}>
              <TextField
                select
                label={dataFiltroRol.Rol}
                className={'is-[460px]'}
                value={selectedRolId}
                onChange={x => {
                  const nextRolId = Number(x.target.value)
                  const selectedRol = dataRol.Roles?.find(r => r.rolid === nextRolId)

                  setSelectedRolId(nextRolId)
                  setdataFiltroRol({
                    ...dataFiltroRol,
                    Roles: selectedRol ? [{ nombre: selectedRol.nombre, rolid: selectedRol.rolid }] : [{ rolid: nextRolId }]
                  })
                }}
              >
                {dataRol.Roles?.map(x => (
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
