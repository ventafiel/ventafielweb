'use client'

import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'

// import MenuItem from '@mui/material/MenuItem'
import { Grid, MenuItem } from '@mui/material'

// import {  Avatar, Box,  styled} from '@mui/material'

// import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import { useParams } from 'next/navigation'

// import { useDropzone } from 'react-dropzone'


// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { ConfiguracionType, InsertSuscription } from '@/types/apps/Suscripciones/SuscripcionesType'
import { Controller, useForm } from 'react-hook-form'
import { ActualizarSuscripcion } from '@/libs/Suscripciones/SuscripcionesRequestApi'
import { useAtom } from 'jotai'
import { updateTable } from '@/components/Tutorial/atom'

type PropCreate = {
  open: boolean
  onClose: () => void
  editData?: ConfiguracionType
}

const DialogEditarSubs = ({ open, onClose, editData }: PropCreate) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [, setUpdate] = useAtom(updateTable)

  const param = useParams()

  const {
    control,
    reset,
    handleSubmit,
    trigger,
    formState: { errors }
  } = useForm<InsertSuscription>({
    defaultValues: {
      suscripcionid: 0,
      empresaid: 0,
      nombre: "",
      tipopago: "",
      precio: null,
      cantidadMaxima: null,
      descripcion: "",
      terminoscondiciones: "",
      status: ''
    }
  })

  useEffect(() => {
    if (open && editData) {
      reset({
        suscripcionid: editData.id,
        empresaid: editData.empresaid,
        nombre: editData.nombre,
        tipopago: editData.tipopago,
        precio: editData.precio,
        cantidadMaxima: editData.cantidadmaxima,
        descripcion: editData.descripcion,
        terminoscondiciones: editData.terminoscondiciones,
        status: editData.status
      })
    }
  }, [open, editData, reset])

  const onSubmit = async (data: InsertSuscription) => {
    const isValid = await trigger()

    if (isValid) {
      const params = {
        ...data,
        suscripcionid: data.suscripcionid,
        empresaid: valor.empresaId,
        nombre: data.nombre,
        tipopago: data.tipopago,
        precio: data.precio,
        cantidadMaxima: data.cantidadMaxima,
        descripcion: data.descripcion,
        terminoscondiciones: data.terminoscondiciones,
        status: data.status
      }

      ActualizarSuscripcion(params).then(() => {
        setUpdate(prev => !prev)
      })

      handleClose()

    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <div>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        PaperProps={{
          style: {
            width: '800px',
            maxWidth: '90vw'
          }
        }}
        style={{ overflow: 'auto' }}
      >
        <div>
          <DialogTitle
            id='customized-dialog-title'
            sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
          >
            <Typography variant='h3' component='span'>
              {TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.editar_suscripcion}
            </Typography>
            <DialogCloseButton
              onClick={handleClose}
              disableRipple
              sx={{ position: 'absolute', top: '8px', right: '8px' }}
            >
              <i className='tabler-x' />
            </DialogCloseButton>
          </DialogTitle>

          <DialogContent>
            <CardContent className='flex flex-col md:flex-row gap-6'>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={1}>
                  <Grid item xs={12}>
                    <Grid container spacing={6}>
                      <Grid item xs={12} md={6}>
                        <Typography>{TraduccionPages(param).Suscripciones.ConfiguracionPage.nombre}</Typography>
                        <Controller
                          name='nombre'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <CustomTextField
                              {...field}
                              fullWidth
                              {...(errors.nombre && {
                                error: true,
                                helperText: 'This field is required.'
                              })}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography>{TraduccionPages(param).Suscripciones.ConfiguracionPage.tipo_de_pago}</Typography>
                        <Controller
                          name='tipopago'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <CustomTextField
                              {...field}
                              fullWidth
                              select
                              {...(errors.tipopago && {
                                error: true,
                                helperText: 'This field is required.'
                              })}
                            >
                              <MenuItem value="Uni">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.unico}</MenuItem>
                              <MenuItem value="Dia">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.diario}</MenuItem>
                              <MenuItem value="Wek">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.semanal}</MenuItem>
                              <MenuItem value="Qui">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.quincenal}</MenuItem>
                              <MenuItem value="Men">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.mensual}</MenuItem>
                              <MenuItem value="Tri">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.trimestral}</MenuItem>
                              <MenuItem value="Sem">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.semestral}</MenuItem>
                              <MenuItem value="Anu">{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.Anual}</MenuItem>

                            </CustomTextField>
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography>{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.precio}</Typography>
                        <Controller
                          name='precio'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <CustomTextField
                              {...field}
                              fullWidth
                              type='text'
                              value={formatNumberInput(field.value)}
                              onChange={(e) => field.onChange(parseNumberInput(e.target.value))}
                              {...(errors.precio && {
                                error: true,
                                helperText: 'This field is required.'
                              })}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography>{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.cantidad_maxima}</Typography>
                        <Controller
                          name='cantidadMaxima'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <CustomTextField
                              {...field}
                              fullWidth
                              type='text'
                              value={formatNumberInput(field.value)}
                              onChange={(e) => field.onChange(parseNumberInput(e.target.value))}
                              {...(errors.cantidadMaxima && {
                                error: true,
                                helperText: 'This field is required.'
                              })}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography>{TraduccionPages(param).Suscripciones.ConfiguracionPage.descripcion}</Typography>
                        <Controller
                          name='descripcion'
                          control={control}
                          rules={{ required: false }}
                          render={({ field }) => (
                            <CustomTextField
                              {...field}
                              fullWidth
                              multiline
                              rows={12}
                              {...(errors.descripcion && {
                                error: true,
                                helperText: 'This field is required.'
                              })}
                            />
                          )}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <Typography>{TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.terminos}</Typography>
                        <Controller
                          name='terminoscondiciones'
                          control={control}
                          rules={{ required: false }}
                          render={({ field }) => (
                            <CustomTextField
                              {...field}
                              fullWidth
                              multiline
                              rows={12}
                              {...(errors.terminoscondiciones && {
                                error: true,
                                helperText: 'This field is required.'
                              })}
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid
                    item
                    container
                    spacing={2}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '10px' }}
                  >
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                      <Grid item xs={12}>
                        <Button onClick={handleClose} variant='tonal' color='secondary'>
                          {TraduccionPages(param)?.Sorteo.PrimosInstaDialog.botonCancelar}
                        </Button>
                      </Grid>
                      <Grid item xs={12}>
                        <Button variant='contained' type='submit' >
                          {TraduccionPages(param)?.Sorteo.PrimosInstaDialog.botonGuardar}
                        </Button>
                      </Grid>
                    </div>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </DialogContent>
        </div>
      </Dialog>
    </div>
  )
}


export default DialogEditarSubs
