'use client'
import ActiveProjects from '@/components/CRM/Dashboard/ActiveProjects'
import DistributedBarChartOrder from '@/components/CRM/Dashboard/DistributedBarChartOrder'
import EarningReportsWithTabs from '@/components/CRM/Dashboard/EarningReportsWithTabs'
import LastTransaction from '@/components/CRM/Dashboard/LastTransaction'
import LineAreaYearlySalesChart from '@/components/CRM/Dashboard/LineAreaYearlySalesChart'
import ProjectStatus from '@/components/CRM/Dashboard/ProjectStatus'
import RadarSalesChart from '@/components/CRM/Dashboard/RadarSalesChart'
import SalesByCountries from '@/components/CRM/Dashboard/SalesByCountries'
import SupportTracker from '@/components/CRM/Dashboard/SupportTracker'
import SalesOverviewv2 from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import { formatNumber } from '@/utils/formatNumber'
import { getPercentage } from '@/utils/getPercentage'
import { Grid } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { GetPanel } from '@/libs/CreditcLine/Panel'
import { type ConsumosPanel, type BalancePanel, type ClientsPanel, type cxc_currentWeek, type cxc_lastWeek, type TarjetaTicketsPanel } from '@/types/apps/LineaDeCredito/Panel';

import type { SystemMode } from '@/@core/types'

const PanelCards = ({ serverMode }: { serverMode: SystemMode }) => {

    const valor = JSON.parse(localStorage.getItem('Values')!)

    //cxc
    const [cxc_currentWeek, setCxcCurrentWeek] = useState<cxc_currentWeek[]>([])
    const [cxc_lastWeek, setCxcLastWeek] = useState<cxc_lastWeek[]>([])
    const [cxc, setCxC] = useState<number>(0)

    //clients
    const [clientsCy, setClientsCy] = useState<ClientsPanel[]>([])
    const [clientsLy, setClientsLy] = useState<ClientsPanel[]>([])
    const [clients, setClients] = useState<number>(0)

    //tarjetas
    const [tarjetasCw, setTarjetasCw] = useState<TarjetaTicketsPanel[]>([])
    const [tarjetas, setTarjetas] = useState<number>(0)

    //tickets
    const [ticketsCw, setTicketsCw] = useState<TarjetaTicketsPanel[]>([])
    const [tickets, setTickets] = useState<number>(0)

    //Balance
    const [balance, setBalance] = useState<BalancePanel>({
        balance: 0,
        total_credito: 0,
        total_prepago: 0
    })

    //Consumos
    const [consumos, setConsumos] = useState<ConsumosPanel[]>([{
        mes: 0,
        total_credito: 0,
        total_prepago: 0
    }])

    const [consumoC, setConsumoC] = useState<number[]>([])
    const [consumoP, setConsumoP] = useState<number[]>([])

    //Tickets
    const [tConsumidos, setTConsumidos] = useState<number>(0)
    const [tInactivos, setInactivos] = useState<number>(0)
    const [tActivos, setTactivos] = useState<number>(0)
    const [tTotal, setTtotal] = useState<number>(0)

    //nuevos clientes
    const [newClientesLy, setNewClientesLy] = useState<ClientsPanel[]>([])
    const [newClientesCy, setNewClientesCy] = useState<ClientsPanel[]>([])
    const [newClients, setNewClients] = useState<number>(0)

    const getData = async () => {
        //data
        const res = await GetPanel({ empresaid: valor.empresaId, rnc: valor.rnc, clienteid: valor.clienteId });

        //cxc
        setCxcCurrentWeek(res.cxc_cw as cxc_currentWeek[]);
        const cxc_lw = res.cxc_lw as cxc_lastWeek[]

        setCxcLastWeek(cxc_lw);
        setCxC(cxc_lw.reduce((acc, i) => i.valor + acc, 0) || 0)

        //clients
        const cl_ly = res.clients_lastYear as ClientsPanel[]

        setClientsLy(cl_ly)
        setClientsCy(res.clients_currentYear as ClientsPanel[])
        setClients(cl_ly.reduce((acc, i) => i.valor + acc, 0) || 0)

        //tarjetas
        const tj_lw = res.tarjetas_lastWeek as TarjetaTicketsPanel[]

        setTarjetasCw(res.tarjetas_currentWeek as TarjetaTicketsPanel[])
        setTarjetas(tj_lw.reduce((acc, i) => i.valor + acc, 0) || 0)

        //tickets AC
        const tck_lw = res.tickets_lastWeek as TarjetaTicketsPanel[]

        setTicketsCw(res.tickets_currentWeek as TarjetaTicketsPanel[])
        setTickets(tck_lw.reduce((acc, i) => i.valor + acc, 0) || 0)

        //balance
        setBalance(res.balance as BalancePanel)

        //consumos
        setConsumos(res.consumos as ConsumosPanel[])

        //ticket
        setTConsumidos(res.tConsumidos)
        setTactivos(res.tActivos)
        setInactivos(res.tInactivos)
        setTtotal(res.tTotal)

        //nuevos clientes
        const ncli = res.newClientsLy as ClientsPanel[]

        setClientsCy(res.newClientsCy as ClientsPanel[])
        setNewClients(tck_lw.reduce((acc, i) => i.valor + acc, 0) || 0)
        setClientsCy(res.clients_currentYear as ClientsPanel[])
    }


    useEffect(() => {
        getData();
    }, [])


    function getMonto(list: any[], property: keyof any, search: number): number {
        return list.find(m => m[property] === search)?.valor ?? 0
    }

    function getPercentagePanel(current: any[], last: number) {
        const currentV = current?.reduce((acc, i) => i.valor + acc, 0)
        let res = 0

        if (last != 0) res = Math.round((currentV / last) * 100)

        if (isNaN(res)) res = 0

        return (res > 0 ? `+${res}` : `-${res}`)
    }

    function getCreditoPrepago(list: ConsumosPanel[], property: keyof ConsumosPanel, search: number, tipo: string): number {
        if (tipo == 'c') {
            return list?.find(m => m[property] === search)?.total_credito ?? 0
        } else {
            return list?.find(m => m[property] === search)?.total_prepago ?? 0
        }
    }

    useEffect(() => {
        setConsumoP([...Array(6)].map((_, i) => getCreditoPrepago(consumos, 'mes', i + 1, 'p')))
        setConsumoC([...Array(6)].map((_, i) => getCreditoPrepago(consumos, 'mes', i + 1, 'c')))
    }, [consumos])

    return (
        <>
            <Grid container spacing={6}>
                {/*Cxc*/}
                <Grid item xs={12} sm={6} md={4} lg={2}>
                    <DistributedBarChartOrder
                        title='CxC'
                        subheader='Última semana'
                        value={formatNumber(cxc)}
                        percentage={String(getPercentagePanel(cxc_currentWeek, cxc)) + '%'}
                        series={[{ data: [...Array(7)].map((_, i) => getMonto(cxc_lastWeek, 'cxc_lastWeekDay', i + 1)) }]}
                    />
                </Grid>
                {/*Clientes*/}
                <Grid item xs={12} sm={6} md={4} lg={2}>
                    <LineAreaYearlySalesChart
                        title='Clientes'
                        subheader='Último año'
                        value={formatNumber(clients)}
                        percentage={String(getPercentagePanel(clientsCy, clients)) + '%'}
                        series={[{ data: [...Array(12)].map((_, i) => getMonto(clientsLy, 'mes', i + 1)) }]}
                    />
                </Grid>
                {/*Tarjetas*/}
                <Grid item xs={12} sm={6} md={4} lg={2}>
                    <CardStatsVertical
                        title='Tarjetas'
                        subtitle='Última semana'
                        stats={String(formatNumber(tarjetas))}
                        avatarColor='error'
                        avatarIcon='tabler-credit-card'
                        avatarSkin='light'
                        avatarSize={44}
                        avatarIconSize={28}
                        chipText={String(getPercentagePanel(tarjetasCw, tarjetas)) + '%'}
                        chipColor='error'
                        chipVariant='tonal'
                    />
                </Grid>
                {/*Tickets AC*/}
                <Grid item xs={12} sm={6} md={4} lg={2}>
                    <CardStatsVertical
                        title='Tickets AC'
                        subtitle='Última semana'
                        stats={String(formatNumber(tarjetas))}
                        avatarColor='success'
                        avatarIcon='tabler-currency-dollar'
                        avatarSkin='light'
                        avatarSize={44}
                        avatarIconSize={28}
                        chipText={String(getPercentagePanel(ticketsCw, tickets)) + '%'}
                        chipColor='success'
                        chipVariant='tonal'
                    />
                </Grid>
                {/*Total prepago/credito*/}
                <Grid item xs={12} md={8} lg={4}>
                    <SalesOverviewv2
                        Total={formatNumber(balance.balance)}
                        title={'Total Disponible'}
                        title1v={'Disponible Prepago'}
                        title2v={'Disponible Credito'}

                        //letras pequenas
                        SubStotal={String(balance.total_credito)}
                        SubVtotal={String(balance.total_prepago)}

                        //Porcentajes
                        porcertaje=''
                        SubSporcertaje={`${getPercentage(Number(balance.total_prepago), Number(balance.total_credito)).firstNumber}%`}
                        SubVporcertaje={`${getPercentage(Number(balance.total_credito), Number(balance.total_prepago)).firstNumber}%`}
                        valor={getPercentage(Number(balance.total_credito), Number(balance.total_prepago)).higher}
                    />
                </Grid>
                {/*Reporte*/}
                <Grid item xs={12} lg={8}>
                    <EarningReportsWithTabs serverMode={serverMode} />
                </Grid>
                {/*Consumos*/}
                <Grid item xs={12} md={6} lg={4}>
                    <RadarSalesChart
                        title='Consumos'
                        subheader='Últimos 6 meses'
                        serverMode={serverMode}
                        labels={['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio']}
                        series={[
                            { name: 'Credito', data: consumoC },
                            { name: 'Prepago', data: consumoP }
                        ]}
                    />
                </Grid>
                {/*Ventas por sucursal*/}
                <Grid item xs={12} md={6} lg={4}>
                    <SalesByCountries />
                </Grid>
                {/*Nuevos Clientes*/}
                <Grid item xs={12} md={6} lg={4}>
                    <ProjectStatus
                        series={[{ data: [...Array(12)].map((_, i) => getMonto(clientsLy, 'mes', i + 1)) }]}
                        subheader=''
                        total={formatNumber(clients)}
                        title='Nuevos Clientes'
                        percentage=''
                    />
                </Grid>
                {/*Ventas por cliente*/}
                <Grid item xs={12} md={6} lg={4}>
                    <ActiveProjects />
                </Grid>
                {/*Ultimos cobros*/}
                <Grid item xs={12} md={6}>
                    <LastTransaction serverMode={serverMode} />
                </Grid>
                {/*Tickets*/}
                <Grid item xs={12} md={6} lg={4}>
                    <SupportTracker
                        serverMode={serverMode}
                        headertitle='Tickets'
                        title='Total Tickets'
                        subheader='Últimos 7 días'
                        total={String(formatNumber(tTotal))}
                        series={[
                            (tTotal != 0) ? ((tConsumidos - tTotal) / tTotal) * 100 : 0
                        ]}
                        percentageTitle='Consumidos'
                        data={[
                            {
                                title: 'Activos',
                                subtitle: String(formatNumber(tActivos)),
                                avatarColor: 'primary',
                                avatarIcon: 'tabler-ticket'
                            },
                            {
                                title: 'Consumidos',
                                subtitle: String(formatNumber(tConsumidos)),
                                avatarColor: 'info',
                                avatarIcon: 'tabler-check'
                            },
                            {
                                title: 'Inactivos',
                                subtitle: String(formatNumber(tInactivos)),
                                avatarColor: 'warning',
                                avatarIcon: 'tabler-clock'
                            }
                        ]}
                    />

                </Grid>

            </Grid>
        </>
    )
}

export default PanelCards
