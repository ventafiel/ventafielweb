'use client'

import TableBoletosAuto from '@/components/Sorteo/TableBoletosAuto'
import { useParams } from 'next/navigation'

export default function BoletosAuto() {
  return (
    <div>
      <TableBoletosAuto Params={useParams()} />
    </div>
  )
}
