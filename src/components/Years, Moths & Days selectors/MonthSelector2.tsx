import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem, Typography } from '@mui/material'
import React, { useState } from 'react'

interface props {
    onMonthChange: (month: number) => void
    initialMonth?: number
    language?: string
}

const MonthSelector2 = ({ onMonthChange, language = 'es', initialMonth = new Date().getMonth() }: props) => {

    const monthsEs = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
    const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    const monthsFr = ['Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre']

    const [mesV, setMesV] = useState((language === 'es' ? monthsEs[initialMonth - 1] : language === 'en' ? monthsEn[initialMonth - 1] : monthsFr[initialMonth - 1]))

    const months = language === 'es' ? monthsEs : language === 'en' ? monthsEn : monthsFr;

    return (
        <>
            <div className='flex items-center justify-between gap-4'>
                <div className='flex items-center gap-2'>
                    <Typography className='hidden sm:block'>{language === 'es' ? 'Mes' : language === 'en' ? 'Month' : 'Mois'}</Typography>
                    <CustomTextField
                        select
                        id='select-month'
                        value={mesV}
                        fullWidth
                        onChange={(e) => {
                            setMesV(e.target.value)
                            onMonthChange(months.indexOf(e.target.value) + 1)
                        }}
                    >
                        <MenuItem value=''>{language === 'es' ? 'Mes' : language === 'en' ? 'Month' : 'Mois'}</MenuItem>
                        {/* Itera sobre los meses para generar opciones */}
                        {months.map((month, index) => (
                            <MenuItem key={index} value={month}>
                                {month}
                            </MenuItem>
                        ))}
                    </CustomTextField>
                </div>
            </div>

        </>
    )
}

export default MonthSelector2
