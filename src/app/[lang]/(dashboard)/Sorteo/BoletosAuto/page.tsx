'use client'

import TableBoletosAuto from '@/components/Sorteo/TableBoletosAuto'
import { useTour } from '@reactour/tour'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'

export default function BoletosAuto() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(4)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  return (
    <div>
      <TableBoletosAuto Params={useParams()} />
    </div>
  )
}
