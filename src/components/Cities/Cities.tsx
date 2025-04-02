import * as React from 'react';
import { useState, useEffect } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import { TextField, MenuItem } from '@mui/material'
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
    countrySelected?: string
}

const Cities = ({ selectCity, defaulValue, countrySelected }: props) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [citySelected, setCitySelected] = useState<String>('');

    const [cityOptions, setCityOptions] = useState<City[]>([])

    //const cityOptions = UseFidelizacionHook(getAllCities(countrySelected)).data as City[]

    const params = useParams();

    useEffect(() => {
        if (countrySelected) {
            GetCitiesByCountry(countrySelected)
        }
    }, [countrySelected])

    const GetCitiesByCountry = (countrySelected: string) => {
        //const newCityOptions = UseFidelizacionHook(getAllCities(countrySelected)).data as City[]
        getAllCities(countrySelected)
            .then(result => {
                setCityOptions(result)
            })
            .catch(error => {
                console.error('Error fetching cities:', error)
            })

        //setCityOptions(newCityOptions)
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
            {filteredCities.map(option => (
                <MenuItem key={option.cityId} value={option.cityId}>
                    {option.city}
                </MenuItem>
            ))}
        </CustomTextField>
    )
}

export default Cities;
