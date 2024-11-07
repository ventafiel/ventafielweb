import { useEffect, useState } from 'react'
import { MenuItem } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'

type Props = {

    ValorData: (datos: String) => void
    size: string
    valordefecto?: string
}


export default function FiltroTipoPlan({ ValorData, size }: Props) {

    const [Data, SetData] = useState("Todos");

    const dataFiltro = [
        {
            nombre: 'Personal USD 2,000',
            value: 'Plan Personal USD 2,000',
            key: 0
        },
        {
            nombre: 'Empresaral Basico USD 4,000',
            value: 'Plan Basico USD 4,000',
            key: 1
        },
        {
            nombre: 'Empresarial Superior USD 7,000',
            value: 'Plan Superior USD 7,000',
            key: 2
        },
        {
            nombre: 'Empresarial Avanzado USD 10,000',
            value: 'Plan Avanzado USD 10,000',
            key: 3
        }
    ]


    useEffect(() => {
        console.log(Data)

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
