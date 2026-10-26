'use client'
import { Button, Card, CardContent, Divider, Grid, InputAdornment, MenuItem, Typography } from '@mui/material'

import type { ConfiguracionType } from '@/types/apps/Referimientos/ConfiguracionType'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { InsertConfiguracion, GetConfiguracion } from '@/libs/ReferimientosAPi/ReferimientosRequest'
import { useEffect, useState } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import { useTour } from '@reactour/tour'
import Swal from 'sweetalert2'
import { IsPalaPizza } from '@/utils/palapizza'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

export default function Configuration() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(8)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const param = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const isPalaPizza = IsPalaPizza(valor?.empresaId);

  const [, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const initialData: ConfiguracionType = {
    porcentaje_referidor: 0,
    porcentaje_referido: 0,
    aplicacion_para_referidor: '',
    aplicacion_para_referido: '',
    limit: 0
  }

  const [formData, setFormData] = useState<ConfiguracionType>(initialData)

  useEffect(() => {
    GetConfiguracion(valor.empresaId).then(response => {
      if (Array.isArray(response)) {
        const data: any = response

        setFormData(data[0])
      }
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const params = {
      empresaid: valor.empresaId,
      porcentaje_referidor: formData?.porcentaje_referidor || 0,
      porcentaje_referido: formData?.porcentaje_referido || 0,
      aplicacion_para_referidor: formData?.aplicacion_para_referidor || 'N/A',
      aplicacion_para_referido: formData?.aplicacion_para_referido || 'N/A',
      limit: formData?.limit || 0
    }

    const response = await InsertConfiguracion(params)

    if (response == 200) {
      Swal.fire({
        icon: 'success',
        title: 'Configuración',
        text: 'Configuración guardada con éxito',
      })
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al guardar el servicio.'
      })
    }

    setIsOpen(false)
  }

  // const handlerSubmite = async () => {
  //   const datosAEnviar = {
  //     ...formData,
  //     Unidad: valor.empresaId,
  //   }

  //   try {

  //       await InsertConfiguracion(datosAEnviar)

  //       Swal.fire({
  //         icon: 'success',
  //         title: 'Servicio',
  //         text: 'Servicio modificado con éxito',
  //         confirmButtonText: 'Aceptar'
  //       }).then(() => {
  //         location.reload()
  //       })


  //   } catch (error) {
  //     Swal.fire({
  //       icon: 'error',
  //       title: 'Error',
  //       text: `Ocurrió un error al guardar el servicio.\n${error}`,
  //       confirmButtonText: 'Cerrar'
  //     })
  //   }
  // }

  // const handleReset = () => {
  //   setFormData(initialData)
  //   setIsOpen(false)
  // }

  setTimeout(() => {
    setAlert(null)
  }, 7000)



  return (
    <Card className='h-auto w-[1000px] mx-auto'>
      <form onSubmit={handleSubmit}>
        <CardContent>
          <CardContent className='flex justify-center items-center w-full'>
            <Typography variant='h3'>{TraduccionPages(param).Referimiento.ConfiguracionFormulario.titulo}</Typography>
          </CardContent>
          <CardContent className='px-8'>
            <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant='h4' className='font-medium' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.Referidor}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant='h4' className='font-medium' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.Referido}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant='h6' className='font-medium' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.ReferidorMonto}
              </Typography>
                <CustomTextField
                  className='is-[380px]'
                  placeholder='200'
                  value={formData?.porcentaje_referidor || ''}
                  onChange={e => setFormData({ ...formData, porcentaje_referidor: Number(e.target.value) })}
                  InputProps={{
                    startAdornment: <InputAdornment position='start'>$</InputAdornment>
                  }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant='h6' className='font-medium' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.ReferidorMonto}
              </Typography>
                <CustomTextField
                  className='is-[380px]'
                  placeholder='200'
                  value={formData?.porcentaje_referido || ''}
                  onChange={e => setFormData({ ...formData, porcentaje_referido: Number(e.target.value) })}
                  InputProps={{
                    startAdornment: <InputAdornment position='start'>$</InputAdornment>
                  }}
              />
            </Grid>

            <Grid item xs={12} sm={6} mt={3}>
              <Typography className='font-medium mr-2' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoReferidor}
              </Typography>
              <CustomTextField
                select
                name='Tipo de Aplicación para Referidor'
                className='is-[380px]'
                value={formData?.aplicacion_para_referidor || '' }
                onChange={e => setFormData({ ...formData, aplicacion_para_referidor: e.target.value })}
              >

                <MenuItem value='' disabled>
                  Primer pedido del referido
                </MenuItem>
                <MenuItem value='Primera compra'>
                  {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderUno}
                </MenuItem>
                {!isPalaPizza && (
                  <MenuItem value='Todas las compras'>
                    {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderDos}
                  </MenuItem>
                )}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} mt={3}>
              <Typography className='font-medium mr-2' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoReferidor}
              </Typography>
              <CustomTextField
                select
                name='Tipo de Aplicación para Referidor'
                className='is-[380px]'
                value={formData?.aplicacion_para_referido || '' }
                onChange={e => setFormData({ ...formData, aplicacion_para_referido: e.target.value })}
              >

                <MenuItem value='' disabled>
                  Primer pedido del referido
                </MenuItem>
                <MenuItem value='Primera compra'>
                  {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderUno}
                </MenuItem>
                {!isPalaPizza && (
                  <MenuItem value='Todas las compras'>
                    {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderDos}
                  </MenuItem>
                )}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} mt={5}>
              <Divider />
            </Grid>

            <Grid item xs={12} sm={12}>
              <Typography variant='h4' className='font-medium' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.ReferidoSeguridad}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant='h6' className='font-medium' color='text.primary'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.ReferidorLimite}
              </Typography>
                <CustomTextField
                  className='is-[380px]'
                  placeholder='3'
                  value={formData?.limit || ''}
                  onChange={e => setFormData({ ...formData, limit: Number(e.target.value) })}
              />
            </Grid>
          </Grid>

          <AccionPermisoWrapper
            accionId={ACTION_IDS.GUARDAR_CONFIGURACION}>
            <div className='flex justify-center pt-8'>
              <Button variant='contained' type='submit' className='mr-4 h-[38px] w-[200px]'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.guardar}
              </Button>
            </div>
          </AccionPermisoWrapper>
          </CardContent>
        </CardContent>
        <Divider />
      </form>
    </Card>
  )

























  // return (
  //   <div style={{ display: 'flex' }}>
  //     {alert && (
  //       <div
  //         style={{
  //           position: 'fixed',
  //           top: 0,
  //           left: 0,
  //           right: 0,
  //           zIndex: 9999,
  //           padding: '10px',
  //           display: 'flex',
  //           justifyContent: 'center',
  //           pointerEvents: 'none'
  //         }}
  //       >
  //           {alert.message}
  //       </div>
  //     )}
  //     <Card className='w-full'>
  //       <CardContent className='pl-12 pt-8'>
  //         <Typography variant='h5'>{TraduccionPages(param).Referimiento.ConfiguracionFormulario.titulo}</Typography>
  //       </CardContent>
  //       <CardContent className='px-12 pb-12 pt-2'>
  //         <form onSubmit={handleSubmit} className='step-13'>
  //           <Grid container spacing={6}>
  //             <Grid item xs={6}>
  //               <Typography variant='h4' className='font-medium mb-2' color='text.primary'>
  //                 {TraduccionPages(param).Referimiento.ConfiguracionFormulario.Referidor}
  //               </Typography>
  //               <Grid container spacing={2} className='flex flex-wrap items-center justify-start'>
  //                 <Grid item xs={12} className='flex flex-wrap items-center justify-between'>
  //                   <Typography className='font-medium mr-2' color='text.primary'>
  //                     {TraduccionPages(param).Referimiento.ConfiguracionFormulario.porcentajeReferidor}
  //                   </Typography>
  //                   <CustomTextField
  //                     className='is-[180px]'
  //                     name='Porcentaje para Referidor'
  //                     placeholder='5%'
  //                     value={formData?.porcentaje_referidor == undefined ? 0 : formData.porcentaje_referidor}
  //                     onChange={e => setFormData({ ...formData, porcentaje_referidor: Number(e.target.value) })}
  //                   />
  //                 </Grid>
  //                 <Grid item xs={12} className='flex flex-wrap items-center justify-between'>
  //                   <Typography className='font-medium mr-2' color='text.primary'>
  //                     {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoReferidor}
  //                   </Typography>
  //                   <CustomTextField
  //                     select
  //                     name='Tipo de Aplicación para Referidor'
  //                     className='is-[180px]'
  //                     value={formData?.aplicacion_para_referidor == undefined ? '' : formData.aplicacion_para_referidor}
  //                     onChange={e => setFormData({ ...formData, aplicacion_para_referidor: e.target.value })}
  //                   >
  //                     <MenuItem value='Primera compra'>
  //                       {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderUno}
  //                     </MenuItem>
  //                     <MenuItem value='Todas las compras'>
  //                       {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderDos}
  //                     </MenuItem>
  //                   </CustomTextField>
  //                 </Grid>
  //               </Grid>
  //             </Grid>

  //             {/* Columna de Referido */}
  //             <Grid item xs={6}>
  //               <Typography variant='h4' className='font-medium mb-2' color='text.primary'>
  //                 {TraduccionPages(param).Referimiento.ConfiguracionFormulario.Referido}
  //               </Typography>
  //               <Grid container spacing={2} className='flex flex-wrap items-center justify-start'>
  //                 <Grid item xs={12} className='flex flex-wrap items-center justify-between'>
  //                   <Typography className='font-medium mr-2' color='text.primary'>
  //                     {TraduccionPages(param).Referimiento.ConfiguracionFormulario.porcentajeReferido}
  //                   </Typography>
  //                   <CustomTextField
  //                     className='is-[180px]'
  //                     name='Porcentaje para Referido'
  //                     placeholder='15%'
  //                     value={formData?.porcentaje_referido == undefined ? 0 : formData.porcentaje_referido}
  //                     onChange={e => setFormData({ ...formData, porcentaje_referido: Number(e.target.value) })}
  //                   />
  //                 </Grid>
  //                 <Grid item xs={12} className='flex flex-wrap items-center justify-between'>
  //                   <Typography className='font-medium mr-2' color='text.primary'>
  //                     {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoReferido}
  //                   </Typography>
  //                   <CustomTextField
  //                     select
  //                     name='Tipo de Aplicación para Referido'
  //                     className='is-[180px]'
  //                     value={formData?.aplicacion_para_referido == undefined ? '' : formData.aplicacion_para_referido}
  //                     onChange={e => setFormData({ ...formData, aplicacion_para_referido: e.target.value })}
  //                   >
  //                     <MenuItem value='Primera compra'>
  //                       {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderUno}
  //                     </MenuItem>
  //                     <MenuItem value='Todas las compras'>
  //                       {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderDos}
  //                     </MenuItem>
  //                   </CustomTextField>
  //                 </Grid>
  //               </Grid>
  //             </Grid>
  //           </Grid>

  //           <div className='flex justify-center pt-8'>
  //             <Button variant='contained' type='submit' onClick={handlerSubmite} className='mr-4'>
  //               {TraduccionPages(param).Referimiento.ConfiguracionFormulario.guardar}
  //             </Button>
  //           </div>
  //         </form>
  //       </CardContent>
  //     </Card>
  //   </div>
  // )
}
