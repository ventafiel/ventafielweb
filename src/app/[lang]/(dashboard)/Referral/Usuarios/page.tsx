'use client'
import TableUsuarios from '@/components/E-Commerce/Clientes/TableUsuarios'
import { GetClientes } from '@/libs/ShoppingApi/ClientesRequest'
import { Grid } from '@mui/material'
import { useTour } from '@reactour/tour'
import React, { useState, useEffect } from 'react'

function Usuarios() {
    const { setIsOpen, setCurrentStep } = useTour()

    // TOUR
    const isTourOpen = localStorage.getItem('isTourOpen') === 'true'
    const empresaId = localStorage.getItem('empresaId')

    const [data, setData] = useState()

    useEffect(() => {
        if (isTourOpen) {
            setIsOpen(true)

            setCurrentStep(8)
            localStorage.setItem('currentStep', String(8))
        }
    }, [isTourOpen, setIsOpen, setCurrentStep])

    useEffect(() => {
        GetClientes(empresaId)
        .then((resp) => {
            setData(resp.data)
        })
    }, [])

    return (
        <div>
            <Grid container spacing={6}>
                <Grid item xs={12}>
                    <TableUsuarios tableData={data ?? []} />
                </Grid>
            </Grid>
        </div>
    )
}

export default Usuarios
