'use client'

import { useTour } from '@reactour/tour'
import { useEffect } from 'react'
import TabConfiguracion from './ConfiguracionActivo/Tab/TabConfiguracion'

const Configuracion = () => {
    const { setIsOpen, setCurrentStep } = useTour()
    const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

    useEffect(() => {
        if (isTourOpen) {
            setIsOpen(true)
            setCurrentStep(6)
        }
    }, [isTourOpen, setIsOpen, setCurrentStep])

    const UserInfo = JSON.parse(localStorage.getItem('TipoNegocio') || '{}')

    const handlerTabs = () => {
        if (UserInfo !== undefined) {
            switch (UserInfo) {
                case 0:
                    return <TabConfiguracion />
                default:
                    return <TabConfiguracion />
            }
        }

        return <TabConfiguracion />
    }

    return handlerTabs()
}

export default Configuracion
