import * as React from 'react';
import { useState } from 'react';

import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material';

type props = {
    label: string
    setMonth: (month: number) => void,
    month: string[]
}

type monthObject = {
    month: string,
    monthId: number,
}


const MonthSelector = ({ label, setMonth, month = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"] }: props) => {
    const [ThisMonth, setThisMonth] = useState<number>(new Date().getMonth())
    const [, setThisMonthLabel] = useState<string>(month[new Date().getMonth()])

    const setActualMonth = (event: string) => {
        //console.log('event: ', event)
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

    return (
        <CustomTextField select label={label} fullWidth value={ThisMonth} onChange={e => setActualMonth(e.target.value)} >
            <MenuItem key={12} value={12}>Todos los Meses</MenuItem>
            {getMonths().map((month, i) => {
                return <MenuItem key={i} value={month.monthId}>{month.month}</MenuItem>
            })}
        </CustomTextField>
    )
}

export default MonthSelector;
