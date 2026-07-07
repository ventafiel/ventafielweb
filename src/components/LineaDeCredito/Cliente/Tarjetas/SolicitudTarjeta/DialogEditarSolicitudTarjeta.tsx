'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Alert from '@mui/material/Alert'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'

import CustomTextField from '@core/components/mui/TextField'
import DialogCloseButton from '@components/utils/DialogCloseButton'
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import {
  actualizarOrdenTarjetaCompleta,
  listarTarjetahabientesOrden,
  obtenerOrdenTarjeta
} from '@/libs/CreditcLine/Cliente/TarjetasOrden'
import type { TarjetaOrdenEstatus, TarjetahabienteOrdenForm } from '@/types/apps/LineaDeCredito/Cliente/TarjetasOrden'
import { TIPO_CONSUMO_OPTIONS, emptyTarjetahabienteRow, getEstatusLabel } from './constants'

type EmpresaOption = { empresaid: number; nombre: string }

type FilaConId = TarjetahabienteOrdenForm & { rowId: string }

const crearFila = (data?: Partial<TarjetahabienteOrdenForm>): FilaConId => ({
  ...emptyTarjetahabienteRow(),
  ...data,
  km: data?.km != null ? String(data.km) : '',
  rowId: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
})

type Props = {
  open: boolean
  ordenId: number | null
  onClose: () => void
  onSaved: () => void
  empresas: EmpresaOption[]
  estatusCatalog: TarjetaOrdenEstatus[]
}

const DialogEditarSolicitudTarjeta = ({
  open,
  ordenId,
  onClose,
  onSaved,
  empresas,
  estatusCatalog
}: Props) => {
  const params = useParams()

  const [empresaId, setEmpresaId] = useState('')
  const [clienteId, setClienteId] = useState<number | null>(null)
  const [estatusOriginal, setEstatusOriginal] = useState<number | null>(null)
  const [cantidad, setCantidad] = useState('1')
  const [tipoConsumo, setTipoConsumo] = useState('1')
  const [filas, setFilas] = useState<FilaConId[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'warning' } | null>(null)

  const estatusLabel = getEstatusLabel(estatusOriginal, estatusCatalog)

  useEffect(() => {
    if (!open || !ordenId) return

    const load = async () => {
      setLoadingData(true)
      setAlert(null)

      try {
        const [orden, tarjetahabientes] = await Promise.all([
          obtenerOrdenTarjeta(ordenId),
          listarTarjetahabientesOrden(ordenId)
        ])

        setEmpresaId(String(orden.empresaId))
        setClienteId(orden.clienteId)
        setEstatusOriginal(orden.estatus != null ? Number(orden.estatus) : null)
        setCantidad(String(orden.cantidad))
        setTipoConsumo(String(orden.tipoConsumo ?? 1))

        const filasCargadas =
          tarjetahabientes?.length > 0
            ? tarjetahabientes.map((th: {
                nombre: string
                cedula: string
                celular?: string | null
                correo?: string | null
                placa?: string | null
                km?: number | null
              }) =>
                crearFila({
                  nombre: th.nombre,
                  cedula: th.cedula,
                  celular: th.celular ?? '',
                  correo: th.correo ?? '',
                  placa: th.placa ?? '',
                  km: th.km != null ? String(th.km) : ''
                })
              )
            : [crearFila()]

        setFilas(filasCargadas)
      } catch {
        setAlert({ message: 'No se pudo cargar la solicitud', severity: 'error' })
      } finally {
        setLoadingData(false)
      }
    }

    load()
  }, [open, ordenId])

  useEffect(() => {
    if (!alert) return

    const t = setTimeout(() => setAlert(null), 5000)

    return () => clearTimeout(t)
  }, [alert])

  const generarFilas = () => {
    const n = Math.max(1, Math.min(50, parseInt(cantidad, 10) || 1))

    setCantidad(String(n))

    setFilas(prev => {
      if (n <= prev.length) return prev.slice(0, n)

      return [...prev, ...Array.from({ length: n - prev.length }, () => crearFila())]
    })
  }

  const updateFila = (index: number, field: keyof TarjetahabienteOrdenForm, value: string) => {
    setFilas(prev => {
      const next = [...prev]

      next[index] = { ...next[index], [field]: value }

      return next
    })
  }

  const eliminarFila = (index: number) => {
    setFilas(prev => {
      if (prev.length <= 1) {
        setAlert({ message: 'Debe existir al menos un tarjetahabiente', severity: 'warning' })

        return prev
      }

      const next = prev.filter((_, i) => i !== index)

      setCantidad(String(next.length))

      return next
    })
  }

  const handleGuardar = async () => {
    if (!ordenId || clienteId == null) return

    const filasValidas = filas.filter(f => f.nombre.trim() && f.cedula.trim())

    if (filasValidas.length === 0) {
      setAlert({ message: 'Complete al menos un tarjetahabiente (nombre y cédula)', severity: 'error' })

      return
    }

    const cantidadNum = parseInt(cantidad, 10) || filasValidas.length

    setLoading(true)
    setAlert(null)

    try {
      await actualizarOrdenTarjetaCompleta(ordenId, {
        orden: {
          empresaId: Number(empresaId),
          clienteId,
          cantidad: cantidadNum,
          tipoConsumo: Number(tipoConsumo),
          estatus: estatusOriginal ?? undefined
        },
        tarjetahabientes: filasValidas.map(f => ({
          nombre: f.nombre.trim(),
          cedula: f.cedula.trim(),
          celular: f.celular.trim() || null,
          correo: f.correo.trim() || null,
          placa: f.placa.trim() || null,
          km: f.km.trim() ? parseInt(f.km, 10) : null
        }))
      })

      onSaved()
      onClose()
    } catch (e) {
      setAlert({
        message: e instanceof Error ? e.message : 'No se pudo actualizar la solicitud',
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading && !loadingData) onClose()
  }

  const empresaNombre = empresas.find(e => e.empresaid === Number(empresaId))?.nombre ?? empresaId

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
        aria-labelledby='editar-solicitud-tarjeta-dialog'
        open={open}
        maxWidth='lg'
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            overflow: 'visible',
            maxHeight: 'calc(100% - 64px)'
          }
        }}
      >
        <DialogTitle
          id='editar-solicitud-tarjeta-dialog'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Editar solicitud #{ordenId}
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
          {loadingData ? (
            <div className='flex justify-center p-8'>
              <CircularProgress disableShrink />
            </div>
          ) : (
            <>
              <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
                <Grid container spacing={6}>
                  <Grid item xs={12} sm={4} md={4} lg={4}>
                    <CustomTextField label='Proveedor' fullWidth value={empresaNombre} disabled />
                  </Grid>
                  <Grid item xs={12} sm={4} md={4} lg={4}>
                    <CustomTextField
                      label='Cantidad'
                      fullWidth
                      type='number'
                      value={cantidad}
                      onChange={e => setCantidad(e.target.value)}
                      inputProps={{ min: 1, max: 50 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4} md={4} lg={4} sx={{ display: 'flex', alignItems: 'flex-end' }}>
                    <Button variant='tonal' color='secondary' fullWidth onClick={generarFilas}>
                      Generar filas
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={4} md={4} lg={4}>
                    <CustomTextField
                      select
                      label='Tipo de consumo'
                      fullWidth
                      value={tipoConsumo}
                      onChange={e => setTipoConsumo(e.target.value)}
                    >
                      {TIPO_CONSUMO_OPTIONS.map(t => (
                        <MenuItem key={t.value} value={String(t.value)}>
                          {t.label}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </Grid>
                  <Grid item xs={12} sm={4} md={4} lg={4}>
                    <CustomTextField label='Estatus' fullWidth value={estatusLabel} disabled />
                  </Grid>
                </Grid>
              </CardContent>

              <Typography variant='h6' className='mbe-4 mli-6'>
                Información tarjetahabiente
              </Typography>

              <div className='overflow-x-auto mli-6 mbe-6'>
                <table className={tableStyles.table}>
                  <thead>
                    <tr>
                      <th>NOMBRE Y APELLIDO</th>
                      <th>CÉDULA</th>
                      <th>CELULAR</th>
                      <th>CORREO</th>
                      <th>PLACA</th>
                      <th>KM</th>
                      <th>ACCIÓN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filas.length === 0 ? (
                      <tr>
                        <td colSpan={7} className='text-center'>
                          No data
                        </td>
                      </tr>
                    ) : (
                      filas.map((fila, index) => (
                        <tr key={fila.rowId}>
                          <td>
                            <CustomTextField
                              fullWidth
                              size='small'
                              value={fila.nombre}
                              onChange={e => updateFila(index, 'nombre', e.target.value)}
                            />
                          </td>
                          <td>
                            <CustomTextField
                              fullWidth
                              size='small'
                              value={fila.cedula}
                              onChange={e => updateFila(index, 'cedula', e.target.value)}
                            />
                          </td>
                          <td>
                            <CustomTextField
                              fullWidth
                              size='small'
                              value={fila.celular}
                              onChange={e => updateFila(index, 'celular', e.target.value)}
                            />
                          </td>
                          <td>
                            <CustomTextField
                              fullWidth
                              size='small'
                              value={fila.correo}
                              onChange={e => updateFila(index, 'correo', e.target.value)}
                            />
                          </td>
                          <td>
                            <CustomTextField
                              fullWidth
                              size='small'
                              value={fila.placa}
                              onChange={e => updateFila(index, 'placa', e.target.value)}
                            />
                          </td>
                          <td>
                            <CustomTextField
                              fullWidth
                              size='small'
                              type='number'
                              value={fila.km}
                              onChange={e => updateFila(index, 'km', e.target.value)}
                            />
                          </td>
                          <td>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => eliminarFila(index)}
                              disabled={filas.length <= 1}
                              aria-label='Eliminar tarjetahabiente'
                            >
                              <i className='tabler-trash text-[20px]' />
                            </IconButton>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3, pb: 4 }}>
                <Button onClick={handleClose} variant='tonal' color='secondary' disabled={loading}>
                  {TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Salir}
                </Button>
                <Button onClick={handleGuardar} variant='tonal' disabled={loading}>
                  {TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Guardar}
                </Button>
              </Grid>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogEditarSolicitudTarjeta
