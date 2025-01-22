import React, { useEffect, useState } from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import type { Sucursales } from '@/types/apps/Comprobantes/Ventas'

interface DropDownSucursalesProps {
    titulo: string
    FiltroData: [Sucursales]
    onChange: (value: string) => void

    //allItems: boolean
}

// boton utilizado en comprobante para mostrar lista de empresas, sucursales

export const DropDownSucursales: React.FC<DropDownSucursalesProps> = ({ titulo, FiltroData, onChange }) => {
    const [dataFiltro, setDataFiltro] = useState(FiltroData || [])
    const [selectedValue, setSelectedValue] = useState('')

    useEffect(() => {
        setDataFiltro(FiltroData || [])
    }, [FiltroData])

    useEffect(() => {
        setSelectedValue(dataFiltro[0].nombre || '')
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value

        setSelectedValue(value)
        onChange(value)
    }

    return (
        <CustomTextField
            select
            label={titulo}
            variant='outlined'
            className='min-is-[300px]'
            inputProps={{ 'aria-label': 'Without label' }}
            value={selectedValue}
            onChange={handleChange}
        >
            {FiltroData?.length > 0 ?
                (
                    dataFiltro.map(sucursal => (
                        <MenuItem key={sucursal.rnc || ''} value={sucursal.rnc || ''}>
                            {sucursal.nombre}
                        </MenuItem>
                    ))
                ) : (
                    <MenuItem disabled>  Cargando datos...</MenuItem>
                )}
        </CustomTextField>
    )
}
