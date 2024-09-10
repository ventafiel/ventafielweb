'use client'

import TablaCategoria from '@/components/E-Commerce/Categoria/TablaCategoria'
import { useTour } from '@reactour/tour'
import React, { useEffect } from 'react'

function Categoria() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(15)
      localStorage.setItem('currentStep', String(15))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  return (
    <div>
      <TablaCategoria />
    </div>
  )
}

export default Categoria
