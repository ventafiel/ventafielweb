import * as React from 'react';
import { useState, useEffect } from 'react';

import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem, TextField } from '@mui/material';

type props = {
    label?: string
    setMonth: (month: number) => void,
    month?: string[]
    selectAll?: boolean
    disabled?: boolean
}

type monthObject = {
    month: string,
    monthId: number,
}


const MonthSelector = ({ label, selectAll = false, setMonth, month = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"], disabled = false }: props) => {
    const [ThisMonth, setThisMonth] = useState<number>(new Date().getMonth())
    const [, setThisMonthLabel] = useState<string>(month[new Date().getMonth()])
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (selectAll) {
            setThisMonth(-1)
            setThisMonthLabel(month[-1])
        }
    }, [])

    const setActualMonth = (event: string) => {
        setMonth(Number(event))
        setThisMonth(Number(event))
        setThisMonthLabel(month[Number(event)])
    }

    const getMonths: () => monthObject[] = () => {
        const months: monthObject[] = [{ month: month[0/*new Date().getMonth()*/], monthId: 0/*new Date().getMonth()*/ }]

        for (let i = 1; i <= 11; i++) {
            months.push({ month: month[i], monthId: i })
        }

        return months

    }

    const filteredMonths = getMonths().filter(month => month.month.toLowerCase().includes(searchTerm.toLowerCase()))

    return (
        <CustomTextField select label={label} fullWidth value={ThisMonth} onChange={e => setActualMonth(e.target.value)} disabled={disabled}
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
            <MenuItem key={-1} value={-1}>Todos los Meses</MenuItem>
            {filteredMonths.map((month, i) => {
                return <MenuItem key={i} value={month.monthId}>{month.month}</MenuItem>
            })}
        </CustomTextField>
    )
}

export default MonthSelector;
