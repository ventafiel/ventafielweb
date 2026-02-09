'use client'

import { ReporteTarjetasCards } from '@/libs/CreditcLine/Cliente/Tarjeta'
import { Grid, Card, CardContent, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import CustomAvatar from '@core/components/mui/Avatar'

interface TarjetaCards {
    total_prepago: number;
    total_credito: number;
    total: number;
    tarjetasActivasBalance: number;
    tarjetasInactivasBalance: number;
    totalTarjetas: number;
    cxcTotal: number;
    porcentaje_credito: number;
    porcentaje_prepago: number;
    porcentaje_tarjetas_activas: number;
    porcentaje_tarjetas_inactivas: number;
    limiteCredito: number;
}

const TarjetaCards = () => {
    // const params = useParams()

    const [cards, setDataCard] = useState<TarjetaCards>({
        total_prepago: 0,
        total_credito: 0,
        total: 0,
        tarjetasActivasBalance: 0,
        tarjetasInactivasBalance: 0,
        totalTarjetas: 0,
        cxcTotal: 0,
        porcentaje_credito: 0,
        porcentaje_prepago: 0,
        porcentaje_tarjetas_activas: 0,
        porcentaje_tarjetas_inactivas: 0,
        limiteCredito: 0
    })


    const getCards = async () => {
        const valor = JSON.parse(localStorage.getItem('Values')!)

        try {
            const res = await ReporteTarjetasCards({
                clienteid: valor.clienteId,
                empresaid: valor.empresaId,
                rnc_empresa: valor.rnc
            })

            const data = res.data || res

            setDataCard(data)
        } catch (error) {
            console.error('Error cargando tarjetas:', error)
        }
    }

    useEffect(() => {
        getCards()
    }, [])

    return (
        <>
            <Grid container spacing={6}>
                {/* Card 1: Tarjetas Activas */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderBottom: '3px solid rgb(34, 197, 94)' }}>
                        <CardContent className='flex flex-col gap-5'>
                            <div className='flex items-center gap-3'>
                                <CustomAvatar variant='rounded' skin='light' size={42} color='success'>
                                    <i className='tabler-credit-card text-[24px]' />
                                </CustomAvatar>
                                <Typography variant='h4' className='font-semibold'>
                                    {(cards?.tarjetasActivasBalance || 0).toLocaleString('es-DO')}
                                </Typography>
                            </div>
                            <div className='flex flex-col gap-1'>
                                <Typography variant='body1' className='font-medium'>Tarjetas Activas</Typography>
                                <Typography variant='body2'>
                                    <span className='font-bold'>+{(cards?.porcentaje_tarjetas_activas || 0).toFixed(1)}%</span>{' '}porcentaje activas
                                </Typography>
                            </div>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Card 2: Tarjetas Inactivas */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderBottom: '3px solid rgb(143, 137, 136)' }}>
                        <CardContent className='flex flex-col gap-5'>
                            <div className='flex items-center gap-3'>
                                <CustomAvatar variant='rounded' skin='light' size={42} color='secondary'>
                                    <i className='tabler-credit-card-off text-[24px]' />
                                </CustomAvatar>
                                <Typography variant='h4' className='font-semibold'>
                                    {(cards?.tarjetasInactivasBalance || 0).toLocaleString('es-DO')}
                                </Typography>
                            </div>
                            <div className='flex flex-col gap-1'>
                                <Typography variant='body1' className='font-medium'>Tarjetas Inactivas</Typography>
                                <Typography variant='body2'>
                                    <span className='font-bold'>+{(cards?.porcentaje_tarjetas_inactivas || 0).toFixed(1)}%</span>{' '}porcentaje inactivas
                                </Typography>
                            </div>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Card 3: Balance para recarga */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent className='flex flex-col gap-1'>
                            <div className='flex items-center justify-between'>
                                <Typography variant='body1' className='font-medium'>Balance para recarga</Typography>
                                <CustomAvatar variant='rounded' skin='light' size={42} color='info'>
                                    <i className='tabler-recharging text-[24px]' />
                                </CustomAvatar>
                            </div>
                            <div className='flex flex-col gap-1'>
                                <Typography variant='h4' className='font-semibold'>
                                    RD${(cards?.total_prepago || 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </Typography>
                                <Typography color='text.disabled' variant='body2'>Total disponible</Typography>
                            </div>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Card 4: Balance para tarjetas */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent className='flex flex-col gap-1'>
                            <div className='flex items-center justify-between'>
                                <Typography variant='body1' className='font-medium'>Balance para tarjetas</Typography>
                                <CustomAvatar variant='rounded' skin='light' size={42} color='success'>
                                    <i className='tabler-coin text-[24px]' />
                                </CustomAvatar>
                            </div>
                            <div className='flex flex-col gap-1'>
                                <Typography variant='h4' className='font-semibold'>
                                    RD${(cards?.totalTarjetas || 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </Typography>
                                <Typography color='text.disabled' variant='body2'>Total disponible</Typography>
                            </div>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </>
    )
}

export default TarjetaCards