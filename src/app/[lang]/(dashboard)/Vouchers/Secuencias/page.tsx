'use client'

import TableSecuencia from '@/components/Comprobantes/TableSecuencia'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

const secuencias: SecuenciasTypes = [
  {
    rnc: '130159777',
    tipo: 'FACTURA PARA CREDITO FISCAL',
    fijo: 'B01',
    desde: 69000,
    hasta: 70000,
    ultimo: 69216,
    restan: 784,
    fecha_vence: '2024-12-31T00:00:00',
    secuenciaActual: 69001,
    detener: 'si'
  }
]

export default function Vouchers() {
  return (
    <div>
      <TableSecuencia SecuenciasData={secuencias} />
    </div>
  )
}
