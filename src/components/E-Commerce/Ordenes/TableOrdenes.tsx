'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import { getLocalizedUrl } from '@/utils/i18n'
import Typography from '@mui/material/Typography'
import { useParams } from 'next/navigation'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

import tableStyles from '@core/styles/table.module.css'
import type { OrdenType } from '@/types/apps/Shopping/Ordenes'
import { Button, Checkbox, Menu } from '@mui/material'
import CircularProgress from '@mui/material/CircularProgress'
import type { Locale } from '@/configs/i18n'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Buttonexport from '@/components/utils/Buttonexport'
import {
  GetOrders,
  UpdateStatusOrden,
  CaptureHoldAZulPayment,
  CancelHoldAZulPayment,
  SendOrderToPedidosYaManual,
  SendOrderToSpeedyManual
} from '@/libs/ShoppingApi/OrdenesRequest'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { GetInfoKeys } from '@/libs/MiEmpresaApi/UserTerminales'
import { format } from 'date-fns'
import CustomAvatar from '@/@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import sweealert from 'sweetalert2'
import DialogDeliveryAsing from '../DialogDeliveryAsing'
import DialogNotificarRetraso from './DialogNotificarRetraso'
import DialogDetallePlataformaDelivery from './DialogDetallePlataformaDelivery'
import type { DeliveryPlatform } from './DialogDetallePlataformaDelivery'
import { ACTION_IDS } from '@/const/actionIds'
import PermisosAcciones from '../../PermisosAcciones'
import AccionPermisoWrapper from '../../AccionPermisoWrapper'
import { NotificationSendUser } from '@/libs/Notifications/NotificationMain'
import { IsPalaPizza } from '@/utils/palapizza'
import { GetEmpresasTiendaByMarketplace, GetMarketplacesByTienda } from '@/libs/CRMApi/AppsRequests'
import { deliveryIntegrations } from '@/data/integrationsData'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type UsersTypeWithAction = any & {
  action?: string
}


const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {

  const searchValue = value.replace('#', '');


  if (!Number.isNaN(parseInt(searchValue)) && row.original.ID && row.original.ID.toString().includes(searchValue)) {
    const itemRank = rankItem(row.original.ID.toString(), searchValue);

    addMeta({
      itemRank
    });

    return true;
  }

  // Para otras columnas, usar el ranking estándar
  const itemRank = rankItem(row.getValue(columnId), value);

  // Almacenar la información de itemRank
  addMeta({
    itemRank
  });


  return itemRank.passed;
};

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  // States
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

interface StatusInfo {
  label: string
  color: string
}


interface StatusMap {
  [key: number]: StatusInfo
}

type Props = {
  params: any
  tableData: any
}

// Se agrega ClienteID al tipo para poder usarlo en notificaciones masivas
type OrdersStatusType = {
  ID: number,
  StatusID: number,
  ClienteID: number,
  EmpresaID?: number | null,
  MarketPlaceId?: number | null,
  IsInStoreSales?: number | boolean | string,
  NombreDelivery?: string
}


const columnHelper = createColumnHelper<UsersTypeWithAction>()

const getEmpresaId = (item: any) => Number(item?.cliente_tiendaID ?? item?.EmpresaID ?? item?.empresaid ?? item?.empresaId ?? item?.id)

// El endpoint GetOrders resuelve el origen tanto para marketplaces como para órdenes directas.
const getOrderAppName = (order: any): string => order?.appName?.trim() || 'Sin nombre'

// Plataforma externa de la que viene el delivery (Speedy, PedidosYa, etc.).
// Se lee del campo que devuelva GetOrders; si no viene, se intenta deducir del nombre del delivery.
const normalizePlatformText = (value: unknown) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

const findDeliveryIntegration = (value: unknown) => {
  const normalized = normalizePlatformText(value)

  if (!normalized) return null

  return deliveryIntegrations.find(integration => normalized.includes(normalizePlatformText(integration.name))) ?? null
}

const findPlatformByName = (name: string) => {
  const integration = deliveryIntegrations.find(item => item.name === name)

  return { name, logo: integration?.logo }
}

const getOrderDeliveryPlatform = (order: any): { name: string; logo?: string } | null => {
  const rawPlatform =
    order?.PlataformaDelivery ??
    order?.plataformaDelivery ??
    order?.DeliveryPlatform ??
    order?.deliveryPlatform ??
    order?.ProveedorDelivery ??
    order?.proveedorDelivery

  if (rawPlatform && String(rawPlatform).trim()) {
    const integration = findDeliveryIntegration(rawPlatform)

    return integration ? { name: integration.name, logo: integration.logo } : { name: String(rawPlatform).trim() }
  }

  // GetOrders devuelve o.* de ecommerce_Orden:
  // - OrderTaskId se guarda cuando la orden se envía a Speedy.
  // - shippingId se guarda cuando la orden se envía a PedidosYa.
  const speedyTaskId = Number(order?.OrderTaskId ?? order?.orderTaskId ?? 0)
  const pedidosYaShippingId = String(order?.shippingId ?? order?.ShippingId ?? '').trim()

  if (speedyTaskId > 0) return findPlatformByName('Speedy')
  if (pedidosYaShippingId) return findPlatformByName('PedidosYa')

  const integrationByName = findDeliveryIntegration(order?.NombreDelivery ?? order?.DeliveryName)

  return integrationByName ? { name: integrationByName.name, logo: integrationByName.logo } : null
}

const uniqueOrders = (orders: any[]) => {
  const ordersByKey = new Map<string, any>()

  orders.forEach(order => {
    ordersByKey.set(`${order.ID}-${getEmpresaId(order) || order.EmpresaID || order.empresaid || ''}`, order)
  })

  return Array.from(ordersByKey.values())
}

const isOrderMatchingDate = (fechaStr: any, yearStr: string, monthStr: string, dayStr: string) => {
  if (!fechaStr) return true
  if ((!yearStr || yearStr === '0') && (!monthStr || monthStr === '0') && (!dayStr || dayStr === '0')) return true

  const str = String(fechaStr)
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/)

  if (match) {
    const [, y, m, d] = match
    const strMatches =
      (!yearStr || yearStr === '0' || y === yearStr) &&
      (!monthStr || monthStr === '0' || parseInt(m, 10) === parseInt(monthStr, 10)) &&
      (!dayStr || dayStr === '0' || parseInt(d, 10) === parseInt(dayStr, 10))

    if (strMatches) return true
  }

  const dateObj = new Date(fechaStr)

  if (isNaN(dateObj.getTime())) return true

  const localMatches =
    (!yearStr || yearStr === '0' || dateObj.getFullYear() === parseInt(yearStr, 10)) &&
    (!monthStr || monthStr === '0' || dateObj.getMonth() + 1 === parseInt(monthStr, 10)) &&
    (!dayStr || dayStr === '0' || dateObj.getDate() === parseInt(dayStr, 10))

  const utcMatches =
    (!yearStr || yearStr === '0' || dateObj.getUTCFullYear() === parseInt(yearStr, 10)) &&
    (!monthStr || monthStr === '0' || dateObj.getUTCMonth() + 1 === parseInt(monthStr, 10)) &&
    (!dayStr || dayStr === '0' || dateObj.getUTCDate() === parseInt(dayStr, 10))

  return localMatches || utcMatches
}

const isOrderMatchingSucursal = (order: any, sucursalStr: string) => {
  if (!sucursalStr || sucursalStr === '0') return true

  // Extraer la sucursal buscando exactamente todas las posibles variantes de casing
  const rawSucursal =
    order?.SucursalId ??
    order?.sucursalId ??
    order?.SucursalID ??
    order?.sucursalid ??
    order?.userSucursal ??
    order?.UserSucursal ??
    order?.idSucursal ??
    order?.IdSucursal

  if (rawSucursal !== undefined && rawSucursal !== null && rawSucursal !== '') {
    return Number(rawSucursal) === Number(sucursalStr)
  }

  // Fallback para marketplaces donde la sucursal es la tienda
  const orderEmpresaId = Number(order?.cliente_tiendaID ?? order?.EmpresaID ?? order?.empresaid ?? 0)

  return orderEmpresaId === Number(sucursalStr)
}

const statusMap: StatusMap = {
  15: { label: '#FF4C51', color: '#FEECEB' },
  16: { label: '#00BAD1', color: '#00BAD129' },
  17: { label: '#436CFF', color: '#436CFF3D' },
  18: { label: '#FF9F43', color: '#FF9F4329' },
  19: { label: '#FFC107', color: '#FFC10733' },
  20: { label: '#A6C2F0 ', color: '#D2E0FB' },
  21: { label: '#28C76F', color: '#28C76F29' }
}

type ChipStyle = {
  textColor: string
  backgroundColor: string
}

const paymentTypeStyles: Record<number, ChipStyle> = {
  1: { textColor: '#F4B400', backgroundColor: '#F4B40029' },
  2: { textColor: '#28C76F', backgroundColor: '#28C76F29' },
  3: { textColor: '#00BAD1', backgroundColor: '#00BAD129' }
}

const purchaseTypeStyles: Record<string, ChipStyle> = {
  'En tienda': { textColor: '#00BAD1', backgroundColor: '#00BAD129' },
  Delivery: { textColor: '#FF9F43', backgroundColor: '#FF9F4329' }
}

const TableOrdenes = ({ params, tableData }: Props) => {
  const { lang: locale } = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [orders] = useState<OrdersStatusType[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [openRetraso, setOpenRetraso] = useState(false)
  const [selectedOrderRetraso, setSelectedOrderRetraso] = useState<any | null>(null)
  const [plataformaDetalle, setPlataformaDetalle] = useState<{ order: any; platform: DeliveryPlatform } | null>(null)
  const [verboton, setverboton] = useState(false)
  const [datosparams, setdatosparams] = useState({})

  // STATES
  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<any[]>([...(tableData || [])])
  const [globalFilter, setGlobalFilter] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const today = new Date()
  const [filterDay, setFilterDay] = useState<string>(String(today.getDate()))
  const [filterMonth, setFilterMonth] = useState<string>(String(today.getMonth() + 1))
  const [filterYear, setFilterYear] = useState<string>(String(today.getFullYear()))
  const [filterSucursal, setFilterSucursal] = useState<string>('0')
  const [sucursales, setSucursales] = useState<Array<{ empresaid: number | string; nombre: string }>>([])

  // null = aún no se resolvieron las empresas a consultar; evita cargar las órdenes dos veces al montar.
  const [orderEmpresaIds, setOrderEmpresaIds] = useState<number[] | null>(null)
  const [isAzulActive, setIsAzulActive] = useState(false)
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))
  const showSucursalFilter = !isBranchLimited

  // Las notificaciones de órdenes creadas desde un marketplace deben enviarse al marketplace.
  // Para órdenes directas, MarketPlaceId no existe y se utiliza el EmpresaID de la tienda.
  const getNotificationEmpresaId = (marketPlaceId?: number | null, empresaId?: number | null) => {
    const parsedMarketPlaceId = Number(marketPlaceId)

    if (Number.isFinite(parsedMarketPlaceId) && parsedMarketPlaceId > 0) return parsedMarketPlaceId

    const parsedEmpresaId = Number(empresaId)

    return Number.isFinite(parsedEmpresaId) && parsedEmpresaId > 0
      ? parsedEmpresaId
      : Number(valor.empresaId)
  }

  // El cambio de estatus siempre pertenece a la tienda que procesará la orden.
  // En la vista general de un marketplace, este EmpresaID debe salir del detalle de la orden y no de la sesión.
  const getOrderEmpresaId = (empresaId?: number | null) => {
    const parsedEmpresaId = Number(empresaId)

    return Number.isFinite(parsedEmpresaId) && parsedEmpresaId > 0
      ? parsedEmpresaId
      : Number(valor.empresaId)
  }

  const handleSucursalChange = (value: string) => {
    setFilterSucursal(value)

    // if (value !== '0') {
    //   setFilterDay('0')
    //   setFilterMonth('0')
    //   setFilterYear('0')
    // }
  }

  // Función para obtener los días del mes
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month, 0).getDate()
  }

  // Función para obtener un día válido al cambiar mes o año
  const getValidDay = (month: number, year: number, currentDay: number) => {

    const daysInMonth = getDaysInMonth(month, year)

    return Math.min(currentDay, daysInMonth)

  }

  // Función para generar array de días válidos
  const getValidDays = () => {

    if (!filterMonth || !filterYear || filterMonth === '0' || filterYear === '0') return []

    const daysInMonth = getDaysInMonth(parseInt(filterMonth), parseInt(filterYear))

    return Array.from({ length: daysInMonth }, (_, i) => String(i + 1))
  }

  // Opciones para Caribbean (empresaid = 1267)
  const optionsCaribbean = new Set([
    'Detalle del cliente',
    'Confirmar Orden',
    'Listo para Entregar',
    'Entregado',
    'Cancelar Orden'
  ])

  const isPalaPizzaCompany = valor.empresaId === 1339

  const palaPizzaStatusLabels: Record<number, string> = {
    15: 'Nuevo Pedido',
    16: 'Llegó la orden al restaurante',
    17: 'Preparando',
    18: 'En Espera del Delivery',
    19: 'Despachado',
    20: 'En ruta',
    21: 'Entregado'
  }

  const showInvalidStatusAlert = (text = 'No puedes saltar estados en tus órdenes') => {
    sweealert.fire({
      text,
      icon: 'error'
    })
  }

  const canMoveToPreparing = (statusId: number) => [15, 16, 17].includes(Number(statusId))

  const canMoveToReady = (statusId: number) => Number(statusId) === 16

  const canOpenDeliveryAssignment = (order?: Partial<OrdersStatusType>) =>
    Boolean(order && canAssignDelivery(order.IsInStoreSales) && [17, 18].includes(Number(order.StatusID)))

  const canMoveToDispatched = (order?: Partial<OrdersStatusType>) => {
    if (!order) return false

    const isStorePurchase = !canAssignDelivery(order.IsInStoreSales)

    return Number(order.StatusID) === 18 || (isStorePurchase && Number(order.StatusID) === 17)
  }

  const canMoveToOnRoute = (statusId: number) => Number(statusId) === 19

  const canMoveToDelivered = (order?: Partial<OrdersStatusType>) => {
    if (!order) return false

    const statusId = Number(order.StatusID)
    const isStorePurchase = !canAssignDelivery(order.IsInStoreSales)

    if (statusId === 20) return true
    if (isPalaPizzaCompany && statusId === 19) return true
    if (valor.empresaId === 1267 && statusId === 17) return true

    return isStorePurchase && statusId === 19
  }

  // ---- Envío manual a plataformas de delivery (PedidosYa / Speedy) ----

  // Validaciones que se pueden hacer con los datos de GetOrders. Devuelve el mensaje de error o null.
  // Las de sucursal activa y coordenadas las hará el backend.
  const getPlatformSendError = (order: any) => {
    const statusId = Number(order?.StatusID)
    const speedyTaskId = Number(order?.OrderTaskId ?? order?.orderTaskId ?? 0)
    const shippingId = String(order?.shippingId ?? order?.ShippingId ?? '').trim()

    if (statusId === 21) return 'La orden ya fue entregada.'
    if (speedyTaskId > 0) return `La orden ya está en curso con Speedy (tarea #${speedyTaskId}).`
    if (shippingId) return `La orden ya está en curso con PedidosYa (envío #${shippingId}).`
    if (statusId === 19 || statusId === 20) return 'La orden ya fue despachada o está en ruta.'

    return null
  }

  const handleSendToPlatform = (order: any, platformName: 'PedidosYa' | 'Speedy') => {
    const error = getPlatformSendError(order)

    if (error) {
      sweealert.fire({ title: `No se puede enviar a ${platformName}`, text: error, icon: 'error' })

      return
    }

    // Endpoint de cada plataforma.
    const sendRequest = platformName === 'PedidosYa' ? SendOrderToPedidosYaManual : SendOrderToSpeedyManual

    sweealert
      .fire({
        title: `Enviar a ${platformName}`,
        text: `¿Deseas enviar la orden #${order.ID} a ${platformName}?`,
        icon: 'question',
        showCancelButton: true,
        cancelButtonText: 'Cancelar',
        confirmButtonText: 'Sí, enviar',
        showLoaderOnConfirm: true,
        allowOutsideClick: () => !sweealert.isLoading(),

        // Llama al backend con el botón en carga; si falla, el mensaje sale en la misma ventana.
        preConfirm: async () => {
          try {
            return await sendRequest(getOrderEmpresaId(order.EmpresaID), order.ID)
          } catch (err: any) {
            sweealert.showValidationMessage(err?.message || `No se pudo enviar la orden a ${platformName}`)

            return false
          }
        }
      })
      .then(result => {
        if (!result.isConfirmed) return

        sweealert.fire({
          title: 'Orden enviada',
          text: result.value?.message || `La orden #${order.ID} se envió a ${platformName}.`,
          icon: 'success',
          preConfirm: () => location.reload()
        })
      })
  }

  // Ícono y color de cada plataforma en el menú de acciones (mismo estilo que las demás opciones).
  // activeField: campo que manda el backend si la plataforma está activa en la sucursal.
  const PLATFORM_OPTIONS = [
    { name: 'PedidosYa', icon: 'tabler-motorbike', color: '#FA0050', activeField: 'SucursalTienePedidosYa' },
    { name: 'Speedy', icon: 'tabler-moped', color: '#05A1DC', activeField: 'SucursalTieneSpeedy' }
  ] as const

  // Opciones "Enviar a PedidosYa" / "Enviar a Speedy": solo órdenes con delivery
  // y solo las plataformas activas en la sucursal (Mi empresa > Sucursales).
  const getPlatformOptions = (order: any) =>
    canAssignDelivery(order?.IsInStoreSales)
      ? PLATFORM_OPTIONS.filter(platform => Boolean(order?.[platform.activeField])).map(platform => ({
          text: `Enviar a ${platform.name}`,
          icon: `${platform.icon} text-[22px]`,
          menuItemProps: {
            className: 'flex items-center gap-5 text-textSecondary',
            style: { backgroundColor: `${platform.color}29`, color: platform.color, marginBottom: '10px' },
            onClick: () => handleSendToPlatform(order, platform.name)
          }
        }))
      : []

  //Se agrega clienteId como parámetro opcional para pasar el ID real del cliente
  const handlerClickEvent = (values: number[], StatusId: number, Descripcion: string, clienteId?: number, marketPlaceId?: number | null, empresaId?: number | null) => {
    const params = {
      Empresaid: getOrderEmpresaId(empresaId),
      StatusId: StatusId,
      usuarioID: valor.usuarioid,
      Descripcion: Descripcion,
      orders: values
    }

    sweealert.fire({
      title: 'Confirmación de Cambio de Status',
      text: '¿Estás de acuerdo en cambiar el Status?',
      icon: 'warning',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Sí, cambiar',
      preConfirm: () => {
        return UpdateStatusOrden(params).then(async (x) => {
          if (x) {
            // Enviar notificación al usuario sobre el cambio de estado
            try {
              const notificationData = {
                empresaId: getNotificationEmpresaId(marketPlaceId, empresaId),
                usuarioId: clienteId ?? 0,
                title: `Orden #${values[0]} - ${Descripcion}`,
                body: `El estado de la orden #${values[0]} ha cambiado a: ${Descripcion}`,
                imageUrl: '',
                actionType: 'OrderStatus',
                orderId: values[0]
              };

              await NotificationSendUser(notificationData);
            } catch (notificationError) {
              // No bloqueamos el flujo principal si falla la notificación
              sweealert.fire({
                text: 'Error al enviar notificación',
                icon: 'error'
              });
            }

            sweealert.fire({
              text: 'Status actualizado correctamente',
              icon: 'success',
              preConfirm: () => location.reload()
            });
          } else {
            sweealert.fire({
              text: 'Ha ocurrido un error actualizando la orden',
              icon: 'error'
            });
          }
        });
      }
    });

    handleClose()
  }

  const handlerClickCheck = (order: OrdersStatusType, checked: boolean) => {
    if (!orders.map(x => x.ID == order.ID).includes(true) && checked == false) {
      if (orders.length > 0 && !orders.map(x => x.StatusID == order.StatusID).includes(true)) {
        sweealert.fire({
          title: 'Estado de Orden',
          text: 'Debe de seleccionar ordenes del mismo Status',
          icon: 'warning'
        })
      }
      else {
        orders.push(order)
      }
    }
    else {
      if (checked == true) {
        const index = orders.findIndex(x => x.ID == order.ID)

        if (index >= 0) {
          orders.splice(index, 1);
        }
      }
    }

    setverboton(true)
  }

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const OpenDelivey = (values: any) => {
    setDialogOpen(true)

    const params = {
      Empresaid: valor.empresaId,
      usuarioID: valor.usuarioid,
      orders: values
    }

    setdatosparams(params)
  }

  const OpenDeliveys = (selectedOrderIds = orders.map(x => x.ID)) => {
    setDialogOpen(true)

    const params = {
      Empresaid: valor.empresaId,
      usuarioID: valor.usuarioid,
      orders: selectedOrderIds
    }

    setdatosparams(params)
  }

  /*const handleClick = (status: number, description: string) => {
   handlerClickEvent(orders.map(x => x.ID), status, description)
 };*/

  const handleClickEvent = (event: any) => {
    setAnchorEl(event.currentTarget);
  }

  const handleClose = () => {
    setAnchorEl(null);
  };



  useEffect(() => {
    let isMounted = true

    setOrderEmpresaIds(null)

    const loadOrderEmpresaIds = async () => {
      const currentEmpresaId = Number(valor.empresaId)
      const empresaIds = new Set<number>()

      if (currentEmpresaId > 0) {
        empresaIds.add(currentEmpresaId)
      }

      const marketplaceStores = await GetEmpresasTiendaByMarketplace({ empresaIdMarketplace: valor.empresaId }).catch(() => [])

      const relatedMarketplaces =
        Array.isArray(marketplaceStores) && marketplaceStores.length > 0
          ? []
          : await GetMarketplacesByTienda({ tiendaId: valor.empresaId }).catch(() => [])

        ;[marketplaceStores, relatedMarketplaces].forEach(group => {
          if (!Array.isArray(group)) return

          group.forEach(item => {
            const empresaId = getEmpresaId(item)

            if (empresaId > 0) {
              empresaIds.add(empresaId)
            }
          })
        })

      if (isMounted) {
        setOrderEmpresaIds(Array.from(empresaIds))
      }
    }

    loadOrderEmpresaIds()

    return () => {
      isMounted = false
    }
  }, [valor.empresaId])

  useEffect(() => {
    if (orderEmpresaIds === null) return

    const params: any = {

      empresaid: valor.empresaId

    }

    const activeSucursal = showSucursalFilter
      ? (filterSucursal !== '0' ? filterSucursal : undefined)
      : (isBranchLimited ? String(valor.userSucursal) : undefined)

    if (activeSucursal) {
      params.sucursalid = parseInt(activeSucursal)
    }

    // Siempre agregar los filtros (0 representa 'Todos')
    if (filterMonth) {
      params.month = filterMonth === '0' ? 0 : parseInt(filterMonth)
    }

    if (filterYear) {
      params.year = filterYear === '0' ? 0 : parseInt(filterYear)
    }

    if (filterDay) {
      params.day = filterDay === '0' ? 0 : parseInt(filterDay)
    }

    const empresaIds = orderEmpresaIds.length > 0 ? orderEmpresaIds : [Number(valor.empresaId)]

    setIsLoading(true)

    Promise.all(
      empresaIds.map(async empresaId => {
        const orderParams = {
          ...params,
          empresaid: empresaId,
          sucursalid: activeSucursal ? parseInt(activeSucursal) : undefined
        }

        try {
          const result = await GetOrders(orderParams)

          return Array.isArray(result)
            ? result.map(order => ({
              ...order,
              EmpresaID: getEmpresaId(order) || empresaId
            }))
            : []
        } catch (error) {
          console.error(`Error fetching orders for empresa ${empresaId}:`, error)

          return []
        }
      })
    )
      .then(result => result.flat())
      .then(result => {
        // Sort data by date in descending order (newest first)
        let sortedData = uniqueOrders(result).sort((a, b) => {
          return new Date(b.Fecha).getTime() - new Date(a.Fecha).getTime()
        });

        // Filtrar por fecha en frontend para garantizar coincidencia exacta con los filtros
        sortedData = sortedData.filter(order => isOrderMatchingDate(order.Fecha, filterYear, filterMonth, filterDay))

        // Filtrar por sucursal si está seleccionada o si el usuario está limitado a una sucursal
        if (showSucursalFilter && filterSucursal !== '0') {
          sortedData = sortedData.filter(order => isOrderMatchingSucursal(order, filterSucursal))
        } else if (isBranchLimited) {
          sortedData = sortedData.filter(order => isOrderMatchingSucursal(order, String(valor.userSucursal)))
        }

        setData(sortedData)
      })
      .catch(error => {
        console.error('Error fetching orders:', error)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [valor.empresaId, filterDay, filterMonth, filterYear, filterSucursal, showSucursalFilter, isBranchLimited, valor.userSucursal, orderEmpresaIds])

  useEffect(() => {
    if (!showSucursalFilter) {
      if (filterSucursal !== '0') {
        setFilterSucursal('0')
      }

      return
    }

    const rnc = valor?.rnc || valor?.rncReal || valor?.rncEmpresa || valor?.RNC || valor?.rnc_empresa || ''

    GetSucursales({ rnc, status: "ACT" })
      .then(result => {
        const list = Array.isArray(result)
          ? result
          : (Array.isArray(result?.responseMessage)
            ? result.responseMessage
            : (Array.isArray(result?.data) ? result.data : []))

        const formattedSucursales: Array<{ empresaid: number | string; nombre: string }> = list.map((sucursal: any) => ({
          empresaid: sucursal.empresaid ?? sucursal.EmpresaID ?? sucursal.id ?? sucursal.SucursalID,
          nombre: sucursal.nombre || sucursal.Nombre
        }))

        setSucursales(formattedSucursales)
      })
      .catch(error => {
        console.error('Error fetching sucursales:', error)
      })
  }, [showSucursalFilter, filterSucursal, valor?.rnc, valor?.rncReal, valor?.rncEmpresa, valor?.RNC, valor?.rnc_empresa])

  useEffect(() => {
    if (!valor.empresaId) return

    GetInfoKeys(valor.empresaId)
      .then(result => {
        const keys = Array.isArray(result) ? result[0] : result

        setIsAzulActive(keys?.ActivePaymentMethod === 'AZUL')
      })
      .catch(error => {
        console.error('Error fetching info keys:', error)
      })
  }, [valor.empresaId])

  useEffect(() => {
    if (orders.length == 0) {
      setverboton(false)
    }
  }, [orders.length])

  const canAssignDelivery = (isInStoreSales?: number | boolean | string) => Number(isInStoreSales) === 0

  const columns = useMemo<ColumnDef<UsersTypeWithAction, any>[]>(
    () => [
      {
        id: 'select',
        header: ({ }) => (
          <Typography>Select</Typography>
        ),
        cell: ({ row }) => (
          <Checkbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler(),
              onClick: () => handlerClickCheck(
                {
                  ID: row.original.ID,
                  StatusID: row.original.StatusID,
                  ClienteID: row.original.ClienteID,
                  EmpresaID: row.original.EmpresaID,
                  MarketPlaceId: row.original.MarketPlaceId,
                  IsInStoreSales: row.original.IsInStoreSales
                },
                row.getIsSelected()
              )
            }}
          />
        )
      },
      columnHelper.accessor('action', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Accion,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <AccionPermisoWrapper accionId={ACTION_IDS.ACCIONES_ORDENES}>
              <PermisosAcciones
                options={isPalaPizzaCompany ? [
                  {
                    text: 'Detalle de la orden',
                    icon: 'tabler-file-text text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#9E9E9E29', color: '#9E9E9E', marginBottom: '10px' },
                      onClick: () => {
                        window.location.href = getLocalizedUrl(`Shopping/Ordenes/OrdensDetails?ordenId=${row.original.ID}`, locale as Locale);
                      },
                    },
                  },

                  // {
                  //   text: 'Llegó la orden',
                  //   icon: 'tabler-package text-[22px]',
                  //   menuItemProps: {
                  //     className: 'flex items-center gap-5 text-textSecondary',
                  //     style: { backgroundColor: '#9E9E9E29', color: '#9E9E9E', marginBottom: '10px' },
                  //     onClick: () => {
                  //       if (row.original.StatusID == 15 || row.original.StatusID == 17) {
                  //         handlerClickEvent([row.original.ID], 16, 'Llegó la orden', row.original.ClienteID)
                  //       } else {
                  //         sweealert.fire({
                  //           text: 'No puedes saltar estados en tus órdenes',
                  //           icon: 'error',
                  //           preConfirm: () => location.reload()
                  //         });
                  //       }
                  //     }
                  //   }
                  // },
                  {
                    text: 'Preparando',
                    icon: 'tabler-package text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#00BAD129', color: '#00BAD1', marginBottom: '10px' },
                      onClick: () => {
                        if (canMoveToPreparing(row.original.StatusID)) {
                          handlerClickEvent([row.original.ID], 17, 'Preparando', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID)
                        } else {
                          showInvalidStatusAlert()
                        }
                      },
                    },
                  },
                  ...(canAssignDelivery(row.original.IsInStoreSales) ? [
                    {
                      text: 'Asignar delivery',
                      icon: 'tabler-user-check text-[22px]',
                      menuItemProps: {
                        className: 'flex items-center gap-5 text-textSecondary',
                        style: { backgroundColor: '#CBCED2', marginBottom: '10px' },
                        onClick: () => {
                          if (canOpenDeliveryAssignment(row.original)) {
                            OpenDelivey([row.original.ID])
                          } else {
                            showInvalidStatusAlert('La orden debe estar lista para asignar delivery')
                          }
                        }
                      }
                    }
                  ] : []),
                  {
                    text: 'Despachado',
                    icon: 'tabler-check text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#FF9F4329', color: '#FF9F43', marginBottom: '10px' },
                      onClick: () => {
                        if (canMoveToDispatched(row.original)) {
                          handlerClickEvent([row.original.ID], 19, 'Despachado', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID);
                        } else {
                          showInvalidStatusAlert()
                        }
                      }
                    }
                  },
                  {
                    text: 'Entregado',
                    icon: 'tabler-home-check text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#28C76F29', color: '#28C76F', marginBottom: '10px' },
                      onClick: () => {
                        if (canMoveToDelivered(row.original)) {
                          handlerClickEvent([row.original.ID], 21, 'Entregado', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID)
                        } else {
                          showInvalidStatusAlert()
                        }
                      }
                    }
                  },
                  {
                    text: 'Notificar retraso',
                    icon: 'tabler-clock-exclamation text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#7367F029', color: '#7367F0', marginBottom: '10px' },
                      onClick: () => {
                        setSelectedOrderRetraso(row.original)
                        setOpenRetraso(true)
                      }
                    }
                  },
                  ...getPlatformOptions(row.original)
                ] : [
                  {
                    text: 'Detalle del cliente',
                    icon: 'tabler-file-text text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#9E9E9E29', color: '#9E9E9E', marginBottom: '10px' },
                      onClick: () => {
                        window.location.href = getLocalizedUrl(`Shopping/Ordenes/OrdensDetails?ordenId=${row.original.ID}`, locale as Locale);
                      },
                    },
                  },
                  ...((valor.empresaId === 1267 && optionsCaribbean.has('Confirmar Orden')) || valor.empresaId !== 1267 && !IsPalaPizza(valor.empresaId) ? [{
                    text: 'Confirmar Orden',
                    icon: 'tabler-lock text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#28C76F29', color: '#28C76F', marginBottom: '10px' },
                      disabled: row.original.PaymentID !== 2 || !isAzulActive,
                      onClick: () => {
                        sweealert.fire({
                          title: 'Confirmar Orden',
                          text: `¿Estás seguro de confirmar la orden #${row.original.ID}?`,
                          icon: 'warning',
                          showCancelButton: true,
                          cancelButtonText: 'Cancelar',
                          confirmButtonText: 'Sí, confirmar',
                          preConfirm: () => {
                            return CaptureHoldAZulPayment({
                              customOrderId: row.original.ID.toString(),
                              amount: row.original.Total,
                              itbis: Number((row.original.Total - row.original.Subtotal).toFixed(2)),
                              userId: row.original.ClienteID
                            }).then((result) => {
                              if (result.success) {
                                sweealert.fire({
                                  text: 'La orden fue confirmada',
                                  icon: 'success',
                                  preConfirm: () => location.reload()
                                });
                              } else if (result.message && result.message.includes('Captured')) {
                                sweealert.fire({
                                  text: 'La orden ya fue confirmada',
                                  icon: 'info'
                                });
                              } else if (result.message && result.message.includes('Void')) {
                                sweealert.fire({
                                  text: 'La orden ya fue cancelada',
                                  icon: 'info'
                                });
                              } else {
                                sweealert.fire({
                                  text: result.message || 'Ha ocurrido un error confirmando la orden',
                                  icon: 'error'
                                });
                              }
                            });
                          }
                        });
                      }
                    }
                  }] : []),
                  ...(valor.empresaId !== 1267 ? [{
                    text: 'Preparando',
                    icon: 'tabler-package text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#00BAD129', color: '#00BAD1', marginBottom: '10px' },
                      onClick: () => {
                        if (canMoveToPreparing(row.original.StatusID)) {

                          handlerClickEvent([row.original.ID], 16, 'Preparando', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID)
                        } else {
                          showInvalidStatusAlert()
                        }
                      },
                    },
                  }] : []),
                  ...((valor.empresaId === 1267 && optionsCaribbean.has('Listo para Entregar')) || valor.empresaId !== 1267 ? [{
                    text: 'Listo para Entregar',
                    icon: 'tabler-truck-loading text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#436CFF3D', color: '#436CFF', marginBottom: '10px' },
                      onClick: () => {

                        // VALIDACIONES PARA CARIBBEAN
                        // if (valor.empresaId === 1267 && row.original.StatusID == 16) {
                        //   handlerClickEvent([row.original.ID], 17, 'Listo para Entregar')
                        // } else {
                        //   sweealert.fire({
                        //     text: 'No puedes saltar estados en tus órdenes',
                        //     icon: 'error',
                        //     preConfirm: () => location.reload()
                        //   })
                        // }

                        if (canMoveToReady(row.original.StatusID)) {

                          handlerClickEvent([row.original.ID], 17, 'Listo para Entregar', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID)
                        } else {
                          showInvalidStatusAlert()
                        }
                      }
                    }
                  }] : []),
                  ...(valor.empresaId !== 1267 && canAssignDelivery(row.original.IsInStoreSales) ? [{
                    text: 'Asignacion de Delivery',
                    icon: 'tabler-user-check text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#CBCED2', marginBottom: '10px' },
                      onClick: () => {
                        if (canOpenDeliveryAssignment(row.original)) {
                          OpenDelivey([row.original.ID])
                        } else {
                          showInvalidStatusAlert('La orden debe estar lista para asignar delivery')
                        }
                      }
                    }
                  }] : []),
                  ...(valor.empresaId !== 1267 ? [{
                    text: 'Despachado',
                    icon: 'tabler-check text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#FF9F4329', color: '#FF9F43', marginBottom: '10px' },
                      onClick: () => {
                        if (canMoveToDispatched(row.original)) {
                          handlerClickEvent([row.original.ID], 19, 'Despachado', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID);
                        } else {
                          showInvalidStatusAlert()
                        }
                      }
                    }
                  }] : []),
                  ...(valor.empresaId !== 1267 ? [{
                    text: 'En ruta',
                    icon: 'tabler-truck-delivery text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#D2E0FB', color: '#A6C2F0', marginBottom: '10px' },
                      onClick: () => {
                        if (canMoveToOnRoute(row.original.StatusID)) {

                          handlerClickEvent([row.original.ID], 20, 'En ruta', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID)
                        } else {
                          showInvalidStatusAlert()
                        }
                      }
                    }
                  }] : []),
                  ...((valor.empresaId === 1267 && optionsCaribbean.has('Entregado')) || valor.empresaId !== 1267 ? [{
                    text: 'Entregado',
                    icon: 'tabler-home-check text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#28C76F29', color: '#28C76F', marginBottom: '10px' },
                      onClick: () => {
                        if (canMoveToDelivered(row.original)) {

                          handlerClickEvent([row.original.ID], 21, 'Entregado', row.original.ClienteID, row.original.MarketPlaceId, row.original.EmpresaID)
                        } else {
                          showInvalidStatusAlert()
                        }
                      }
                    }
                  }] : []),
                  ...((valor.empresaId === 1267 && optionsCaribbean.has('Cancelar Orden')) || valor.empresaId !== 1267 && !IsPalaPizza(valor.empresaId) ? [{
                    text: 'Cancelar Orden',
                    icon: 'tabler-circle-x text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#FF4C5129', color: '#FF4C51', marginBottom: '10px' },
                      disabled: row.original.PaymentID !== 2 || !isAzulActive,
                      onClick: () => {
                        sweealert.fire({
                          title: 'Cancelar Orden',
                          text: `¿Estás seguro de cancelar la orden #${row.original.ID}?`,
                          icon: 'warning',
                          showCancelButton: true,
                          cancelButtonText: 'No',
                          confirmButtonText: 'Sí, cancelar',
                          preConfirm: () => {
                            return CancelHoldAZulPayment({
                              customOrderId: row.original.ID.toString(),
                              amount: row.original.Total,
                              itbis: 0.18,
                              userId: row.original.ClienteID
                            }).then((result) => {
                              if (result.success) {
                                sweealert.fire({
                                  text: 'La orden fue cancelada',
                                  icon: 'success',
                                  preConfirm: () => location.reload()
                                });
                              } else if (result.message && result.message.includes('Void')) {
                                sweealert.fire({
                                  text: 'La orden ya fue cancelada',
                                  icon: 'info'
                                });
                              } else if (result.message && result.message.includes('Captured')) {
                                sweealert.fire({
                                  text: 'La orden ya fue confirmada',
                                  icon: 'info'
                                });
                              } else {
                                sweealert.fire({
                                  text: result.message || 'Ha ocurrido un error cancelando la orden',
                                  icon: 'error'
                                });
                              }
                            });
                          }
                        });
                      }
                    }
                  }] : []),
                  {
                    text: 'Notificar retraso',
                    icon: 'tabler-clock-exclamation text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-5 text-textSecondary',
                      style: { backgroundColor: '#7367F029', color: '#7367F0', marginBottom: '10px' },
                      onClick: () => {
                        setSelectedOrderRetraso(row.original)
                        setOpenRetraso(true)
                      }
                    }
                  },
                  ...(valor.empresaId !== 1267 ? getPlatformOptions(row.original) : [])
                ]}
              >
                {(filteredOptions) => (
                  <OptionMenu
                    iconClassName='text-[22px] text-textSecondary step-5'
                    tourProps={5}
                    tourClass='step-6'
                    options={filteredOptions}
                  />
                )}
              </PermisosAcciones>
            </AccionPermisoWrapper>
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('ID', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Orden,
        cell: ({ row }) => (
          <Typography>#{row.original.ID}</Typography>
        ),

        filterFn: (row, columnId, filterValue) => {
          const id = row.getValue(columnId) as number;

          return id.toString().includes(filterValue);
        },
        enableSorting: true
      }),
      columnHelper.accessor(row => row.purchaseid ?? row.purchaseId ?? row.PurchaseId ?? row.CompraID ?? row.CompraId ?? row.compraId, {
        id: 'CompraID',
        header: 'Compra ID',
        cell: ({ row }) => {
          // Viene del backend desde CardnetTokenizacionTransaccion.purchaseid.
          // Se mantienen variantes por compatibilidad con distintos nombres serializados.
          const compraId =
            row.original.purchaseid ??
            row.original.purchaseId ??
            row.original.PurchaseId ??
            row.original.CompraID ??
            row.original.CompraId ??
            row.original.compraId

          return (
            <Typography color='text.primary' className='font-medium'>
              {compraId != null ? String(compraId) : 'N/A'}
            </Typography>
          )
        },
        enableSorting: true
      }),
      columnHelper.accessor(row => row.transactionId ?? row.TransactionId, {
        id: 'transactionId',
        header: 'Transaction ID',
        cell: ({ row }) => {
          // Viene del backend desde CardnetTokenizacionTransaccion.transactionId.
          // Se acepta TransactionId por si el serializador cambia la capitalizacion.
          const transactionId = row.original.transactionId ?? row.original.TransactionId

          return (
            <Typography color='text.primary' className='font-medium'>
              {transactionId != null ? String(transactionId) : 'N/A'}
            </Typography>
          )
        },
        enableSorting: true
      }),
      columnHelper.accessor('Fecha', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Fecha,
        cell: ({ row }) => (
          <Typography>
            {row.original.Fecha ? format(new Date(row.original.Fecha), 'MMM d, yyyy, h:mm a') : 'No disponible'}
          </Typography>
        ),

        sortingFn: (rowA, rowB) => {

          if (!rowA.original.Fecha) return 1;
          if (!rowB.original.Fecha) return -1;

          const dateA = new Date(rowA.original.Fecha).getTime();
          const dateB = new Date(rowB.original.Fecha).getTime();

          return dateA > dateB ? 1 : dateA < dateB ? -1 : 0;
        },
        enableSorting: true
      }),
      columnHelper.accessor('Cliente', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {getAvatar({ imagenCliente: row.original.imagenCliente, Cliente: row.original.Cliente })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.Cliente}
              </Typography>
            </div>
          </div>
        ),
        enableSorting: true
      }),
      columnHelper.accessor('StatusID', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Estado,
        cell: ({ row }) => {
          const statusInfo = statusMap[row.original.StatusID] || { label: 'Unknown', color: 'default' }

          const statusLabel = isPalaPizzaCompany
            ? palaPizzaStatusLabels[row.original.StatusID] || row.original.NombreEstado || statusInfo.label
            : row.original.NombreEstado || statusInfo.label

          return (
            <div className='flex items-center gap-4'>
              <Typography color='text.primary' className='font-medium'>
                <Chip
                  label={statusLabel}
                  style={{ backgroundColor: statusInfo.color, color: statusInfo.label }}
                  size='small'
                  variant='tonal'
                />
              </Typography>
            </div>
          )
        },
        enableSorting: true
      }),
      columnHelper.accessor('NombreDelivery', {
        header: 'Delivery',
        cell: ({ row }) => {
          const platform = Number(row.original.IsInStoreSales) === 1 ? null : getOrderDeliveryPlatform(row.original)

          // Delivery de plataforma externa: se muestra el logo de la plataforma y se abre su detalle al hacer clic.
          if (platform) {
            return (
              <div
                className='flex items-center gap-3 cursor-pointer'
                role='button'
                tabIndex={0}
                onClick={event => {
                  event.stopPropagation()
                  setPlataformaDetalle({ order: row.original, platform })
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter') setPlataformaDetalle({ order: row.original, platform })
                }}
              >
                <CustomAvatar src={platform.logo} alt={platform.name} skin='light' size={34} />
                <div className='flex flex-col'>
                  <Typography className='font-medium' color='text.primary'>
                    {row.original.NombreDelivery?.trim() || platform.name}
                  </Typography>
                  <Typography variant='body2' color='primary.main'>
                    {platform.name}
                  </Typography>
                </div>
              </div>
            )
          }

          return (
            <div className='flex items-center gap-3'>
              {row.original.FotoDelivery
                ? <CustomAvatar src={row.original.FotoDelivery} skin='light' size={34} />
                : <CustomAvatar skin='light' size={34} />}
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {row.original.NombreDelivery}
                </Typography>
              </div>
            </div>
          )
        },
        enableSorting: true
      }),
      columnHelper.accessor('Tipo de pago', {
        header: 'Tipo de pago',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              {(() => {
                const paymentLabel = row.original.PaymentID === 1 ? 'Efectivo' : row.original.PaymentID === 2 ? 'Tarjeta' : row.original.PaymentID === 3 ? 'Paypal' : 'Otro'
                const paymentStyle = paymentTypeStyles[row.original.PaymentID] || { textColor: '#6B7280', backgroundColor: '#F3F4F6' }

                return (
                  <Chip
                    label={paymentLabel}
                    size='small'
                    variant='filled'
                    sx={{
                      backgroundColor: paymentStyle.backgroundColor,
                      color: paymentStyle.textColor,
                      fontWeight: 600
                    }}
                  />
                )
              })()}
            </div>
          </div>
        ),
        enableSorting: true
      }),
      columnHelper.accessor('Tipo de compra', {
        header: 'Tipo de compra',
        cell: ({ row }) => (
          <div className='flex flex-col'>
            {(() => {
              const purchaseLabel = row.original.IsInStoreSales ? 'En tienda' : 'Delivery'
              const purchaseStyle = purchaseTypeStyles[purchaseLabel] || { textColor: '#6B7280', backgroundColor: '#F3F4F6' }

              return (
                <Chip
                  label={purchaseLabel}
                  size='small'
                  variant='filled'
                  sx={{
                    backgroundColor: purchaseStyle.backgroundColor,
                    color: purchaseStyle.textColor,
                    fontWeight: 600
                  }}
                />
              )
            })()}
          </div>
        ),
        enableSorting: true
      }),
      columnHelper.accessor(row => getOrderAppName(row), {
        id: 'appName',
        header: 'App',
        cell: ({ row }) => {
          const appName = getOrderAppName(row.original)

          return (
            <Chip
              label={appName}
              size='small'
              variant='filled'
              sx={{
                backgroundColor: '#F3F4F6',
                color: '#374151',
                fontWeight: 600
              }}
            />
          )
        },
        enableSorting: true
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isAzulActive]
  )

  const table = useReactTable({
    data: data as OrdenType[],
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      },

      sorting: [
        {
          id: 'Fecha',
          desc: true
        }
      ]
    },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  const getSelectedOrderIds = () => table.getSelectedRowModel().rows.map(row => row.original.ID)

  const exportData = useMemo(() => {
    const rows = table.getFilteredRowModel().rows

    return rows.map(row => {
      const order = row.original as any
      const fechaFormatted = order.Fecha
        ? new Date(order.Fecha).toLocaleString('es-DO', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        })
        : ''

      return {
        'No. Orden': order.ID,
        'Cliente': order.Cliente || 'N/A',
        'Teléfono': order.Telefono || order.Contacto || order.TelefonoCliente || '',
        'Fecha': fechaFormatted,
        'Estado': order.NombreEstado || palaPizzaStatusLabels[Number(order.StatusID)] || order.StatusID || '',
        'Método de Pago': order.Pago || 'N/A',
        'Tipo de Entrega': Number(order.IsInStoreSales) === 1 ? 'En tienda' : 'Delivery',
        'Delivery': order.NombreDelivery || order.DeliveryName || 'N/A',
        'Plataforma Delivery': getOrderDeliveryPlatform(order)?.name || '',
        'Sucursal / App': order.appName || '',
        'Subtotal': Number(order.Subtotal || 0).toFixed(2),
        'Tarifa Envío': Number(order.TarifaEnvio || 0).toFixed(2),
        'Total': Number(order.Total || 0).toFixed(2)
      }
    })
  }, [table.getFilteredRowModel().rows, palaPizzaStatusLabels])

  const getAvatar = (params: Pick<OrdenType, 'imagenCliente' | 'Cliente'>) => {
    const { imagenCliente } = params

    if (imagenCliente) {
      // Las fotos de Google (lh3.googleusercontent.com) se niegan con 403 si llevan Referer, y "=s1337"
      // pide la imagen a 1337px: se piden sin Referer y a 96px.
      const src = imagenCliente.includes('googleusercontent.com')
        ? imagenCliente.replace(/=s\d+(-c)?$/, '=s96-c')
        : imagenCliente

      return <CustomAvatar src={src} skin='light' size={34} imgProps={{ referrerPolicy: 'no-referrer' }} />
    } else {
      return <CustomAvatar skin='light' size={34}></CustomAvatar>
    }
  }

  return (
    <>
      <DialogDeliveryAsing
        open={dialogOpen}
        setOpen={setDialogOpen}
        title='Deliverys'
        description='Debe de sele'
        datosparams={datosparams}
      />
      <DialogNotificarRetraso
        open={openRetraso}
        onClose={() => {
          setOpenRetraso(false)
          setSelectedOrderRetraso(null)
        }}
        order={selectedOrderRetraso}
        empresaIdFallback={valor?.empresaId}
      />
      <DialogDetallePlataformaDelivery
        open={Boolean(plataformaDetalle)}
        onClose={() => setPlataformaDetalle(null)}
        order={plataformaDetalle?.order ?? null}
        platform={plataformaDetalle?.platform ?? null}
      />
      <Card>
        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          <div className='flex justify-between items-start md:items-center p-6 border-bs gap-4 w-full'>
            <div className='flex gap-4 items-center'>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[70px]'
              >

                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>

              </CustomTextField>

              {/* Filtro para obtener el anio */}
              <CustomTextField
                select
                value={filterYear}
                onChange={e => {
                  const newYear = parseInt(e.target.value)

                  setFilterYear(e.target.value)

                  if (e.target.value !== '0' && filterMonth && filterMonth !== '0') {
                    const newDay = getValidDay(parseInt(filterMonth), newYear, parseInt(filterDay))

                    setFilterDay(String(newDay))
                  }
                }}
                className='is-[100px]'
              >
                <MenuItem value='0'>Todos los años</MenuItem>
                {Array.from({ length: 10 }, (_, i) => {
                  const year = new Date().getFullYear() - i

                  return (
                    <MenuItem key={year} value={String(year)}>
                      {year}
                    </MenuItem>

                  )
                })}

              </CustomTextField>

              {/* Filtro para obtener el mes */}
              <CustomTextField
                select
                value={filterMonth}
                onChange={e => {
                  const newMonth = parseInt(e.target.value)

                  setFilterMonth(e.target.value)

                  if (e.target.value !== '0' && filterYear && filterYear !== '0') {

                    const newDay = getValidDay(newMonth, parseInt(filterYear), parseInt(filterDay))

                    setFilterDay(String(newDay))
                  }
                }}
                className='is-[100px]'
              >
                <MenuItem value='0'>Todos los meses</MenuItem>
                <MenuItem value='1'>Enero</MenuItem>
                <MenuItem value='2'>Febrero</MenuItem>
                <MenuItem value='3'>Marzo</MenuItem>
                <MenuItem value='4'>Abril</MenuItem>
                <MenuItem value='5'>Mayo</MenuItem>
                <MenuItem value='6'>Junio</MenuItem>
                <MenuItem value='7'>Julio</MenuItem>
                <MenuItem value='8'>Agosto</MenuItem>
                <MenuItem value='9'>Septiembre</MenuItem>
                <MenuItem value='10'>Octubre</MenuItem>
                <MenuItem value='11'>Noviembre</MenuItem>
                <MenuItem value='12'>Diciembre</MenuItem>
              </CustomTextField>

              {/* Filtro para obtener los dias del mes */}
              <CustomTextField
                select
                value={filterDay}
                onChange={e => setFilterDay(e.target.value)}
                className='is-[100px]'
                disabled={!filterMonth || !filterYear}
              >
                <MenuItem value='0'>Todos los días</MenuItem>
                {getValidDays().map(day => (
                  <MenuItem key={day} value={day}>
                    {day}
                  </MenuItem>
                ))}
              </CustomTextField>

              {showSucursalFilter && (
                <>
                  {/* Filtro para obtener las sucursales */}
                  <CustomTextField
                    select
                    value={filterSucursal}
                    onChange={e => handleSucursalChange(e.target.value)}
                    className='is-[150px]'
                  >
                    <MenuItem value='0'>Todas las sucursales</MenuItem>
                    {sucursales && sucursales.length > 0 ? (
                      sucursales.map((sucursal: { empresaid: number | string; nombre: string }) => (
                        <MenuItem key={sucursal.empresaid} value={String(sucursal.empresaid)}>
                          {sucursal.nombre}
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled>Sin sucursales</MenuItem>
                    )}
                  </CustomTextField>
                </>
              )}

              <div className='step-4'>
                <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ORDENES}>
                  <Buttonexport data={exportData} />
                </AccionPermisoWrapper>
              </div>

              {verboton ? (
                <AccionPermisoWrapper accionId={ACTION_IDS.ACCIONES_ORDENES}>
                  <>
                    <Button
                      id="basic-button"
                      aria-controls={open ? 'basic-menu' : undefined}
                      aria-haspopup="true"
                      aria-expanded={open ? 'true' : undefined}
                      variant={'contained'}
                      endIcon={<KeyboardArrowDownIcon />}
                      onClick={handleClickEvent}
                    >
                      Acciones
                    </Button>

                    <Menu
                      id="basic-menu"
                      anchorEl={anchorEl}
                      open={open}
                      onClose={handleClose}
                      MenuListProps={{
                        'aria-labelledby': 'basic-button',
                      }}
                    >
                      {isPalaPizzaCompany ? (
                        <>
                          <MenuItem
                            onClick={() => {
                              if (Number(orders[0].StatusID) === 16) {
                                handlerClickEvent(getSelectedOrderIds(), 17, 'Preparando', orders[0].ClienteID, orders[0].MarketPlaceId, orders[0].EmpresaID)
                              } else {
                                sweealert.fire({
                                  text: 'No puedes saltar estados en tus órdenes',
                                  icon: 'error'
                                })
                              }
                            }}
                            style={{ backgroundColor: '#00BAD129', color: '#00BAD1', marginBottom: '10px' }}
                          >
                            <i className='tabler-package'></i> Preparando
                          </MenuItem>
                          {canAssignDelivery(orders[0]?.IsInStoreSales) && (
                            <MenuItem
                              onClick={() => {
                                if ([17, 18].includes(Number(orders[0].StatusID))) {
                                  OpenDeliveys(getSelectedOrderIds())
                                } else {
                                  sweealert.fire({
                                    text: 'No puedes saltar o regresar el estatus de una orden',
                                    icon: 'error'
                                  })
                                }
                              }}
                              style={{ marginBottom: '10px', background: '#CBCED2' }}
                            >
                              <i className='tabler-user-check'></i>{' '}
                              {orders[0]?.NombreDelivery ? 'Cambiar Delivery' : 'Asignar Delivery'}
                            </MenuItem>
                          )}
                          <MenuItem
                            onClick={() => {
                              const isStorePurchase = !canAssignDelivery(orders[0]?.IsInStoreSales)
                              const isValidStatus = Number(orders[0].StatusID) === 18 || (isStorePurchase && Number(orders[0].StatusID) === 17)

                              if (isValidStatus) {
                                handlerClickEvent(getSelectedOrderIds(), 19, 'Despachado', orders[0].ClienteID, orders[0].MarketPlaceId, orders[0].EmpresaID)
                              } else {
                                sweealert.fire({
                                  text: isStorePurchase ? 'No puedes saltar estados en tus órdenes' : 'La orden debe tener un delivery asignado',
                                  icon: 'error'
                                })
                              }
                            }}
                            style={{ backgroundColor: '#FF9F4329', color: '#FF9F43', marginBottom: '10px' }}
                          >
                            <i className='tabler-check'></i> Despachado
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              if (Number(orders[0].StatusID) === 19) {
                                handlerClickEvent(getSelectedOrderIds(), 21, 'Entregado', orders[0].ClienteID, orders[0].MarketPlaceId, orders[0].EmpresaID)
                              } else {
                                sweealert.fire({
                                  text: 'No puedes saltar estados en tus órdenes',
                                  icon: 'error'
                                })
                              }
                            }}
                            style={{ backgroundColor: '#28C76F29', color: '#28C76F', marginBottom: '10px' }}
                          >
                            <i className='tabler-home-check'></i> Entregado
                          </MenuItem>
                        </>
                      ) : (
                        <>
                          <MenuItem
                            onClick={async () => {
                              if (orders[0].StatusID === 17 || orders[0].StatusID === 15) {
                                const result = await UpdateStatusOrden({
                                  Empresaid: getOrderEmpresaId(orders[0].EmpresaID),
                                  StatusId: 16,
                                  usuarioID: valor.usuarioid,
                                  Descripcion: 'Listo para Recoger',
                                  orders: orders.map(x => x.ID)
                                });

                                if (result) {
                                  // Enviar notificación para cada orden
                                  try {
                                    for (const order of orders) {

                                      const notificationData = {
                                        empresaId: getNotificationEmpresaId(order.MarketPlaceId, order.EmpresaID),
                                        usuarioId: order.ClienteID,
                                        title: `Orden #${order.ID} - Listo para Recoger`,
                                        body: `El estado de la orden #${order.ID} ha cambiado a: Listo para Recoger`,
                                        imageUrl: '',
                                        actionType: 'OrderStatus',
                                        orderId: order.ID
                                      };

                                      await NotificationSendUser(notificationData);
                                    }
                                  } catch (notificationError) {
                                    console.error('Error al enviar notificaciones:', notificationError);
                                  }

                                  location.reload();
                                }
                              } else {
                                sweealert.fire({
                                  text: 'No puedes saltar estados en tus órdenes',
                                  icon: 'error',
                                  preConfirm: () => location.reload(),
                                });
                              }
                            }}
                            style={{ backgroundColor: '#00BAD129', color: '#00BAD1', marginBottom: '10px' }}
                          >
                            <i className='tabler-package'></i> Listo para Recoger
                          </MenuItem>
                          <MenuItem
                            onClick={async () => {
                              if (orders[0].StatusID === 16) {
                                const result = await UpdateStatusOrden({
                                  Empresaid: getOrderEmpresaId(orders[0].EmpresaID),
                                  StatusId: 17,
                                  usuarioID: valor.usuarioid,
                                  Descripcion: 'En salida para Entrega',
                                  orders: orders.map(x => x.ID)
                                });

                                if (result) {
                                  // Enviar notificación para cada orden
                                  try {
                                    for (const order of orders) {

                                      const notificationData = {
                                        empresaId: getNotificationEmpresaId(order.MarketPlaceId, order.EmpresaID),
                                        usuarioId: order.ClienteID,
                                        title: `Orden #${order.ID} - En salida para Entrega`,
                                        body: `El estado de la orden #${order.ID} ha cambiado a: En salida para Entrega`,
                                        imageUrl: '',
                                        actionType: 'OrderStatus',
                                        orderId: order.ID
                                      };

                                      await NotificationSendUser(notificationData);
                                    }
                                  } catch (notificationError) {
                                    console.error('Error al enviar notificaciones:', notificationError);
                                  }

                                  location.reload();
                                }
                              } else {
                                sweealert.fire({
                                  text: 'No puedes saltar estados en tus órdenes',
                                  icon: 'error',
                                  preConfirm: () => location.reload(),
                                });
                              }
                            }}
                            style={{ backgroundColor: '#436CFF3D', color: '#436CFF', marginBottom: '10px' }}
                          >
                            <i className='tabler-truck-delivery'></i> En salida para Entrega
                          </MenuItem>
                          <MenuItem
                            onClick={async () => {
                              const isStorePurchase = !canAssignDelivery(orders[0]?.IsInStoreSales);

                              if (orders[0].StatusID === 17) {
                                const result = await UpdateStatusOrden({
                                  Empresaid: getOrderEmpresaId(orders[0].EmpresaID),
                                  StatusId: isStorePurchase ? 19 : 18,
                                  usuarioID: valor.usuarioid,
                                  Descripcion: 'Despachado',
                                  orders: orders.map(x => x.ID)
                                });

                                if (result) {
                                  // Enviar notificación para cada orden
                                  try {
                                    for (const order of orders) {

                                      const notificationData = {
                                        empresaId: getNotificationEmpresaId(order.MarketPlaceId, order.EmpresaID),
                                        usuarioId: order.ClienteID,
                                        title: `Orden #${order.ID} - Despachado`,
                                        body: `El estado de la orden #${order.ID} ha cambiado a: Despachado`,
                                        imageUrl: '',
                                        actionType: 'OrderStatus',
                                        orderId: order.ID
                                      };

                                      await NotificationSendUser(notificationData);
                                    }
                                  } catch (notificationError) {
                                    console.error('Error al enviar notificaciones:', notificationError);
                                  }

                                  location.reload();
                                }
                              } else {
                                sweealert.fire({
                                  text: 'No puedes saltar estados en tus órdenes',
                                  icon: 'error',
                                  preConfirm: () => location.reload(),
                                });
                              }
                            }}
                            style={{ backgroundColor: '#FF9F4329', color: '#FF9F43', marginBottom: '10px' }}
                          >
                            <i className='tabler-check'></i> Despachado
                          </MenuItem>
                          {canAssignDelivery(orders[0]?.IsInStoreSales) && (
                            <MenuItem
                              onClick={() => {
                                if (orders[0].StatusID === 18) {
                                  OpenDeliveys();
                                } else {
                                  sweealert.fire({
                                    text: 'No puedes saltar estados en tus órdenes',
                                    icon: 'error',
                                    preConfirm: () => location.reload(),
                                  });
                                }
                              }}
                              style={{ marginBottom: '10px', background: '#CBCED2' }}
                            >
                              <i className='tabler-user-check'></i> Asignacion de Delivery
                            </MenuItem>
                          )}
                          <MenuItem
                            onClick={async () => {
                              if (orders[0].StatusID === 19) {
                                const result = await UpdateStatusOrden({
                                  Empresaid: getOrderEmpresaId(orders[0].EmpresaID),
                                  StatusId: 20,
                                  usuarioID: valor.usuarioid,
                                  Descripcion: 'En ruta',
                                  orders: orders.map(x => x.ID)
                                });

                                if (result) {
                                  // Enviar notificación para cada orden
                                  try {
                                    for (const order of orders) {

                                      const notificationData = {
                                        empresaId: getNotificationEmpresaId(order.MarketPlaceId, order.EmpresaID),
                                        usuarioId: order.ClienteID,
                                        title: `Orden #${order.ID} - En ruta`,
                                        body: `El estado de la orden #${order.ID} ha cambiado a: En ruta`,
                                        imageUrl: '',
                                        actionType: 'OrderStatus',
                                        orderId: order.ID
                                      };

                                      await NotificationSendUser(notificationData);
                                    }
                                  } catch (notificationError) {
                                    console.error('Error al enviar notificaciones:', notificationError);
                                  }

                                  location.reload();
                                }
                              } else {
                                sweealert.fire({
                                  text: 'No puedes saltar estados en tus órdenes',
                                  icon: 'error',
                                  preConfirm: () => location.reload(),
                                });
                              }
                            }}
                            style={{ backgroundColor: '#D2E0FB', color: '#A6C2F0', marginBottom: '10px' }}
                          >
                            <i className='tabler-home-check'></i> En ruta
                          </MenuItem>
                          <MenuItem
                            onClick={async () => {
                              if (orders[0].StatusID === 20) {
                                const result = await UpdateStatusOrden({
                                  Empresaid: getOrderEmpresaId(orders[0].EmpresaID),
                                  StatusId: 21,
                                  usuarioID: valor.usuarioid,
                                  Descripcion: 'Entregado',
                                  orders: orders.map(x => x.ID)
                                });

                                if (result) {
                                  // Enviar notificación para cada orden
                                  try {
                                    for (const order of orders) {

                                      const notificationData = {
                                        empresaId: getNotificationEmpresaId(order.MarketPlaceId, order.EmpresaID),
                                        usuarioId: order.ClienteID,
                                        title: `Orden #${order.ID} - Entregado`,
                                        body: `El estado de la orden #${order.ID} ha cambiado a: Entregado`,
                                        imageUrl: '',
                                        actionType: 'OrderStatus',
                                        orderId: order.ID
                                      };

                                      await NotificationSendUser(notificationData);
                                    }
                                  } catch (notificationError) {
                                    console.error('Error al enviar notificaciones:', notificationError);
                                  }

                                  location.reload();
                                }
                              } else {
                                sweealert.fire({
                                  text: 'No puedes saltar estados en tus órdenes',
                                  icon: 'error',
                                  preConfirm: () => location.reload(),
                                });
                              }
                            }}
                            style={{ backgroundColor: '#28C76F29', color: '#28C76F', marginBottom: '10px' }}
                          >
                            <i className='tabler-home-check'></i> Entregado
                          </MenuItem>
                        </>
                      )}
                    </Menu>
                  </>
                </AccionPermisoWrapper>
              ) : (
                <></>
              )}
            </div>

            {/* Search input with improved placeholder */}
            <div className='ml-auto step-3'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder={`${TraduccionPages(params).Compras.ComprasSubMenu.Funciones.Buscar} (ID con o sin #, Cliente...)`}
                className='is-full sm:is-auto'
              />
            </div>
          </div>
        </div>
        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <>
                          <div
                            className={classnames({
                              'flex items-center': header.column.getIsSorted(),
                              'cursor-pointer select-none': header.column.getCanSort()
                            })}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {{
                              asc: <i className='tabler-chevron-up text-xl' />,
                              desc: <i className='tabler-chevron-down text-xl' />
                            }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                          </div>
                        </>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            {isLoading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    <div className='flex items-center justify-center gap-1 py-4'>
                      <CircularProgress size={40} />
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    No se encontró ningún registro
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table
                  .getRowModel()
                  .rows.slice(0, table.getState().pagination.pageSize)
                  .map(row => {
                    return (
                      <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                        ))}
                      </tr>
                    )
                  })}
              </tbody>
            )}
          </table>
        </div>
        <TablePagination
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
        />
      </Card>
    </>
  )
}

export default TableOrdenes
