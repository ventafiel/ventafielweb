'use client'

//import TableUsuarios from '@/components/E-Commerce/Clientes/TableUsuarios'

import { Grid } from '@mui/material'
import { useTour } from '@reactour/tour'
import React, { useEffect } from 'react'
import UsuariosTable from '../../../../../components/Renta/ConfiguracionActivo/TableRenta/UsuariosTable'

function Usuarios() {
    const { setIsOpen, setCurrentStep } = useTour()

    // TOUR
    const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

    useEffect(() => {
        if (isTourOpen) {
            setIsOpen(true)

            setCurrentStep(8)
            localStorage.setItem('currentStep', String(8))
        }
    }, [isTourOpen, setIsOpen, setCurrentStep])

    return (
        <div>
            <Grid container spacing={6}>
                <Grid item xs={12}>
                    <UsuariosTable tableData={[{}]} />
                </Grid>
            </Grid>
        </div>
    )
}

export default Usuarios
