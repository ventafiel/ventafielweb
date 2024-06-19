'use client'
import { Button, Card, CardContent, Grid, TextField, Typography, useMediaQuery } from "@mui/material";
import classNames from 'classnames'

import type { Theme } from '@mui/material/styles'

export default function Configuration() {

    const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

    return (
        <div style={{ display: 'flex'}}>
            <Card>
                <CardContent  className='sm:!p-12'>
                    <Grid item xs={12} sm={6} md={4} lg={5}>
                        <Typography variant='h4'>Configuracion Referimientos</Typography>
                    </Grid>
                    <Grid item xs={12}>
                        <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                            <div className='flex flex-col gap-2' style={{marginTop: '40px'}}>
                            <Typography variant='h5'>Porcentaje para Referidor</Typography>
                                    <TextField 
                                    variant="outlined"
                                    label='Porcentaje'
                                    className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                                    />
                            </div>

                            <div className='flex flex-col gap-2' style={{marginTop: '40px'}}>
                                <Typography variant='h5'>Porcentaje para Referidor</Typography>
                                        <TextField 
                                        variant="outlined"
                                        label='Porcentaje'
                                        className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                                        />
                            </div>

                            <div className='flex flex-col gap-2' style={{marginTop: '40px'}}>
                                <Typography variant='h5'>Tipo de Aplicacion para Referidor</Typography>
                                        <TextField 
                                        select
                                        variant="outlined"
                                        label='Primera Comprar'
                                        className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                                        />
                            </div>
                            <div className='flex flex-col gap-2' style={{marginTop: '40px'}}>
                                <Typography variant='h5'>Tipo de Aplicacion para Referidor</Typography>
                                            <TextField 
                                            select
                                            variant="outlined"
                                            label='Todas las Comprar'
                                            className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                                            />
                            </div>
                            <div  className='flex flex-col gap-2' style={{marginTop: '40px'}}>
                                <Button
                                  size='large'
                                  variant='contained'
                                  style={{backgroundColor: 'blue'}}
                                  className={classNames('min-is-[250px]')}
                                  
                                  //onClick={() => UpdateParametros(data)} 
                                  >
                                    Guardar
                                    </Button>
                            </div>
                        </div>
                    </Grid>
                </CardContent>
            </Card>
        </div>
    )
}
