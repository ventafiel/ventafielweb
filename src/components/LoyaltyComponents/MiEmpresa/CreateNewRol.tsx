'use client'

import DialogCloseButton from '@/components/utils/DialogCloseButton'
import { Button, CardContent, Dialog, DialogContent, DialogTitle, Grid, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'

import { NewRol, UpdateRol } from '@/libs/MiEmpresaApi/UserList'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'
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
  Rol?: { rolid?: number; nombre?: string }[]
}

export default function CreateRol({ open, onClose, Filtros, params, Refrescardata, isCliente = false }: Prop) {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 29) {
      setCurrentStep(29)
    }

  })
  const valueslocal = JSON.parse(localStorage.getItem('Values')!)

  useEffect(() => {
    (valueslocal.tipoUsuariO == 'c') ? isCliente = true : isCliente = false
  }, [valueslocal])

  const [dataFiltro, setDataFiltro] = useState(...[Filtros as Rol])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    setDataFiltro(Filtros as Rol)
  }, [Filtros, setDataFiltro])

  const handleClose = () => {
    onClose()
    setCurrentStep(30)
  }

  const handlerCreate = async () => {
    const params = {
      empresaid: (isCliente) ? 0 : valueslocal.empresaId,
      nombre: dataFiltro.Rol?.map(x => x.nombre),
      clienteid: (isCliente) ? valueslocal.clienteId : 0,
      rolid: Number(dataFiltro.Rol?.map(x => x.rolid))
    }

    if (params.rolid > 0) {
      await UpdateRol(params)
        .then(() => {
          Refrescardata()
          setAlert({ message: 'Actualizado Correctamente', severity: 'success' })
        })
        .catch(error => {
          setAlert({ message: error, severity: 'error' })
        })
    } else {
      await NewRol(params).then(() => {
        Refrescardata()
        setAlert({ message: 'Creado Correctamente', severity: 'success' })
      })
    }

    // location.reload()
    onClose()
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}

      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth='sm'
        fullWidth
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle align='center'>
          <Typography variant='h3' component='span'>
            {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CrearRol}
          </Typography>
          <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent>
          <CardContent
            className='flex justify-between flex-col items-center md:items-center md:flex-row gap-6 step-30'
            sx={{ textAlign: 'center', width: '100%' }}
          >
            <Grid container spacing={2} marginTop={3} justifyContent='center'>
              {/* <Grid item xs={12} sm={8} md={6} lg={4}>
                <TextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Codigo}
                  value={dataFiltro.Rol?.map(x => x.rolid) || 0}
                  disabled={true}
                ></TextField>
              </Grid> */}
              <Grid item xs={12} sm={8} md={6} lg={6} sx={{ display: 'flex', justifyContent: 'center' }}>
                <TextField
                  fullWidth
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.NombreRol}
                  value={dataFiltro.Rol?.map(x => x.nombre) || ''}
                  onChange={x => {
                    setDataFiltro({
                      ...dataFiltro,
                      Rol: [{ nombre: x.target.value, rolid: Number(dataFiltro.Rol?.map(x => x.rolid)) }]
                    })
                  }}
                ></TextField>
              </Grid>
              <br />
              <br />
              <br />
              <br />
              <br />
              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Button size='large' variant='contained' color='inherit' onClick={handleClose}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Cancelar}
                </Button>
                <Button size='large' variant='contained' color='primary' onClick={handlerCreate}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Guardar}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}
