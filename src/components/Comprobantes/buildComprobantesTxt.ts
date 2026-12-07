import dayjs from 'dayjs'

import type { FacturaType } from '@/types/apps/Comprobantes/ComprobantesTypes'

const formatField = (value: string | number | null | undefined) => String(value ?? '').replace(/[|\r\n]+/g, ' ')

export function buildComprobantesTxt(invoices: FacturaType[]) {
  return invoices
    .map(invoice => {
      const issuedAt = dayjs(invoice.fecha ?? '')

      const fields = [
        invoice.tipoFactura,
        invoice.numero,
        issuedAt.isValid() ? issuedAt.format('M/D/YYYY h:mm:ss A') : invoice.fecha,
        invoice.rnc_cliente,
        invoice.nombre_cliente,
        invoice.operario,
        invoice.producto,
        invoice.cantidad,
        invoice.monto,
        invoice.impuesto == null ? '' : Number(invoice.impuesto).toFixed(4),
        invoice.total
      ]

      return `${fields.map(formatField).join('|')}|`
    })
    .join('\r\n')
}
