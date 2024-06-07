'use client'

import TableSecuencia from '@/components/Comprobantes/TableSecuencia'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetSecuencias } from '@/libs/ComprobantesApi/SecuenciasRequest'
import { useEffect, useState } from 'react'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

// const secuencias: SecuenciasTypes = [
//   {
//     rnc: '130159777',
//     tipo: 'FACTURA PARA CREDITO FISCAL',
//     fijo: 'B01',
//     desde: 69000,
//     hasta: 70000,
//     ultimo: 69216,
//     restan: 784,
//     fecha_vence: '2024-12-31T00:00:00',
//     secuenciaActual: 69001,
//     detener: 'si'
//   }
// ]

export default function Vouchers() {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = UseFidelizacionHook(GetSecuencias, valor.rnc)
  const [Data, SetData] = useState([DataRequest])

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  return (
    <div>
      <TableSecuencia SecuenciasData={Data} />
    </div>
  )
}
