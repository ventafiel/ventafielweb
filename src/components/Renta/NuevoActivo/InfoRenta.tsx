'use client'

// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import { MenuItem } from '@mui/material'

interface props {
    initialModalidadRenta?: string
    initialTiempoMinimoRenta?: number
    onModalidadRentaChange: (value: string) => void
    onTiempoMinimoRentaChange: (value: number) => void
    readOnly?: boolean
}

const InfoRenta = ({ initialModalidadRenta = 'H', initialTiempoMinimoRenta = 1, onModalidadRentaChange, onTiempoMinimoRentaChange, readOnly = false }: props) => {
    const [modalidadRenta, setModalidadRenta] = useState(initialModalidadRenta || 'H')
    const [tiempoMinimoRenta, setTiempoMinimoRenta] = useState(initialTiempoMinimoRenta || 1)

    useEffect(() => {
        setModalidadRenta(initialModalidadRenta || 'H')
    }, [initialModalidadRenta])

    useEffect(() => {
        setTiempoMinimoRenta(initialTiempoMinimoRenta || 1)
    }, [initialTiempoMinimoRenta])

    return (
        <Card>
            <CardHeader title='Información de Renta' titleTypographyProps={{ fontSize: 16 }} />
            <CardContent>
                <Grid container spacing={6} direction="column">
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            select
                            label='Modalidad de Renta'
                            placeholder='Price'
                            value={modalidadRenta}
                            onChange={(e) => {
                                setModalidadRenta(e.target.value);
                                onModalidadRentaChange(e.target.value)
                            }}
                            disabled={readOnly}
                        >
                            <MenuItem value="H">Horas</MenuItem>
                            <MenuItem value="D">Días</MenuItem>
                            <MenuItem value='DH'>Ambas</MenuItem>
                        </CustomTextField>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Tiempo mínimo para renta'
                            placeholder='Price'
                            value={tiempoMinimoRenta}
                            onChange={(e) => {
                                setTiempoMinimoRenta(Number(e.target.value));
                                onTiempoMinimoRentaChange(Number(e.target.value));
                            }}
                            disabled={readOnly}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}

export default InfoRenta
