'use client'

import { useTour } from '@reactour/tour'
import Sucursales from '../../home/Sucursales/page'
import { useEffect } from 'react'

const SucursalesMyCompany = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(12)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  return (
    <div>
      <Sucursales></Sucursales>
    </div>
  )
}

export default SucursalesMyCompany
