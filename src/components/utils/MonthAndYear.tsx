import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import React, { useState } from 'react'

interface props {
    onYearChange: (value: string) => void,
    onMonthChange: (value: string) => void
}

const MonthAndYear = ({ onYearChange, onMonthChange }: props) => {

    const [mesV, setMesV] = useState('1')
    const [anioV, setAnioV] = useState('2025')

    function getMonthsList() {
        const months = [
            { id: 1, name: 'Enero' },
            { id: 2, name: 'Febrero' },
            { id: 3, name: 'Marzo' },
            { id: 4, name: 'Abril' },
            { id: 5, name: 'Mayo' },
            { id: 6, name: 'Junio' },
            { id: 7, name: 'Julio' },
            { id: 8, name: 'Agosto' },
            { id: 9, name: 'Septiembre' },
            { id: 10, name: 'Octubre' },
            { id: 11, name: 'Noviembre' },
            { id: 12, name: 'Diciembre' }
        ]

        const currentMonthIndex = new Date().getMonth()

        const monthsList = months.slice(currentMonthIndex).concat(months.slice(0, currentMonthIndex))

        return monthsList
    }

    function getYearsList() {
        const currentYear = new Date().getFullYear()

        const yearsList = []

        for (let i = 0; i < 5; i++) {
            yearsList.push(currentYear - i)
        }

        return yearsList
    }

    const monthsList = getMonthsList()

    const yearsList = getYearsList()

    return (
        <>
            <CustomTextField
                select
                id='select-month'
                value={mesV}
                onChange={(e) => {
                    setMesV(e.target.value)
                    onMonthChange(e.target.value)
                }

                }
                className='min-is-[300px]'
                SelectProps={{ displayEmpty: true }}
            >
                <MenuItem value=''>Mes</MenuItem>
                {/* Itera sobre los meses para generar opciones */}
                {monthsList.map((month, index) => (
                    <MenuItem key={index} value={month.id}>
                        {month.name}
                    </MenuItem>
                ))}
            </CustomTextField>
            <CustomTextField
                select
                id='select-anio'
                value={anioV}
                onChange={(e) => {
                    setAnioV(e.target.value)
                    onYearChange(e.target.value)
                }}
                className='min-is-[300px]'
                SelectProps={{ displayEmpty: true }}
            >
                <MenuItem value=''>Año</MenuItem>
                {yearsList.map((year, index) => (
                    <MenuItem key={index} value={year}>
                        {year}
                    </MenuItem>
                ))}
            </CustomTextField>
        </>
    )
}

export default MonthAndYear
