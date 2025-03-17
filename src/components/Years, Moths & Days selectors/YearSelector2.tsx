import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import React, { useState } from 'react'

interface props {
    onYearChange: (month: number) => void
    initialYear?: number
}

const YearSelector2 = ({ onYearChange, initialYear = new Date().getFullYear() }: props) => {

    function getYearsList() {
        const currentYear = new Date().getFullYear()

        const yearsList = []

        for (let i = 0; i < 50; i++) {
            yearsList.push(currentYear - i)
        }

        return yearsList
    }

    const [anioV, setAnioV] = useState(initialYear)

    return (
        <>
            <div>
                <CustomTextField
                    select
                    id='select-anio'
                    label='Año'
                    value={anioV}
                    onChange={(e) => {
                        setAnioV(Number(e.target.value))
                        onYearChange(Number(e.target.value))
                    }}
                    fullWidth

                >
                    <MenuItem value=''>Año</MenuItem>
                    {/* Itera sobre los años para generar opciones */}
                    {getYearsList().map((year, index) => (
                        <MenuItem key={index} value={year}>
                            {year}
                        </MenuItem>
                    ))}
                </CustomTextField>
            </div>
        </>
    )
}

export default YearSelector2
