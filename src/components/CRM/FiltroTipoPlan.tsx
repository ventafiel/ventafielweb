import { useEffect, useState } from 'react'
import { MenuItem } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'

type Props = {

    ValorData: (datos: string) => void
    size: string
    valordefecto: string|number
    label?: string
}


export default function FiltroTipoPlan({ ValorData, size, valordefecto, label }: Props) {

    const [Data, SetData] = useState(valordefecto);

    const dataFiltro = [
        {
            nombre: 'Plan personal',
            value: 2000,
            key: 1
        },
        {
            nombre: 'Plan Empresarial Basico',
            value: 4000,
            key: 2
        },
        {
            nombre: 'Plan Empresarial Superior',
            value: 7000,
            key: 3
        },
        {
            nombre: 'Plan Avanzado',
            value: 10000,
            key: 4
        }
    ]


    useEffect(() => {

        if (Data === 0 || Data === '') {
            ValorData('0')

        } else {
            ValorData(Data.toString())
        }
    }, [Data])

    return (
        <>

            <CustomTextField
                select
                label={label}
                onChange={x => {
                    SetData(Number(x.target.value))
                }}
                value={Data}
                fullWidth
                className={size}
            >
                <MenuItem value={0}>
                    Todos los Planes
                </MenuItem>
                {dataFiltro?.map(x => (
                    <MenuItem value={x.value} key={x.key}>
                        {x.nombre}
                    </MenuItem>
                ))}
            </CustomTextField>
        </>
    )
}
