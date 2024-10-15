'use client'
import TableConfiguracion from '@/components/Suscripciones/TableConfiguracion'
import { useParams } from 'next/navigation'
import React from 'react'

export default function Configuracion() {
  return (
    <div>
      <TableConfiguracion params={useParams()} />
    </div>
  )
}

