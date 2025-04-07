// app/[lang]/(dashboard)/Renta/Configuracion/Activos/page.tsx
'use client'

import React from 'react'

import { useRouter } from 'next/navigation'
import ActivosContent from './ActivosContent'

interface ActivoPageProps {
  onCreateActivo?: () => void // Opcional para compatibilidad con TabConfiguracion
}

const ActivoPage: React.FC<ActivoPageProps> = ({ onCreateActivo }) => {
  const router = useRouter()

  // Si no se pasa onCreateActivo, usamos una implementación predeterminada
  const handleCreateActivo = onCreateActivo || (() => {
    router.push('/renta/configuracion/activos/crear') // Ruta ficticia, ajusta según tu app
  })

  return <ActivosContent onCreateActivo={handleCreateActivo} />
}

export default ActivoPage
