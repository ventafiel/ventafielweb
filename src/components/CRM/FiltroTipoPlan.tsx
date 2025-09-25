import { useEffect, useState } from 'react'
import { MenuItem } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'

type Props = {
    ValorData: (datos: String) => void
    size: string
    valordefecto: string
}


export default function FiltroTipoPlan({ ValorData, size, valordefecto }: Props) {
    const [Data, SetData] = useState(valordefecto);

    const dataFiltro = [
        {
            nombre: 'Personal USD 3,000',
            value: 'Plan Personal USD 3,000',
            key: 0
        },
        {
            nombre: 'Empresarial Básico USD 5,000',
            value: 'Plan Básico USD 5,000',
            key: 2
        },
        {
            nombre: 'Empresarial Superior USD 10,000',
            value: 'Plan Superior USD 10,000',
            key: 3
        },
        {
            nombre: 'Empresarial Avanzado USD 15,000',
            value: 'Plan Avanzado USD 15,000',
            key: 4
        },

    ]


    useEffect(() => {

        if (Data === "Todos") {
            ValorData("")
        } else {
            ValorData(Data)
        }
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
                <MenuItem value="Todos">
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
