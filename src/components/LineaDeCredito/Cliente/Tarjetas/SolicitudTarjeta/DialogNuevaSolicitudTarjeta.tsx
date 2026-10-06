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

import CustomTextField from '@core/components/mui/TextField'
import DialogCloseButton from '@components/utils/DialogCloseButton'
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { crearOrdenTarjetaCompleta } from '@/libs/CreditcLine/Cliente/TarjetasOrden'
import type { TarjetaOrdenEstatus, TarjetahabienteOrdenForm } from '@/types/apps/LineaDeCredito/Cliente/TarjetasOrden'
import { TIPO_CONSUMO_OPTIONS, emptyTarjetahabienteRow } from './constants'

type EmpresaOption = { empresaid: number; nombre: string }

type FilaConId = TarjetahabienteOrdenForm & { rowId: string }

const crearFila = (): FilaConId => ({
  ...emptyTarjetahabienteRow(),
  rowId: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
})

type Props = {
  open: boolean
  onClose: () => void
  onSaved: () => void
  empresas: EmpresaOption[]
  estatusCatalog: TarjetaOrdenEstatus[]
  defaultEmpresaId?: string
}

const DialogNuevaSolicitudTarjeta = ({
  open,
  onClose,
  onSaved,
  empresas,
  estatusCatalog,
  defaultEmpresaId
}: Props) => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [empresaId, setEmpresaId] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [tipoConsumo, setTipoConsumo] = useState('1')
  const [estatusInicial, setEstatusInicial] = useState<number | null>(null)
  const [filas, setFilas] = useState<FilaConId[]>([crearFila()])
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'warning' } | null>(null)

  useEffect(() => {
    if (!open) return

    const empresaDefault =
      defaultEmpresaId ||
      (empresas[0]?.empresaid != null ? String(empresas[0].empresaid) : String(valor.empresaId || ''))

    setEmpresaId(empresaDefault)

    const estatusNueva = estatusCatalog.find(
      e => e.estatus?.toLowerCase().includes('nueva') || e.estatus?.toLowerCase().includes('pendiente')
    )

    setEstatusInicial(estatusNueva?.id ?? estatusCatalog[0]?.id ?? 1)
    setFilas([crearFila()])
    setCantidad('1')
    setTipoConsumo('1')
    setAlert(null)
  }, [open])

  useEffect(() => {
    if (!alert) return

    const t = setTimeout(() => setAlert(null), 5000)

    return () => clearTimeout(t)
  }, [alert])

  const generarFilas = () => {
    const n = Math.max(1, Math.min(50, parseInt(cantidad, 10) || 1))

    setCantidad(String(n))
    setFilas(Array.from({ length: n }, () => crearFila()))
  }

  const updateFila = (index: number, field: keyof TarjetahabienteOrdenForm, value: string) => {
    setFilas(prev => {
      const next = [...prev]

      next[index] = { ...next[index], [field]: value }

      return next
    })
  }

  const handleGuardar = async () => {
    if (!empresaId) {
      setAlert({ message: 'Seleccione un proveedor', severity: 'error' })

      return
    }

    const filasValidas = filas.filter(f => f.nombre.trim() && f.cedula.trim())

    if (filasValidas.length === 0) {
      setAlert({ message: 'Complete al menos un tarjetahabiente (nombre y cédula)', severity: 'error' })

      return
    }

    const cantidadNum = parseInt(cantidad, 10) || filasValidas.length

    setLoading(true)
    setAlert(null)

    try {
      await crearOrdenTarjetaCompleta({
        orden: {
          empresaId: Number(empresaId),
          clienteId: valor.clienteId,
          cantidad: cantidadNum,
          tipoConsumo: Number(tipoConsumo),
          estatus: estatusInicial ?? 1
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
        message: e instanceof Error ? e.message : 'No se pudo guardar la solicitud',
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) onClose()
  }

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
        aria-labelledby='solicitud-tarjeta-dialog'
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
          id='solicitud-tarjeta-dialog'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Solicitar nueva tarjeta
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
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
            <Grid container spacing={6}>
              <Grid item xs={12} sm={4} md={4} lg={4}>
                <CustomTextField
                  select
                  label='Proveedor'
                  fullWidth
                  value={empresaId}
                  onChange={e => setEmpresaId(e.target.value)}
                >
                  {empresas.map(e => (
                    <MenuItem key={e.empresaid} value={String(e.empresaid)}>
                      {e.nombre} ({e.empresaid})
                    </MenuItem>
                  ))}
                </CustomTextField>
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
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className='text-center'>
                      <CircularProgress disableShrink />
                    </td>
                  </tr>
                ) : filas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className='text-center'>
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
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogNuevaSolicitudTarjeta
