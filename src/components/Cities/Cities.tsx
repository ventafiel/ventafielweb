import * as React from 'react';
import { useState, useEffect } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import {  MenuItem } from '@mui/material'
import { getAllCities } from '@/libs/FidelizacionApi/FidelizacionRequestApi'

//import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

interface City {
    cityId: string
    city: string
}

type props = {
    selectCity: (selectedCity: string) => void
    defaulValue?: string
    regionSelected?: string
}

const Cities = ({ selectCity, defaulValue, regionSelected }: props) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [citySelected, setCitySelected] = useState<String>('');

    const [cityOptions, setCityOptions] = useState<City[]>([])

    // Se carga por estado/región para mantener el flujo País -> Estado -> Ciudad.

    const params = useParams();

    useEffect(() => {
        if (regionSelected) {
            GetCitiesByRegion(regionSelected)
        }
    }, [regionSelected])

    const GetCitiesByRegion = (regionId: string) => {
        getAllCities(regionId)
            .then(result => {
                setCityOptions(result)
            })
            .catch(error => {
                console.error('Error fetching cities:', error)
            })

    }

    useEffect(() => {
        if (defaulValue) {
            setCitySelected(defaulValue)
        }
    }, [defaulValue])

    const handleInputChange = (value: any) => {
        setCitySelected(value)
        selectCity(value)
    }

    const filteredCities = cityOptions.filter(option =>
        option.city.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const cleanStates = () => {
        setSearchTerm('')

        //setCountrySelected('')
    }

    return (
        <CustomTextField
            select
            fullWidth
            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
            name='City'
            variant='outlined'
            placeholder='City'
            value={citySelected}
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
         {/*   <MenuItem>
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
            </MenuItem>*/}
            {filteredCities.map(option => (
                <MenuItem key={option.cityId} value={option.cityId}>
                    {option.city}
                </MenuItem>
            ))}
        </CustomTextField>
    )
}

export default Cities;
