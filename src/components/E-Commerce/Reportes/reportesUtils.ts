import { paymentIntegrations } from '@/data/integrationsData'
import { usDollarFormatter } from '@/utils/Formatter'

export type ChartSeries = Array<{ data: number[] }>

export type TransactionRow = {
  monto: number
  status: string
  fecha: string
  cliente: string
  rncCliente: string
  ordenId: string
  metodoPago: string
  comprobante: string
  sucursalId: number
  sucursalNombre: string
}

export type ReportFilters = {
  desde: string
  hasta: string
  comprobante: string
  metodoPago: string
}

export type SucursalOption = {
  empresaid: number
  nombre: string
}

export type BranchReportRow = {
  id: number
  name: string
  value: number
}

export type TopProductRow = {
  productId: number
  product: string
  category: string
  imageUrl: string
  quantity: number
  sales: number
  branchId: number
  branch: string
}

export type FinancialSummary = {
  ventasBrutas: number
  descuentos: number
  itbis: number
  ventasNetas: number
  beneficio: number
  ticketPromedio: number
  totalOrdenes: number
  totalTransacciones: number
}

export type PaymentMethodOption = {
  key: string
  label: string
  icon: string
  color: string
}

export type PaymentReportRow = PaymentMethodOption & {
  value: number
}

export type ProfitReportRow = {
  date: string
  value: number
}

export const emptyYearSeries = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

export const emptyFinancialSummary: FinancialSummary = {
  ventasBrutas: 0,
  descuentos: 0,
  itbis: 0,
  ventasNetas: 0,
  beneficio: 0,
  ticketPromedio: 0,
  totalOrdenes: 0,
  totalTransacciones: 0
}

export const paymentMethodsCatalog: PaymentMethodOption[] = [
  { key: 'tarjeta', label: 'Tarjeta credito/debito', icon: 'tabler-credit-card', color: '#3F6DFF' },
  { key: 'efectivo', label: 'Efectivo', icon: 'tabler-cash', color: '#28C76F' },
  { key: 'transferencia', label: 'Transferencia', icon: 'tabler-circle-x', color: '#FF9F43' },
  { key: 'giftcard', label: 'Giftcard', icon: 'tabler-gift', color: '#8E5CFF' },
  { key: 'magypago', label: 'Magypago', icon: 'tabler-wallet', color: '#9B62FF' }
]

export const currency = (value: number) => usDollarFormatter.format(Number.isFinite(value) ? value : 0)

export const normalizeDateInput = (date: Date) => date.toISOString().split('T')[0]

export const expandSeriesToThirtyDays = (series: number[]) => {
  const cleanSeries = series.length ? series : emptyYearSeries[0].data

  return Array.from({ length: 30 }, (_, index) => {
    const sourceIndex = Math.round((index / 29) * (cleanSeries.length - 1))

    return cleanSeries[sourceIndex] ?? 0
  })
}

export const pickSucursalId = (value: any) => {
  return Number(
    value?.sucursalId ??
      value?.SucursalId ??
      value?.sucursalid ??
      value?.SucursalID ??
      value?.empresaId ??
      value?.EmpresaID ??
      0
  )
}

export const getPercent = (value: number, total: number) => {
  if (!total) return 0

  return Math.round((value / total) * 100)
}

export const normalizeText = (value: string) => {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export const normalizeBooleanFlag = (value: any) => {
  return value === true || value === 1 || value === '1' || normalizeText(String(value)) === 'true'
}

export const pickNumber = (...values: any[]) => {
  const value = values.find(item => item !== undefined && item !== null && item !== '')
  const numberValue = Number(value)

  return Number.isFinite(numberValue) ? numberValue : 0
}

export const pickText = (...values: any[]) => {
  const value = values.find(item => item !== undefined && item !== null && item !== '')

  return value == null ? '' : String(value)
}

export const toArray = (value: any) => {
  if (Array.isArray(value)) return value
  if (Array.isArray(value?.$values)) return value.$values

  return []
}

export const parseDateValue = (value: any) => {
  if (!value) return null

  const rawValue = String(value)
  const microsoftJsonDate = rawValue.match(/\/Date\((\d+)\)\//)
  const date = microsoftJsonDate ? new Date(Number(microsoftJsonDate[1])) : new Date(rawValue)

  return Number.isNaN(date.getTime()) ? null : date
}

// Convierte las fechas de ultimas transacciones a YYYY-MM-DD para filtrar por rango sin depender del backend.
export const normalizeTransactionDateInput = (value: string) => {
  if (!value) return ''

  const dateOnlyValue = value.match(/^(\d{4}-\d{2}-\d{2})/)

  if (dateOnlyValue) return dateOnlyValue[1]

  const parsedDate = parseDateValue(value)

  return parsedDate ? normalizeDateInput(parsedDate) : ''
}

// El reporte nuevo usa purchaseDate; los demas nombres mantienen compatibilidad con respuestas anteriores.
export const pickTransactionDate = (transaction: any) => {
  const knownDate = pickText(
    transaction.purchaseDate,
    transaction.PurchaseDate,
    transaction.fecha,
    transaction.Fecha,
    transaction.fechaTransaccion,
    transaction.FechaTransaccion,
    transaction.fechaRegistro,
    transaction.FechaRegistro,
    transaction.fechaPago,
    transaction.FechaPago,
    transaction.fechaOrden,
    transaction.FechaOrden,
    transaction.fechaCreacion,
    transaction.FechaCreacion,
    transaction.orderDate,
    transaction.OrderDate,
    transaction.paymentDate,
    transaction.PaymentDate,
    transaction.createdDate,
    transaction.CreatedDate,
    transaction.createdAt,
    transaction.CreatedAt,
    transaction.date,
    transaction.Date
  )

  if (knownDate) return knownDate

  const dateEntry = Object.entries(transaction).find(([key, value]) => {
    const normalizedKey = normalizeText(key)

    const looksLikeDateKey =
      normalizedKey.includes('fecha') ||
      normalizedKey.includes('date') ||
      normalizedKey.includes('created') ||
      normalizedKey.includes('registro')

    return looksLikeDateKey && Boolean(parseDateValue(value))
  })

  return dateEntry ? String(dateEntry[1]) : ''
}

export const formatTransactionDate = (date: string) => {
  const parsedDate = parseDateValue(date)

  return parsedDate ? parsedDate.toLocaleDateString() : 'N/A'
}

export const getTransactionRncCliente = (transaction: any) => {
  return pickText(
    transaction.rncCliente,
    transaction.RncCliente,
    transaction.RNCCliente,
    transaction.rnc_cliente,
    transaction.Rnc_Cliente,
    transaction.clienteRnc,
    transaction.ClienteRnc,
    transaction.rnc,
    transaction.Rnc
  )
}

export const getTransactionComprobante = (transaction: any) => {
  const rncCliente = getTransactionRncCliente(transaction)

  const comprobanteName = pickText(
    transaction.comprobante,
    transaction.Comprobante,
    transaction.nombre_tipo,
    transaction.NombreTipo,
    transaction.nombreTipo,
    transaction.tipoFactura,
    transaction.TipoFactura
  ).trim()

  if (comprobanteName && !/^\d+$/.test(comprobanteName)) {
    const normalizedName = normalizeText(comprobanteName)

    if (
      normalizedName.includes('credito fiscal') ||
      normalizedName.includes('valor fiscal') ||
      normalizedName.includes('fiscal')
    ) {
      return 'Factura de credito fiscal'
    }

    if (normalizedName.includes('consumo')) return 'Factura de consumo'

    return comprobanteName
  }

  if (rncCliente) return 'Factura de credito fiscal'

  const comprobanteType = pickNumber(
    transaction.tipoComprobante,
    transaction.TipoComprobante,
    transaction.tipo_comprobante,
    transaction.Tipo_Comprobante,
    transaction.comprobante,
    transaction.Comprobante
  )

  if (comprobanteType === 1) return 'Factura de credito fiscal'

  return 'Factura de consumo'
}

const pickProductImage = (product: any) => {
  const productImages = product.ProductImages ?? product.productImages ?? product.ProductoPics ?? product.productoPics
  const firstImage = Array.isArray(productImages) ? productImages[0] : productImages

  return (
    product.ImagenUrl ??
    product.imagenUrl ??
    product.ImageUrl ??
    product.imageUrl ??
    product.UrlImagen ??
    product.urlImagen ??
    firstImage?.ImagenUrl ??
    firstImage?.imagenUrl ??
    firstImage?.ImageUrl ??
    firstImage?.imageUrl ??
    firstImage?.url ??
    ''
  )
}

export const mapTopProducts = (products: any[]): TopProductRow[] => {
  return products.map((product: any) => ({
    productId: pickNumber(product.ProductoId, product.productoId, product.id),
    product: product.Producto ?? product.producto ?? product.nombre ?? 'Producto',
    category: product.Categoria ?? product.categoria ?? 'Sin categoria',
    imageUrl: pickProductImage(product),
    quantity: pickNumber(product.Cantidad, product.cantidad),
    sales: pickNumber(product.Ventas, product.ventas, product.Monto, product.monto),
    branchId: pickNumber(product.SucursalId, product.sucursalId, product.EmpresaId, product.empresaid),
    branch: product.Sucursal ?? product.sucursal ?? product.sucursalNombre ?? 'Sucursal'
  }))
}

export const mapProfitReport = (rows: any[]): ProfitReportRow[] => {
  return rows.map((row: any) => ({
    date: row.Fecha ?? row.fecha ?? row.Date ?? row.date ?? '',
    value: pickNumber(row.Monto, row.monto, row.Total, row.total, row.Valor, row.valor)
  }))
}

export const formatReportDate = (date: string) => {
  if (!date) return 'N/A'

  const safeDate = date.includes('T') ? date : `${date}T00:00:00`

  return new Intl.DateTimeFormat('es-DO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(safeDate))
}

export const formatReportAxisDate = (date: string, showMonth = false) => {
  if (!date) return ''

  const safeDate = date.includes('T') ? date : `${date}T00:00:00`
  const parsedDate = new Date(safeDate)

  if (showMonth) {
    return new Intl.DateTimeFormat('es-DO', {
      day: '2-digit',
      month: '2-digit'
    }).format(parsedDate)
  }

  return new Intl.DateTimeFormat('es-DO', {
    day: '2-digit'
  }).format(parsedDate)
}

export const buildMonthAxisFromReport = (rows: ProfitReportRow[]) => {
  if (!rows.length) return []

  const firstDate = rows[0].date
  const safeDate = firstDate.includes('T') ? firstDate : `${firstDate}T00:00:00`
  const parsedDate = new Date(safeDate)
  const daysInMonth = new Date(parsedDate.getFullYear(), parsedDate.getMonth() + 1, 0).getDate()

  return Array.from({ length: daysInMonth }, (_, index) => String(index + 1).padStart(2, '0'))
}

export const buildMonthSeriesFromReport = (rows: ProfitReportRow[]) => {
  const categories = buildMonthAxisFromReport(rows)

  const valuesByDay = new Map(
    rows.map(row => {
      const safeDate = row.date.includes('T') ? row.date : `${row.date}T00:00:00`

      return [String(new Date(safeDate).getDate()).padStart(2, '0'), row.value]
    })
  )

  return categories.map(day => valuesByDay.get(day) ?? 0)
}

export const getPaymentMethodFromTransaction = (transaction: any) => {
  const paymentMethod = pickText(
    transaction.metodoPago,
    transaction.MetodoPago,
    transaction.metodo,
    transaction.Metodo,
    transaction.formaPago,
    transaction.FormaPago,
    transaction.formapago,
    transaction.paymentMethod,
    transaction.PaymentMethod,
    transaction.paymentMethodName,
    transaction.PaymentMethodName,
    transaction.paymentName,
    transaction.PaymentName,
    transaction.tipoPago,
    transaction.TipoPago,
    transaction.pago,
    transaction.Pago
  )

  if (paymentMethod) return paymentMethod

  const paymentId = pickNumber(
    transaction.PaymentID,
    transaction.paymentID,
    transaction.paymentId,
    transaction.PaymentId,
    transaction.paymentid,
    transaction.PagoId,
    transaction.pagoId,
    transaction.TipoPagoId,
    transaction.tipoPagoId
  )

  if (paymentId === 1) return 'Efectivo'
  if (paymentId === 2) return 'Tarjeta'
  if (paymentId === 3) return 'Paypal'

  return 'N/A'
}

export const getPaymentMethodKey = (method: string) => {
  const normalizedMethod = normalizeText(method)

  if (normalizedMethod.includes('efectivo')) return 'efectivo'

  if (
    normalizedMethod.includes('transfer') ||
    normalizedMethod.includes('deposito') ||
    normalizedMethod.includes('cheque')
  ) {
    return 'transferencia'
  }

  if (normalizedMethod.includes('gift')) return 'giftcard'

  if (normalizedMethod.includes('magy')) return 'magypago'

  if (
    normalizedMethod.includes('tarjeta') ||
    normalizedMethod.includes('card') ||
    normalizedMethod.includes('cardnet') ||
    normalizedMethod.includes('azul') ||
    normalizedMethod.includes('paypal') ||
    normalizedMethod.includes('stripe')
  ) {
    return 'tarjeta'
  }

  return normalizedMethod || 'otro'
}

export const getPaymentMethodView = (method: string) => {
  const paymentMethodKey = getPaymentMethodKey(method)
  const paymentMethod = paymentMethodsCatalog.find(item => item.key === paymentMethodKey)

  if (paymentMethod) return paymentMethod

  return { key: paymentMethodKey, icon: 'tabler-wallet', label: method || 'N/A', color: '#A8AAAE' }
}

const hasFilledKey = (value: any) => {
  if (value === true || value === 1) return true
  if (value === false || value === 0 || value === null || value === undefined) return false

  if (typeof value === 'string') {
    const normalizedValue = normalizeText(value.trim())

    return normalizedValue !== '' && !['0', 'false', 'null', 'undefined', 'n/a'].includes(normalizedValue)
  }

  return false
}

export const getPaymentNameFromEntry = (entry: any) => {
  if (typeof entry === 'string') return entry

  return (
    entry?.MetodoPago ??
    entry?.metodoPago ??
    entry?.Metodo ??
    entry?.metodo ??
    entry?.PaymentMethod ??
    entry?.paymentMethod ??
    entry?.Name ??
    entry?.name ??
    ''
  )
}

export const getActiveProviderPaymentMethods = (keysData: any): PaymentMethodOption[] => {
  const activeMethods = new Map<string, PaymentMethodOption>()
  const activePaymentMethod = String(keysData?.ActivePaymentMethod ?? keysData?.activePaymentMethod ?? '')

  const configuredMethods =
    keysData?.MetodosPago ??
    keysData?.metodosPago ??
    keysData?.PaymentMethods ??
    keysData?.paymentMethods ??
    keysData?.MetodosPagoActivos ??
    keysData?.metodosPagoActivos

  const addByName = (methodName: string) => {
    const paymentMethod = paymentMethodsCatalog.find(item => item.key === getPaymentMethodKey(methodName))

    if (paymentMethod) activeMethods.set(paymentMethod.key, paymentMethod)
  }

  if (normalizeBooleanFlag(keysData?.Efectivo ?? keysData?.efectivo)) addByName('Efectivo')
  if (activePaymentMethod) addByName(activePaymentMethod)

  if (Array.isArray(configuredMethods)) {
    configuredMethods.forEach(method => addByName(getPaymentNameFromEntry(method)))
  } else if (typeof configuredMethods === 'string') {
    configuredMethods.split(/[,;|]/).forEach(method => addByName(method))
  }

  paymentIntegrations.forEach(integration => {
    if (integration.name === 'Pago Efectivo') {
      if (normalizeBooleanFlag(keysData?.Efectivo ?? keysData?.efectivo)) addByName(integration.name)

      return
    }

    const clientKey = 'clientKey' in integration ? integration.clientKey : ''
    const supplierKey = 'supplierKey' in integration ? integration.supplierKey : ''
    const extraKey = 'extraKey' in integration ? integration.extraKey : ''
    const valuesToCheck = [clientKey ? keysData?.[clientKey] : null, supplierKey ? keysData?.[supplierKey] : null]

    if (extraKey) valuesToCheck.push(keysData?.[extraKey])
    if (valuesToCheck.some(hasFilledKey)) addByName(integration.name)
  })

  if (
    hasFilledKey(keysData?.CardNetClientKey) ||
    hasFilledKey(keysData?.CardNetSupplierKey) ||
    hasFilledKey(keysData?.AzulMerchantId) ||
    hasFilledKey(keysData?.AzulAuth1) ||
    hasFilledKey(keysData?.AzulAuth2) ||
    hasFilledKey(keysData?.PayPalClientKey) ||
    hasFilledKey(keysData?.PayPalSupplierKey) ||
    hasFilledKey(keysData?.StripeClientKey) ||
    hasFilledKey(keysData?.StriperClientKey)
  ) {
    addByName('Tarjeta')
  }

  if (hasFilledKey(keysData?.MagyPagoClientKey) || hasFilledKey(keysData?.MagyPagoSupplierKey)) addByName('Magypago')

  Object.entries(keysData ?? {}).forEach(([key, value]) => {
    const normalizedKey = normalizeText(key)
    const isActiveValue = normalizeBooleanFlag(value) || hasFilledKey(value)

    if (normalizedKey.includes('efectivo') && isActiveValue) addByName('Efectivo')
    if (normalizedKey.includes('transfer') && isActiveValue) addByName('Transferencia')
    if (normalizedKey.includes('gift') && isActiveValue) addByName('Giftcard')
    if (normalizedKey.includes('magy') && isActiveValue) addByName('Magypago')
  })

  return Array.from(activeMethods.values())
}
