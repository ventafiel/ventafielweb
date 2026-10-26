'use client'

import DoctorComponent from '@/components/AutorizacionesModulo/Configuracion/DoctorComponent'
import { getDoctoresByEmpresaId } from '@/libs/Autorizaciones/AutorizacionesApi'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

const AddDoctor = () => {
  const parameters = useSearchParams()
  const doctorId = parameters.get('id')
  const [editData, setEditData] = useState<any>(null)
  const [loadingData, setLoadingData] = useState(!!doctorId)

  useEffect(() => {
    if (doctorId) {
      loadDoctor()
    }
  }, [doctorId])

  const loadDoctor = async () => {
    try {
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      const doctores = await getDoctoresByEmpresaId(empresaId)
      const doctor = (doctores || []).find((d: any) => d.doctorID === parseInt(doctorId!))

      if (doctor) {
        setEditData(doctor)
      }
    } catch (error) {
      // Error al cargar doctor
    } finally {
      setLoadingData(false)
    }
  }

  if (loadingData) {
    return null
  }

  return (
    <div>
      <DoctorComponent editData={editData} />
    </div>
  )
}

export default AddDoctor
