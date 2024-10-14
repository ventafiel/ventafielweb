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
            nombre: 'Plan Personal {}',
            value: 'Plan Personal {}',
            key: 0
        },
        {
            nombre: 'Plan Basico {}',
            value: 'Plan Basico {}',
            key: 1
        },
        {
            nombre: 'Plan Superior {}',
            value: 'Plan Superrior {}',
            key: 2
        },
        {
            nombre: 'Plan Avanzado {}',
            value: 'Plan Avanzado {}',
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
