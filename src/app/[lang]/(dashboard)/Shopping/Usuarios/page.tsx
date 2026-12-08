'use client'

import dynamic from 'next/dynamic'
import { Grid } from '@mui/material'
import { useTour } from '@reactour/tour'
import { useEffect } from 'react'

const TableUsuarios = dynamic(() => import('@/components/E-Commerce/Clientes/TableUsuarios'), { ssr: false })

function Usuarios() {
    const { setIsOpen, setCurrentStep } = useTour()

    useEffect(() => {
        if (localStorage.getItem('isTourOpen') === 'true') {
            setIsOpen(true)

            setCurrentStep(8)
            localStorage.setItem('currentStep', String(8))
        }
    }, [setIsOpen, setCurrentStep])

    return (
        <div>
            <Grid container spacing={6}>
                <Grid item xs={12}>
                    <TableUsuarios tableData={[]} showUserReport />
                </Grid>
            </Grid>
        </div>
    )
}

export default Usuarios
