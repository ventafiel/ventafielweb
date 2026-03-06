'use client'

import { useState } from 'react'
import TableCupones from '@/components/Cupones/TableCupones'
import CreateCuponForm from '@/components/Cupones/CreateCuponForm'

export default function Cupones() {
  const [showCreate, setShowCreate] = useState(false)

  if (showCreate) return <CreateCuponForm onDiscard={() => setShowCreate(false)} />
  
  return <TableCupones onCreateNew={() => setShowCreate(true)} />
}
