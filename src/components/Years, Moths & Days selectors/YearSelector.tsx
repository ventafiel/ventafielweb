import * as React from 'react';
import { useState } from 'react';

import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material';

type props = {
    label: string
    setYear: (year: number) => void
}

const YearSelector = ({ label, setYear }: props) => {
    const [ThisYear, setThisYear] = useState<number>(new Date().getFullYear())

    const setActualYear = (event: string) => {
        setYear(Number(event))
        setThisYear(Number(event))
    }

    const getYears: () => number[] = () => {
        const date = new Date()
        const years: number[] = []

        for (let i = -5; i <= 5; i++) {
            years.push(date.getFullYear() + i)
        }

        return years.reverse()

    }

    return (
        <CustomTextField select label={label} fullWidth value={ThisYear} onChange={e => setActualYear(e.target.value)} >

            {getYears().map((year, i) => {
                return <MenuItem key={i} value={year}>{year}</MenuItem>
            })}
        </CustomTextField>
    )
}

export default YearSelector;
