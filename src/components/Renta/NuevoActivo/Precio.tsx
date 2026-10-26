'use client'

// React Imports
import { useEffect, useState } from 'react'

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

interface Props {
    initialPrecio?: number
    initialMontoDeposito?: number
    initialInStock?: boolean
    initialPrecioIncluyeImpuesto?: boolean
    onPrecioChange: (value: number) => void
    onMontoDepositoChange: (value: number) => void
    onInStockChange: (value: boolean) => void
    onPrecioIncluyeImpuestoChange: (value: boolean) => void
    readOnly?: boolean
}

const Precio = ({ initialPrecio, initialMontoDeposito, initialInStock, initialPrecioIncluyeImpuesto, onPrecioChange, onMontoDepositoChange, onInStockChange, onPrecioIncluyeImpuestoChange, readOnly = false }: Props) => {
    const [precio, setPrecio] = useState(initialPrecio || 0)
    const [montoDeposito, setMontoDeposito] = useState(initialMontoDeposito || 0)
    const [inStock, setInStock] = useState(initialInStock || false)
    const [precioIncluyeImpuesto, setPrecioIncluyeImpuesto] = useState(initialPrecioIncluyeImpuesto || false)

    useEffect(() => {
        setPrecio(initialPrecio || 0)
    }, [initialPrecio])

    useEffect(() => {
        setMontoDeposito(initialMontoDeposito || 0)
    }, [initialMontoDeposito])

    useEffect(() => {
        setInStock(initialInStock || false)
    }, [initialInStock])

    useEffect(() => {
        setPrecioIncluyeImpuesto(initialPrecioIncluyeImpuesto || false)
    }, [initialPrecioIncluyeImpuesto])

    return (
        <Card>
            <CardHeader title='Precio' titleTypographyProps={{ fontSize: 16 }} />
            <CardContent>
                <Grid container spacing={4} direction="column">
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            inputProps={{ type: 'number' }}
                            label='Precio de Renta'
                            placeholder='Price'
                            value={precio}
                            onChange={(e) => {
                                setPrecio(Number(e.target.value));
                                onPrecioChange(Number(e.target.value));
                            }}
                            disabled={readOnly}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            inputProps={{ type: 'number' }}
                            fullWidth
                            label='Monto de Deposito'
                            placeholder='Price'
                            value={montoDeposito}
                            onChange={e => {
                                setMontoDeposito(Number(e.target.value))
                                onMontoDepositoChange(Number(e.target.value));
                            }}
                            disabled={readOnly}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={precioIncluyeImpuesto}
                                    onChange={e => {
                                        setPrecioIncluyeImpuesto(e.target.checked)
                                        onPrecioIncluyeImpuestoChange(e.target.checked);
                                    }}
                                    disabled={readOnly}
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
                            checked={inStock}
                            onChange={e => {
                                setInStock(e.target.checked);
                                onInStockChange(e.target.checked);
                            }}
                            disabled={readOnly}
                        />
                    </Grid>
                </Grid>
            </CardActions>
        </Card>
    )
}

export default Precio
