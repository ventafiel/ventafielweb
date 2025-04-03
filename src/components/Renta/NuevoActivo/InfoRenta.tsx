'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import { MenuItem } from '@mui/material'

type FormDataType = {
    rentalPrice: string
    depositAmount: string
    includesTax: boolean
    inStock: boolean
}

const InfoRenta = () => {
    // States
    const [formData, setFormData] = useState<FormDataType>({
        rentalPrice: '',
        depositAmount: '',
        includesTax: false,
        inStock: true
    })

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
                            value={'H'}
                            onChange={e => setFormData({ ...formData, rentalPrice: e.target.value })}
                        >
                            <MenuItem value="H">Horas</MenuItem>
                        </CustomTextField>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            disabled
                            label='Tiempo mínimo para renta'
                            placeholder='Price'
                            value={'2'}
                            onChange={e => setFormData({ ...formData, depositAmount: e.target.value })}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}

export default InfoRenta
