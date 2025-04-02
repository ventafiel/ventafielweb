'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import { Checkbox, FormControlLabel, Switch } from '@mui/material'

type FormDataType = {
    rentalPrice: string
    depositAmount: string
    includesTax: boolean
    inStock: boolean
}

const Precio = () => {
    // States
    const [formData, setFormData] = useState<FormDataType>({
        rentalPrice: '',
        depositAmount: '',
        includesTax: false,
        inStock: true
    })

    return (
        <Card>
            <CardHeader title='Precio' titleTypographyProps={{ fontSize: 16 }} />
            <CardContent>
                <Grid container spacing={4} direction="column">
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Precio de Renta'
                            placeholder='Price'
                            value={formData.rentalPrice}
                            onChange={e => setFormData({ ...formData, rentalPrice: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Monto de Deposito'
                            placeholder='Price'
                            value={formData.depositAmount}
                            onChange={e => setFormData({ ...formData, depositAmount: e.target.value })}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={formData.includesTax}
                                    onChange={e => setFormData({ ...formData, includesTax: e.target.checked })}
                                />
                            }
                            label={
                                <Typography fontSize={14}>
                                    Precio incluye impuesto
                                </Typography>
                            }
                        />
                    </Grid>
                </Grid>
            </CardContent>
            <Divider />
            <CardActions>
                <Grid container spacing={4} alignItems="center" justifyContent="space-between">
                    <Grid item>
                        <Typography>In stock</Typography>
                    </Grid>
                    <Grid item>
                        <Switch
                            checked={formData.inStock}
                            onChange={e => setFormData({ ...formData, inStock: e.target.checked })}
                        />
                    </Grid>
                </Grid>
            </CardActions>
        </Card>
    )
}

export default Precio
