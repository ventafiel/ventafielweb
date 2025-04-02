
import * as React from 'react';
import { useState, useEffect } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import { TextField, MenuItem } from '@mui/material'
import { getAllCountries } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

interface Country {
    countryId: number
    country: string
    countryCode: string
}

type props = {
    selectCountry: (selectedContry: string) => void
    defaulValue?: string
}

const Countries = ({ selectCountry, defaulValue }: props) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [countrySelected, setCountrySelected] = useState<String>('');

    const countryOptions = UseFidelizacionHook(getAllCountries).data as Country[]
    const params = useParams();

    useEffect(() => {
        if (defaulValue) {
            setCountrySelected(defaulValue)
        }
    }, [defaulValue])

    const handleInputChange = (value: any) => {
        setCountrySelected(value)
        selectCountry(value)
    }

    const filteredCountries = countryOptions.filter(option =>
        option.country.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const cleanStates = () => {
        setSearchTerm('')

        //setCountrySelected('')
    }

    return (
        <>
            <CustomTextField
                fullWidth
                select
                label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Pais}
                name='Country'
                variant='outlined'
                value={countrySelected}
                placeholder='Countrys'
                onChange={e => handleInputChange(String(e.target.value))}
                onFocus={() => cleanStates()}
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
                {filteredCountries?.map(option => (
                    <MenuItem key={option.countryId} value={option.countryId}>
                        {option.country}
                    </MenuItem>
                ))}


            </CustomTextField>
        </>


    )
}

export default Countries
