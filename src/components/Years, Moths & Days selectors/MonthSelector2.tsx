import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import React, { useState } from 'react'

interface props {
    onMonthChange: (month: number) => void
    initialMonth?: string
}

const MonthSelector2 = ({ onMonthChange, initialMonth = 'Enero' }: props) => {

    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

    const [mesV, setMesV] = useState(initialMonth)


    return (
        <>
            <div >
                <CustomTextField
                    select
                    label='Mes'
                    id='select-month'
                    value={mesV}
                    fullWidth
                    onChange={(e) => {
                        setMesV(e.target.value)
                        onMonthChange(months.indexOf(e.target.value) + 1)
                    }}
                >
                    <MenuItem value=''>Mes</MenuItem>
                    {/* Itera sobre los meses para generar opciones */}
                    {months.map((month, index) => (
                        <MenuItem key={index} value={month}>
                            {month}
                        </MenuItem>
                    ))}
                </CustomTextField>
            </div>
        </>
    )
}

export default MonthSelector2
