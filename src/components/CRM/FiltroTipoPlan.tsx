import { useEffect, useState } from 'react'
import { MenuItem } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'

type Props = {

    ValorData: (datos: String) => void
    size: string
    valordefecto?: string
}


export default function FiltroTipoPlan({ ValorData, size, valordefecto }: Props) {

    const [Data, SetData] = useState(valordefecto || '');

    const dataFiltro = [
        {
            nombre: 'Plan Personal USD 2,000$',
            value: 'Plan Personal USD 2,000$',
            key: 0
        },
        {
            nombre: 'Plan Basico USD 4,000$',
            value: 'Plan Basico USD 4,000$',
            key: 1
        },
        {
            nombre: 'Plan Superior USD 7,000$',
            value: 'Plan Superrior USD 7,000$',
            key: 2
        },
        {
            nombre: 'Plan Avanzado USD 10,000$',
            value: 'Plan Avanzado USD 10,000$',
            key: 3
        },
        {
            nombre: 'Todos',
            value: '',
            key: 3
        }
    ]


    useEffect(() => {
        console.log(Data)
        ValorData(Data)
    }, [Data])

    return (
        <>

            <CustomTextField
                select
                onChange={x => {
                    SetData(x.target.value)
                }}
                value={Data}
                fullWidth
                className={size}
            >
                {dataFiltro?.map(x => (
                    <MenuItem value={x.value} key={x.key}>
                        {x.nombre}
                    </MenuItem>
                ))}
            </CustomTextField>
        </>
    )
}
