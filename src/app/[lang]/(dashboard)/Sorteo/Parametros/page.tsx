'use client'
import { Card, CardContent, Grid, TextField, Typography, useMediaQuery } from "@mui/material";
import type { Theme } from '@mui/material/styles'
import classNames from "classnames";

export default function Parametros() {
    const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))
    return (
        <Card>
            <CardContent className='sm:!p-12'>
                <Grid>
                    <h1 style={{color:'orangered'}}>Parámetros de Sorteo</h1>
                </Grid>
                <br/>
                <Grid item xs={12}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                    <div className='flex flex-col gap-2'>
                        <Typography className='font-medium' color='text.primary'>
                            Compañia
                        </Typography>
                        <TextField
                            select
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={'Ejemplo' || ''}
                            disabled>
                            {/* <MenuItem value={value.nombre} key={value.nombre}>
                                {value.nombre}
                            </MenuItem> */}
                        </TextField>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                            Sec. premios instantaneos:
                            </Typography>
                            <TextField
                            type='Number'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={0}
                            name='monto_calcular_puntos'
                        //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Secuencia instantanea actual:
                            </Typography>
                            <TextField
                            type='Number'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={0}
                            name='monto_calcular_puntos'
                        //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Límite sorteo instantaneo:
                            </Typography>
                            <TextField
                            type='date'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={0}
                            name='monto_calcular_puntos'
                        //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                </div>
                </Grid>
            </CardContent>
        </Card>
    )
}
