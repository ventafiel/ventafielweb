'use client'

import { useCallback, useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import CircularProgress from '@mui/material/CircularProgress'
import classnames from 'classnames'

import CustomAvatar from '@/@core/components/mui/Avatar'
import { GetOrderStatusHistory, GetOrderWithOrderDetail } from '@/libs/ShoppingApi/OrdenesRequest'
import OrderRouteMap from './DetallePlataforma/OrderRouteMap'
import type { LatLng } from './DetallePlataforma/OrderRouteMap'

export type DeliveryPlatform = {
  name: string
  logo?: string
}

export type DeliveryStatusEvent = {
  titulo: string
  descripcion?: string
  fecha: string | Date
}

type Props = {
  open: boolean
  onClose: () => void
  order: any | null
  platform: DeliveryPlatform | null
}

// Pasos del envío según ecommerce_Status_Orden:
// 15 Nuevo pedido · 16 Llegó al restaurante · 17 Preparando · 18 En espera del delivery
// 19 Despachado · 20 En ruta · 21 Entregado
const STEPS = [
  { label: 'Confirmada', icon: 'tabler-check', statuses: [15, 16, 17] },
  { label: 'Repartidor asignado', icon: 'tabler-user-check', statuses: [18] },
  { label: 'Retirada', icon: 'tabler-package', statuses: [19] },
  { label: 'En camino', icon: 'tabler-motorbike', statuses: [20] },
  { label: 'Entregada', icon: 'tabler-home-check', statuses: [21] }
]

const getStepIndex = (statusId: number) => STEPS.findIndex(step => step.statuses.includes(statusId))

const toLatLng = (lat: unknown, lng: unknown): LatLng | null => {
  const parsedLat = Number(lat)
  const parsedLng = Number(lng)

  if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng) || parsedLat === 0 || parsedLng === 0) return null

  return { lat: parsedLat, lng: parsedLng }
}

const pick = (obj: any, ...keys: string[]) => {
  for (const key of keys) {
    const value = obj?.[key]

    if (value !== undefined && value !== null && value !== '') return value
  }

  return undefined
}

type HistoryContext = { platform: string; repartidor: string }

// Pasos que se muestran en el historial del envío, en orden. Cualquier otro estado se omite.
type HistoryStep = 'CONFIRMADO' | 'ASIGNADO' | 'EN_LOCAL' | 'RETIRADO' | 'EN_CAMINO' | 'ENTREGADO'

const HISTORY_STEPS: Record<HistoryStep, (ctx: HistoryContext) => Omit<DeliveryStatusEvent, 'fecha'>> = {
  CONFIRMADO: ({ platform }) => ({ titulo: 'Envío confirmado', descripcion: `El local confirmó el pedido en ${platform}.` }),
  ASIGNADO: ({ repartidor }) => ({
    titulo: 'Repartidor asignado',
    descripcion: repartidor ? `${repartidor} aceptó el envío.` : 'Un repartidor aceptó el envío.'
  }),
  EN_LOCAL: () => ({ titulo: 'Repartidor en el local', descripcion: 'El repartidor se presentó en el local.' }),
  RETIRADO: () => ({ titulo: 'Pedido retirado', descripcion: 'El repartidor recogió el pedido.' }),
  EN_CAMINO: () => ({ titulo: 'En camino', descripcion: 'El repartidor va hacia el cliente.' }),
  ENTREGADO: () => ({ titulo: 'Pedido entregado', descripcion: 'El cliente recibió su pedido.' })
}

// Estado de PedidosYa (PedidosYaEnviosEventos.Estado) → paso del historial.
const PEDIDOSYA_STEPS: Record<string, HistoryStep> = {
  CONFIRMED: 'CONFIRMADO',
  IN_PROGRESS: 'ASIGNADO',
  NEAR_PICKUP: 'EN_LOCAL',
  PICKED_UP: 'RETIRADO',
  NEAR_DROPOFF: 'EN_CAMINO',
  COMPLETED: 'ENTREGADO',
  
  // Speedy (SpeedyOrderStatus.Status_name)
  'PICKUP-IN-TRANSIT': 'ASIGNADO',
  'PICKUP-COMPLETED': 'RETIRADO',
  'DELIVERY-IN-TRANSIT': 'EN_CAMINO',
  'DELIVERY-COMPLETED': 'ENTREGADO'
}

// Estatus interno (ecommerce_Status_Orden) → paso del historial, para envíos sin eventos de PedidosYa.
const STATUS_STEPS: Record<number, HistoryStep> = {
  15: 'CONFIRMADO',
  18: 'ASIGNADO',
  19: 'RETIRADO',
  20: 'EN_CAMINO',
  21: 'ENTREGADO'
}

const getHistoryStep = (item: any): HistoryStep | undefined => {
  const codigo = pick(item, 'codigo', 'Codigo')
  const statusId = pick(item, 'statusId', 'StatusId')

  if (codigo) return PEDIDOSYA_STEPS[String(codigo).toUpperCase()]

  // La creación de la orden (sin código ni estatus) es la confirmación del envío.
  if (statusId == null) return 'CONFIRMADO'

  return STATUS_STEPS[Number(statusId)]
}

// Paso del historial → posición en la barra de estatus (STEPS).
const HISTORY_STEP_INDEX: Record<HistoryStep, number> = {
  CONFIRMADO: 0,
  ASIGNADO: 1,
  EN_LOCAL: 1,
  RETIRADO: 2,
  EN_CAMINO: 3,
  ENTREGADO: 4
}

// Paso más avanzado según el historial (PedidosYa avisa antes que el estatus interno). -1 si no hay.
const getHistoryStepIndex = (items: any[]) =>
  items.reduce<number>((max, item) => {
    const step = getHistoryStep(item)

    return step ? Math.max(max, HISTORY_STEP_INDEX[step]) : max
  }, -1)

// Convierte la respuesta del endpoint en los pasos del historial, del más reciente al más antiguo.
// Cada paso aparece una sola vez, con la hora en que ocurrió por primera vez.
const toHistoryEvents = (items: any[], ctx: HistoryContext): DeliveryStatusEvent[] => {
  const firstByStep = new Map<HistoryStep, string>()

  items.forEach(item => {
    const step = getHistoryStep(item)
    const fecha = String(pick(item, 'fecha', 'Fecha') ?? '')

    if (!step || !fecha) return

    const current = firstByStep.get(step)

    if (!current || new Date(fecha).getTime() < new Date(current).getTime()) firstByStep.set(step, fecha)
  })

  return Array.from(firstByStep.entries())
    .sort(([, a], [, b]) => new Date(b).getTime() - new Date(a).getTime())
    .map(([step, fecha]) => ({ ...HISTORY_STEPS[step](ctx), fecha }))
}

const formatDate = (value: unknown) => {
  if (!value) return ''

  const date = new Date(String(value))

  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' })
}

const formatTime = (value: unknown) => {
  const date = new Date(String(value))

  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('es-DO', { hour: 'numeric', minute: '2-digit' })
}

const DialogDetallePlataformaDelivery = ({ open, onClose, order, platform }: Props) => {
  const [detail, setDetail] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [historyItems, setHistoryItems] = useState<any[]>([])

  const orderId = order?.ID ?? order?.id

  const loadDetail = useCallback(async () => {
    if (!orderId) return

    setLoading(true)
    setError('')

    try {
      // El historial es secundario: si falla, el detalle se muestra igual.
      const [response, historyResponse] = await Promise.all([
        GetOrderWithOrderDetail(orderId),
        GetOrderStatusHistory(orderId).catch(() => [])
      ])

      setDetail(response?.order ?? response?.Order ?? null)
      setHistoryItems(Array.isArray(historyResponse) ? historyResponse : [])
    } catch (err: any) {
      setError(err?.message || 'No se pudo cargar el detalle de la orden')
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    if (open) loadDetail()
    else {
      setDetail(null)
      setHistoryItems([])
    }
  }, [open, loadDetail])

  if (!order || !platform) return null

  const statusId = Number(pick(detail, 'statusId', 'StatusId') ?? order.StatusID)
  const statusName = pick(detail, 'nombreEstado', 'NombreEstado') ?? order.NombreEstado

  // La barra avanza con lo que vaya más adelantado: el estatus interno o los eventos del historial.
  const currentStep = Math.max(getStepIndex(statusId), getHistoryStepIndex(historyItems))
  const sucursal = pick(detail, 'sucursal', 'Sucursal')
  const sucursalNombre = pick(sucursal, 'nombre', 'Nombre') ?? order.appName ?? ''
  const sucursalDireccion = pick(sucursal, 'direccion', 'Direccion') ?? ''
  const clienteNombre = pick(detail, 'cliente', 'Cliente') ?? order.Cliente ?? ''
  const direccionEntrega = pick(detail, 'direccionEntrega', 'DireccionEntrega') ?? order.DireccionEntrega ?? ''
  const fecha = pick(detail, 'fecha', 'Fecha') ?? order.Fecha
  const shippingId = String(order.shippingId ?? order.ShippingId ?? '').trim()
  const taskId = Number(pick(detail, 'orderTaskId', 'OrderTaskId') ?? order.OrderTaskId ?? 0)
  const envioRef = shippingId || (taskId > 0 ? String(taskId) : '')

  const pickup = toLatLng(pick(sucursal, 'latitud', 'Latitud'), pick(sucursal, 'longitud', 'Longitud'))
  const dropoff = toLatLng(pick(detail, 'latitud', 'Latitud'), pick(detail, 'longitud', 'Longitud'))

  // Nombre y vehículo del repartidor (propio o de PedidosYa, vienen de GetOrders)
  const deliveryName = String(order.NombreDelivery ?? '').trim()
  const deliveryVehicle = String(order.VehiculoDelivery ?? '').trim()
  const history = toHistoryEvents(historyItems, { platform: platform.name, repartidor: deliveryName })

  return (
    <Dialog open={open} onClose={onClose} maxWidth='lg' fullWidth>
      <DialogContent className='flex flex-col gap-6 bg-backgroundBody'>
        {/* Encabezado */}
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div className='flex flex-col gap-1'>
            <div className='flex flex-wrap items-center gap-3'>
              <Typography variant='h3'>Orden #{orderId}</Typography>
              {statusName ? <Chip label={statusName} color='primary' size='small' /> : null}
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              {platform.logo ? <CustomAvatar src={platform.logo} alt={platform.name} size={20} /> : null}
              <Typography color='text.secondary'>
                {[platform.name, sucursalNombre, formatDate(fecha), envioRef ? `Envío #${envioRef}` : '']
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outlined'
              color='secondary'
              onClick={loadDetail}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : <i className='tabler-refresh' />}
            >
              Actualizar
            </Button>
            <IconButton onClick={onClose} aria-label='Cerrar'>
              <i className='tabler-x' />
            </IconButton>
          </div>
        </div>

        {error ? (
          <Typography color='error' variant='body2'>
            {error}
          </Typography>
        ) : null}

        {/* Stepper de estatus (shrink-0: evita que el diálogo lo aplaste y corte los textos) */}
        <Card className='shrink-0'>
          <CardContent>
            <div className='flex items-start'>
              {STEPS.map((step, index) => {
                const done = currentStep > index || (currentStep === index && index === STEPS.length - 1)
                const active = currentStep === index && !done

                return (
                  <div key={step.label} className='flex flex-1 flex-col items-center gap-2 relative'>
                    {index > 0 ? (
                      <div
                        className='absolute top-5 h-[3px]'
                        style={{
                          right: '50%',
                          width: '100%',
                          backgroundColor:
                            currentStep >= index ? 'var(--mui-palette-success-main)' : 'var(--mui-palette-divider)'
                        }}
                      />
                    ) : null}
                    <CustomAvatar
                      skin={done || active ? 'filled' : 'light'}
                      color={done ? 'success' : active ? 'primary' : 'secondary'}
                      size={40}
                      className='z-[1]'
                    >
                      <i className={classnames(done ? 'tabler-check' : step.icon, 'text-xl')} />
                    </CustomAvatar>
                    <Typography
                      variant='body2'
                      className='font-medium text-center'
                      color={active ? 'primary.main' : done ? 'text.primary' : 'text.secondary'}
                    >
                      {step.label}
                    </Typography>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className='grid grid-cols-1 md:grid-cols-12 gap-6'>
          {/* Seguimiento y repartidor */}
          <div className='md:col-span-7 flex flex-col gap-6'>
            <Card>
              <CardContent className='flex flex-col gap-4'>
                <Typography variant='h5'>Seguimiento del envío</Typography>
                {loading && !detail ? (
                  <div className='flex items-center justify-center' style={{ height: 260 }}>
                    <CircularProgress />
                  </div>
                ) : (
                  <OrderRouteMap pickup={pickup} dropoff={dropoff} />
                )}
                <div className='flex flex-col'>
                  <div className='flex items-center gap-3 plb-2'>
                    <CustomAvatar skin='light' color='error' variant='rounded' size={30}>
                      <i className='tabler-tools-kitchen-2 text-lg' />
                    </CustomAvatar>
                    <Typography className='font-medium min-is-[70px]'>Retiro</Typography>
                    <Typography color='text.secondary'>
                      {[sucursalNombre, sucursalDireccion].filter(Boolean).join(' · ') || 'Sin dirección'}
                    </Typography>
                  </div>
                  <Divider />
                  <div className='flex items-center gap-3 plb-2'>
                    <CustomAvatar skin='light' color='primary' variant='rounded' size={30}>
                      <i className='tabler-home text-lg' />
                    </CustomAvatar>
                    <Typography className='font-medium min-is-[70px]'>Entrega</Typography>
                    <Typography color='text.secondary'>
                      {[clienteNombre, direccionEntrega].filter(Boolean).join(' · ') || 'Sin dirección'}
                    </Typography>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className='flex items-center gap-4'>
                {order.FotoDelivery ? (
                  <CustomAvatar src={order.FotoDelivery} size={64} />
                ) : (
                  <CustomAvatar src={platform.logo} alt={platform.name} skin='light' size={64} />
                )}
                <div className='flex flex-col'>
                  <Typography variant='h5'>{deliveryName || 'Repartidor sin asignar'}</Typography>
                  <Typography color='text.secondary'>Repartidor · {deliveryVehicle || platform.name}</Typography>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Historial de cambios */}
          <div className='md:col-span-5'>
            <Card className='bs-full'>
              <CardContent className='flex flex-col gap-4'>
                <Typography variant='h5'>Historial de cambios</Typography>
                {history.length === 0 ? (
                  <Typography color='text.secondary' variant='body2'>
                    Aún no hay historial de estatus para este envío.
                  </Typography>
                ) : (
                  <div className='flex flex-col'>
                    {history.map((event, index) => (
                      <div key={`${event.titulo}-${index}`} className='flex gap-3'>
                        <div className='flex flex-col items-center'>
                          <span
                            className='mbs-1.5 rounded-full'
                            style={{
                              width: 10,
                              height: 10,
                              backgroundColor:
                                index === 0 ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-success-main)'
                            }}
                          />
                          {index < history.length - 1 ? (
                            <span className='flex-1' style={{ width: 2, backgroundColor: 'var(--mui-palette-divider)' }} />
                          ) : null}
                        </div>
                        <div className='flex flex-1 justify-between gap-2 pbe-4'>
                          <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                              {event.titulo}
                            </Typography>
                            {event.descripcion ? (
                              <Typography variant='body2' color='text.secondary'>
                                {event.descripcion}
                              </Typography>
                            ) : null}
                          </div>
                          <Typography variant='body2' color='text.secondary' className='whitespace-nowrap'>
                            {formatTime(event.fecha)}
                          </Typography>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default DialogDetallePlataformaDelivery
