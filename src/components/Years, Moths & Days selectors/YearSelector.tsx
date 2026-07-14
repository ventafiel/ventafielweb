import * as React from 'react';
import { useState } from 'react';

import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem, TextField } from '@mui/material';

type props = {
    label?: string
    setYear: (year: number) => void
    disabled?: boolean
}

const YearSelector = ({ label, setYear, disabled = false }: props) => {
    const [ThisYear, setThisYear] = useState<number>(new Date().getFullYear())
    const [searchTerm, setSearchTerm] = useState('');

    const setActualYear = (event: string) => {
        setYear(Number(event))
        setThisYear(Number(event))
    }


    const getYears: () => number[] = () => {
        const date = new Date()
        const years: number[] = []

        for (let i = -10; i <= 10; i++) {
            years.push(date.getFullYear() + i)
        }

        return years.reverse()

    }

    const filteredYears = getYears().filter(year => year.toString().includes(searchTerm))

    return (
        <CustomTextField select label={label} fullWidth value={ThisYear} onChange={e => setActualYear(e.target.value)} disabled={disabled}
            onInput={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
            onKeyDownCapture={e => e.stopPropagation()}
            onKeyUp={e => e.stopPropagation()}
            onKeyUpCapture={e => e.stopPropagation()}
            SelectProps={{
                MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
            }}
        >
            {/* Campo de búsqueda */}
            <MenuItem>
                <TextField
                    autoFocus
                    placeholder="Buscar..."
                    size="small"
                    fullWidth
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                    onMouseDown={e => e.stopPropagation()} // También evita el cierre
                />
            </MenuItem>
            <MenuItem key={-1} value={-1}>Todos los Años</MenuItem>
            {filteredYears.map((year, i) => {
                return <MenuItem key={i} value={year}>{year}</MenuItem>
            })}
        </CustomTextField>
    )
}

export default YearSelector;
