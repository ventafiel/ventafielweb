'use client'

import SubscribersOrders from '@/components/MyCompanyComponets/SubscribersOrders'
import SalesOverviewv2 from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import { ReporteTarjetasCards } from '@/libs/CreditcLine/Cliente/Tarjeta'
import { formatNumber } from '@/utils/formatNumber'
import { getPercentage } from '@/utils/getPercentage'
import { Grid } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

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
    const params = useParams()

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

            setDataCard(res)
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        getCards()
    }, [])



    return (
        <>
            <Grid container spacing={3}>
                <Grid item xs={6} sm={4} md={4}>
                    <SalesOverviewv2
                        altura={'288px'}

                        Total={formatNumber(cards.total)}
                        title={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.TotalDisponible}
                        title1v={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.DisponiblePrepago}
                        title2v={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.DisponibleCredito}

                        //letras pequenas
                        SubStotal={String(cards.total_credito)}
                        SubVtotal={String(cards.total_prepago)}

                        //Porcentajes
                        porcertaje=''
                        SubSporcertaje={`${getPercentage(Number(cards.total_prepago), Number(cards.total_credito)).firstNumber || 0}%`}
                        SubVporcertaje={`${getPercentage(Number(cards.total_credito), Number(cards.total_prepago)).firstNumber || 0}%`}
                        valor={getPercentage(Number(cards.total_credito), Number(cards.total_prepago)).higher}
                    />
                </Grid>

                <Grid item xs={6} sm={4} md={4}>
                    <SubscribersOrders
                        data={
                            [{
                                progress: 85,
                                chipText: `${(cards.cxcTotal > 0 ? '+' : '-') + String(formatNumber(cards.cxcTotal))}`,
                                chipColor: 'success',
                                title: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.CuentasPorPagar,
                                subtitle: ''
                            },
                            {
                                progress: 65,
                                chipText: `${(cards.limiteCredito > 0 ? '+' : '-') + String(formatNumber(cards.limiteCredito))}`,
                                chipColor: 'success',
                                progressColor: 'info',
                                title: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.LimiteCredito,
                                subtitle: ''
                            }]
                        }
                    />
                </Grid>

                <Grid item xs={6} sm={4} md={4}>
                    <SalesOverviewv2
                        altura={'288px'}

                        Total={formatNumber(cards.totalTarjetas)}
                        title={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.BalanceEnTarjetas}
                        title1v={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.Activas}
                        title2v={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.cards.Inactivas}

                        //letras pequenas
                        SubStotal={String(cards.tarjetasInactivasBalance)}
                        SubVtotal={String(cards.tarjetasActivasBalance)}

                        //Porcentajes
                        porcertaje=''
                        SubSporcertaje={`${getPercentage(Number(cards.tarjetasInactivasBalance), Number(cards.tarjetasActivasBalance)).firstNumber || 0}%`}
                        SubVporcertaje={`${getPercentage(Number(cards.tarjetasActivasBalance), Number(cards.tarjetasInactivasBalance)).firstNumber || 0}%`}
                        valor={getPercentage(Number(cards.tarjetasActivasBalance), Number(cards.tarjetasInactivasBalance)).higher}
                    />
                </Grid>

            </Grid>
        </>
    )
}

export default TarjetaCards
