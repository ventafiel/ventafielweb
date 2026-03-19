"use client"

import { useEffect, useState } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'

import CustomTextField from '@/@core/components/mui/TextField'
import sweealert from 'sweetalert2'
import {
  AddRestrincionVenta,
  GetAllRestrincionesVenta,
  UpdateRestrincionVenta
} from '@/libs/ShoppingApi/OrdenesRequest'

type RestriccionFormType = {
  montoMinimo: string
  estado: string
  mensajePersonalizado: string
}

const initialFormValues: RestriccionFormType = {
  montoMinimo: 'RD$350',
  estado: 'ACT',
  mensajePersonalizado: ''
}

export default function RestriccionesDeVenta() {
  const [restriccionId, setRestriccionId] = useState<number | null>(null)
  const [montoMinimo, setMontoMinimo] = useState(initialFormValues.montoMinimo)
  const [estado, setEstado] = useState(initialFormValues.estado)
  const [mensajePersonalizado, setMensajePersonalizado] = useState(initialFormValues.mensajePersonalizado)
  const [initialValues, setInitialValues] = useState(initialFormValues)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadRestricciones = async () => {
      try {
        const valores = JSON.parse(localStorage.getItem('Values') || '{}')

        if (!valores.empresaId) {
          setIsLoading(false)

          return
        }

        const response = await GetAllRestrincionesVenta({ empresaId: valores.empresaId })
        const responseData = response?.data ?? response
        const data = Array.isArray(responseData) ? responseData[0] || {} : responseData || {}
        const dataId = data.id ?? data.ID ?? data.restriccionId ?? data.RestriccionId

        const montoRaw =
          data.montoMinimo ??
          data.MontoMinimo ??
          data.montoMinimoConsumo ??
          data.MontoMinimoConsumo ??
          initialFormValues.montoMinimo

        const estadoRaw = String(data.estado ?? data.Estado ?? initialFormValues.estado)

        const mensajeRaw =
          data.mesensaje ??
          data.Mesensaje ??
          data.mensajePersonalizado ??
          data.MensajePersonalizado ??
          data.mensaje ??
          data.Mensaje ??
          initialFormValues.mensajePersonalizado

        const mappedValues: RestriccionFormType = {
          montoMinimo:
            typeof montoRaw === 'number'
              ? `RD$${montoRaw}`
              : String(montoRaw || initialFormValues.montoMinimo),
          estado: estadoRaw,
          mensajePersonalizado: String(mensajeRaw || '')
        }

        setMontoMinimo(mappedValues.montoMinimo)
        setEstado(mappedValues.estado)
        setMensajePersonalizado(mappedValues.mensajePersonalizado)
        setInitialValues(mappedValues)
        setRestriccionId(dataId ?? null)
      } catch (error) {
        sweealert.fire({
          icon: 'error',
          text: 'No se pudieron cargar las restricciones de venta.'
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadRestricciones()
  }, [])

  const handleCancelar = () => {
    setMontoMinimo(initialValues.montoMinimo)
    setEstado(initialValues.estado)
    setMensajePersonalizado(initialValues.mensajePersonalizado)
  }

  const handleGuardar = async () => {
    try {
      setIsSaving(true)
      const valores = JSON.parse(localStorage.getItem('Values') || '{}')
      const montoNormalizado = Number(String(montoMinimo).replace(/[^\d.]/g, ''))

      const payload = {
        id: restriccionId,
        empresaId: valores.empresaId,
        usuarioId: valores.usuarioid,
        montoMinimo: Number.isNaN(montoNormalizado) ? 0 : montoNormalizado,
        estado,
        mesensaje: mensajePersonalizado
      }

      const response = restriccionId
        ? await UpdateRestrincionVenta(payload)
        : await AddRestrincionVenta(payload)

      if (response?.success === false) {
        throw new Error(response?.message || 'No se pudo guardar')
      }

      const responseData = response?.data ?? response
      const newId = responseData?.id ?? responseData?.ID ?? restriccionId

      if (newId) {
        setRestriccionId(newId)
      }

      const newInitialValues = {
        montoMinimo,
        estado,
        mensajePersonalizado
      }

      setInitialValues(newInitialValues)

      sweealert.fire({
        icon: 'success',
        text: 'Restricciones de venta guardadas correctamente.'
      })
    } catch (error) {
      sweealert.fire({
        icon: 'error',
        text: 'No se pudieron guardar las restricciones de venta.'
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className='rounded-xl'>
      <CardContent className='p-8 md:p-10'>
        <Typography variant='h4' className='mb-8' color='text.primary'>
          Restricciones de venta
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <CustomTextField
              fullWidth
              label='Monto mínimo para consumo'
              value={montoMinimo}
              disabled={isLoading || isSaving}
              onChange={e => setMontoMinimo(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              select
              fullWidth
              label='Estado'
              value={estado}
              disabled={isLoading || isSaving}
              onChange={e => setEstado(e.target.value)}
            >
              <MenuItem value='ACT'>Activo</MenuItem>
              <MenuItem value='INA'>Inactivo</MenuItem>
            </CustomTextField>
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Mensaje Personalizado'
              placeholder='ej: "Debe cumplir con un consumo de RD$350 para ordenar"'
              value={mensajePersonalizado}
              disabled={isLoading || isSaving}
              onChange={e => setMensajePersonalizado(e.target.value)}
            />
          </Grid>

          <Grid item xs={12}>
            <div className='flex items-center justify-center gap-4 pt-4'>
              <Button
                variant='contained'
                color='error'
                onClick={handleGuardar}
                disabled={isLoading || isSaving}
                sx={{
                  borderRadius: '8px',
                  minWidth: 120,
                  py: 1.5,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  boxShadow: '0px 6px 14px rgba(255, 76, 81, 0.35)'
                }}
              >
                {isSaving ? 'Guardando...' : 'Guardar'}
              </Button>

              <Button
                variant='contained'
                onClick={handleCancelar}
                disabled={isLoading || isSaving}
                sx={{
                  borderRadius: '8px',
                  minWidth: 120,
                  py: 1.5,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  backgroundColor: '#D7D9DE',
                  color: '#6E7480',
                  '&:hover': {
                    backgroundColor: '#C9CCD3'
                  },
                  boxShadow: 'none'
                }}
              >
                Cancelar
              </Button>
            </div>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}