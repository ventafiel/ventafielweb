import * as React from 'react';
import { useState, useEffect } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import { TextField, MenuItem } from '@mui/material'
import { getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'

//import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

interface State {
    regionId: string
    region: string
}

type props = {
    selectState: (selectedState: string) => void
    defaulValue?: string
    CitySelected?: string
}


const States = ({ selectState, defaulValue, CitySelected }: props) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [StateSelected, setStateSelected] = useState<String>('');

    const [StateOptions, setStateOptions] = useState<State[]>([])

    //const cityOptions = UseFidelizacionHook(getAllCities(countrySelected)).data as City[]

    const params = useParams();


    useEffect(() => {
        if (CitySelected) {
            GetStatesByCountry(CitySelected)
        }
    }, [CitySelected])

    const GetStatesByCountry = (CitySelected: string) => {
        //const newCityOptions = UseFidelizacionHook(getAllCities(countrySelected)).data as City[]
        getAllStates(CitySelected)
            .then(result => {
                setStateOptions(result)
            })
            .catch(error => {
                console.error('Error fetching cities:', error)
            })

        //setCityOptions(newCityOptions)
    }

    useEffect(() => {
        if (defaulValue) {
            setStateSelected(defaulValue)
        }
    }, [defaulValue])

    const handleInputChange = (value: any) => {
        setStateSelected(value)
        selectState(value)
    }

    const filteredStates = (StateOptions || []).filter(option =>
        option.region.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const cleanStates = () => {
        setSearchTerm('')

        //setCountrySelected('')
    }



    return (
        <CustomTextField
            select
            fullWidth
            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.estado}
            name='state'
            variant='outlined'
            placeholder='State'
            value={StateSelected}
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
            <MenuItem value=''>
                {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
            </MenuItem>

            {filteredStates?.map(option => (
                <MenuItem key={option.regionId} value={option.regionId}>
                    {option.region}
                </MenuItem>
            ))}
        </CustomTextField>
    )
}

export default States;
