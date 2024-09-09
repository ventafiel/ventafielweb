'use client'

import TableSecuencia from '@/components/Comprobantes/TableSecuencia'
import { GetSecuencias } from '@/libs/ComprobantesApi/SecuenciasRequest'
import { useTour } from '@reactour/tour'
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
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(9)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const valor = JSON.parse(localStorage.getItem('Values')!)

  //const DataRequest = UseFidelizacionHook(GetSecuencias, valor.rnc)
  const [Data, SetData] = useState<Array<any>>([])

  const [updatedTable, setUpdateTable] = useState(false)

  const handleUpdateTable = () => {
    setUpdateTable(updatedTable => !updatedTable)
  }

  useEffect(() => {
    /* if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    } */
    GetSecuencias(valor.rnc).then(response => {
      if (Array.isArray(response)) {
        SetData(response)
      }
    })
  }, [updatedTable])

  const refrescar = () => {
    GetSecuencias(valor.rnc).then(response => {
      if (Array.isArray(response)) {
        SetData(response)
      }
    })
  }

  return (
    <div>
      <TableSecuencia SecuenciasData={Data} updateTable={handleUpdateTable} refrescar={refrescar} />
    </div>
  )
}
