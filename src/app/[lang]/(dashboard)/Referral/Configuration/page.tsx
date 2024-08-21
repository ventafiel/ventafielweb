'use client'
import { Button, Card, CardContent, Grid, MenuItem, Typography } from '@mui/material'

import type { ConfiguracionType } from '@/types/apps/Referimientos/ConfiguracionType'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { InsertConfiguracion, GetConfiguracion } from '@/libs/ReferimientosAPi/ReferimientosRequest'
import { useEffect, useState } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import Alert from '@mui/material/Alert'

export default function Configuration() {
  const param = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [respuesta, setRespuesta] = useState('')
  const initialData: ConfiguracionType = {
    porcentaje_referidor: 0,
    porcentaje_referido: 0,
    aplicacion_para_referidor: '',
    aplicacion_para_referido: ''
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
      empresaid: formData.empresaid,
      porcentaje_referidor: formData.porcentaje_referidor,
      porcentaje_referido: formData.porcentaje_referido,
      aplicacion_para_referidor: formData.aplicacion_para_referidor,
      aplicacion_para_referido: formData.aplicacion_para_referido
    }

    const response = await InsertConfiguracion(params)
    if (response == 'Ya existe una configuracion para esta empresa') {
      setAlert({
        message: `${TraduccionPages(param).Referimiento.ConfiguracionFormulario.mensaje}`,
        severity: 'warning'
      })
    }
  }

  const handleReset = () => {
    setFormData(initialData)
  }

  setTimeout(() => {
    setAlert(null)
  }, 7000)

  return (
    <div style={{ display: 'flex' }}>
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
      <Card className='w-full'>
        <CardContent className='pl-12 pt-8'>
          <Typography variant='h5'>{TraduccionPages(param).Referimiento.ConfiguracionFormulario.titulo}</Typography>
        </CardContent>
        <CardContent className='px-12 pb-12 pt-2'>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={6}>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  name='Porcentaje para Referidor'
                  label={TraduccionPages(param).Referimiento.ConfiguracionFormulario.porcentajeReferidor}
                  placeholder='5%'
                  value={formData?.porcentaje_referidor == undefined ? 0 : formData.porcentaje_referidor}
                  onChange={e => setFormData({ ...formData, porcentaje_referidor: Number(e.target.value) })}
                />
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  name='Porcentaje para Referido'
                  label={TraduccionPages(param).Referimiento.ConfiguracionFormulario.porcentajeReferido}
                  placeholder='15%'
                  value={formData?.porcentaje_referido == undefined ? 0 : formData.porcentaje_referido}
                  onChange={e => setFormData({ ...formData, porcentaje_referido: Number(e.target.value) })}
                />
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  select
                  name=' Tipo de Aplicación para Referidor'
                  label={TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoReferidor}
                  value={formData?.aplicacion_para_referidor == undefined ? '' : formData.aplicacion_para_referidor}
                  onChange={e => setFormData({ ...formData, aplicacion_para_referidor: e.target.value })}
                >
                  <MenuItem value='Primera compra'>
                    {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderUno}
                  </MenuItem>
                  <MenuItem value='Todas las compras'>
                    {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderDos}
                  </MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  fullWidth
                  select
                  name=' Tipo de Aplicación para Referido'
                  label={TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoReferido}
                  value={formData?.aplicacion_para_referido == undefined ? '' : formData.aplicacion_para_referido}
                  onChange={e => setFormData({ ...formData, aplicacion_para_referido: e.target.value })}
                >
                  <MenuItem value='Primera compra'>
                    {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderUno}
                  </MenuItem>
                  <MenuItem value='Todas las compras'>
                    {TraduccionPages(param).Referimiento.ConfiguracionFormulario.tipoPlaceholderDos}
                  </MenuItem>
                </CustomTextField>
              </Grid>
            </Grid>

            <div className='flex justify-center pt-8'>
              <Button variant='contained' type='submit' className='mr-4'>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.guardar}
              </Button>
              <Button variant='tonal' color='secondary' onClick={handleReset}>
                {TraduccionPages(param).Referimiento.ConfiguracionFormulario.cancelar}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
