'use client'

// React Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'

import FormControlLabel from '@mui/material/FormControlLabel'
import Button from '@mui/material/Button'

// Third-party Imports
//import { toast } from 'react-toastify'
//import { useForm } from 'react-hook-form'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import { Switch } from '@mui/material'
import { useEffect, useState } from 'react'

import type { ModificarTarjeta } from '@/types/apps/LineaDeCredito/Cliente/Tarjeta'
import { GetTarjetaDetalle } from '@/libs/CreditcLine/Cliente/Tarjeta'
import { misTarjetasNavigation } from './atom'
import { useAtom } from 'jotai'

/*type FormValues = {
  cliente: string
  lastName: string
  email: string
  password: string
  dob: Date | null | undefined
  select: string
  textarea: string
  radio: boolean
  checkbox: boolean
}*/


const FormValidationBasic = () => {
  // States
  // Hooks
  /* 
  const { handleSubmit } = useForm<FormValues>({
     defaultValues: {
       cliente: '',
       lastName: '',
       email: '',
       password: '',
       dob: null,
       select: '',
       textarea: '',
       radio: false,
       checkbox: false
     }
   })
 
   const onSubmit = () => toast.success('Form Submitted')
  */

  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [tarjetaNav] = useAtom(misTarjetasNavigation)

  const [tarjeta, setTarjeta] = useState<ModificarTarjeta>({
    tarjetaid: tarjetaNav.tarjetaid,
    clienteid: Values.clienteId,
    nombre: '',
    empresaid: Values.empresaId,
    grupoid: 0,
    subgrupoid: 0,
    celular: '',
    vehiculo: '',
    placa: '',
    kilometraje: '',
    tipoconsumo: '',
    asignacionFija: 0,
    montoTope: 0,
    tipoMontoTope: '',
    capacidadTanque: 0,
    referencia1: '',
    referencia2: '',
    referencia3: '',
    productoConsumoId: 0,
    toleranciaMinuto: 0,
    metodoAutorizacion: 0,
    tracker: 0,
    pedirPlaca: false,
    lunes: false,
    martes: false,
    miercoles: false,
    jueves: false,
    viernes: false,
    sabado: false,
    domingo: false,
    usuarioid: Values.usuarioid
  })


  const getInfo = async () => {

    try {
      const response = await GetTarjetaDetalle({
        tarjetaid: tarjetaNav.tarjetaid,
        empresaid: Values.empresaId,
        clienteid: Values.clienteId
      }) as ModificarTarjeta;

      setTarjeta({ ...response })

    } catch (error) {

      console.error(error)
    }
  }

  useEffect(() => {
    getInfo();
  }, [])

  return (
    <Card>
      <div className='flex justify-between'>
        <CardHeader title='Información General' />
        <Switch defaultChecked className='mt-6' />
        <div className='m-4'>
          <Button variant='contained' size='large' className='mr-2 px-1'>
            <i className='tabler-crown text-[26px]'></i>
          </Button>
          <Button variant='contained' size='large' className='mr-2 px-1'>
            <i className='tabler-info-circle text-[26px]'></i>
          </Button>
          <Button variant='tonal' size='large' className='px-1'>
            <i className='tabler-arrow-bar-to-up text-[26px]'></i>
          </Button>
        </div>
      </div>
      <CardContent>
        <form onSubmit={() => { }}>
          <Grid container spacing={4}>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Tarjetahabiente'
                placeholder='Tarjeta Habiente'
                value={tarjeta.nombre}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                disabled
                fullWidth
                label='Numero'
                placeholder='NUMERO'
                value={tarjeta.tarjetaid}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Grupo'
                placeholder='PIN Code'
                value={tarjeta.grupoid}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Sub-Grupo'
                placeholder='PIN Code'
                value={tarjeta.subgrupoid}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Telefono'
                placeholder='Address'
                value={tarjeta.celular}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Vehiculo'
                placeholder='Address'
                value={tarjeta.vehiculo}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Placa'
                placeholder='Address'
                value={tarjeta.placa}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Kilometraje'
                placeholder='Address'
                value={tarjeta.kilometraje}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Tipo de Consumo'
                placeholder='United States'
                value={tarjeta.tipoconsumo}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Asignación Fija'
                placeholder='City'
                value={tarjeta.asignacionFija}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Monto Tope'
                placeholder='State'
                value={tarjeta.montoTope}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Capacidad de Tanque Galon/Litro'
                placeholder='United States'
                value={tarjeta.capacidadTanque}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='1ra Referencia'
                placeholder='United States'
                value={tarjeta.referencia1}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='2da Referencia'
                placeholder='United States'
                value={tarjeta.referencia2}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Métodos de Autorización'
                placeholder='Autorizar por Tarjeta'
                value={tarjeta.metodoAutorizacion}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='GPS'
                placeholder='Seleccionar'
                value={tarjeta.tracker}
              />
            </Grid>
            <Grid item xs={12} className='flex justify-between'>
              <FormControlLabel
                control={
                  <Switch
                    checked={tarjeta.pedirPlaca}
                    onChange={(e) =>
                      setTarjeta({ ...tarjeta, pedirPlaca: e.target.checked })
                    }
                  />
                }
                label='Pedir Placa y Kilometraje al momento de consumir'
              />
              <Button variant='contained' size='large'>
                Guardar
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  )
}

export default FormValidationBasic
