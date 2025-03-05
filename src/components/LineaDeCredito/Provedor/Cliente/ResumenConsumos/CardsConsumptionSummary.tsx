
import * as React from 'react';
import { useEffect, useState } from 'react'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid, CircularProgress/*, Grid */ } from '@mui/material'


// import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
// import { GetAllClients, GetAllCardsClients, CountBeneficiarios } from '@/libs/GiftCardApi/ClientesRequest'
// import type { CustomersCardType } from '@/types/apps/GiftCard/Customers'
// import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
// import TableCustomers from '@/components/GiftCard/TableCustomers'
// import { useEffect, useState } from 'react'
// import { TraduccionPages } from '@/utils/TraduccionPages'
// import { useParams } from 'next/navigation'

// import { useTour } from '@reactour/tour'
import { getResumenConsumoCards } from '@/libs/CreditcLine/CreditLineCards'
import SalesOverviewv2 from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import { useAtom } from 'jotai';
import { FromDateAtom } from './ConsumptionSummaryAtoms';

type totalByMonthsTypes = {
    months: string
    total: number
    count: number
}


const CardsConsumptionSummary = () => {
    const UserInfo = JSON.parse(localStorage.getItem('Userinfo')!)

    const theme = useTheme()
    const months = ['January', 'February, March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    const [TotalByMonths, setTotalByMonths] = useState<number[]>([])
    const [AllITBIByMonths, setAllITBIByMonths] = useState<number[]>([])
    const [AllProductsByMonths, setAllProductsByMonths] = useState<number[]>([])
    const [Total, setTotal] = useState<number>(0)
    const [TotalSummed, setTotalSummed] = useState<number>(0)
    const [ITBIsSummed, setITBIsSummed] = useState<number>(0)
    const [TotalProducts, setTotalProducts] = useState<number>(0)
    const [PrepaidPercentage, setPrepaidPercentage] = useState<number>(0)
    const [CreditPercentage, setCreditPercentage] = useState<number>(0)
    const [TotalCredit, setTotalCredit] = useState<number>(0)
    const [TotalPrepaid, setTotalPrepaid] = useState<number>(0)

    // const [TotalITBIs, setTotalIITBIs] = useState<number>(0)
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [DesdeFilter] = useAtom(FromDateAtom);


    useEffect(() => {
        GetConsumosCards()
    }, [])

    useEffect(() => {
        GetConsumosCards()
    }, [DesdeFilter])

    const GetConsumosCards = async () => {
        setIsLoading(true)

        const params = {
            RNC: UserInfo.rnc,
            YEAR: DesdeFilter?.year() // (new Date()).getFullYear() 

        }

        await getResumenConsumoCards(params).then((resp) => {

            AddTotal(resp.total)

            // AddTotalITBIs(resp.itbis)
            OrderTotalsByMonths(resp.totalByMonths)
            SumAllTotalsByMonths(resp.totalByMonths)
            OrderITBIsByMonths(resp.itbisByMonths)
            SumAllITBIsByMonths(resp.itbisByMonths)
            OrderProductsByMonths(resp.productosCountByMonths)
            SumAllProducts(resp.productosCountByMonths)
            AddPrepaidPercentage(resp.porcentaje_prepago)
            AddPrepaidTotal(resp.total_prepago)
            AddCreditPercentage(resp.porcentaje_credito)
            AddCreditTotal(resp.total_credito)
            setIsLoading(false)
        }).catch((error: any) => {
            console.error('Error: ', error)
            setIsLoading(false)
        })
    }

    const AddTotal = (total: number = 0) => {
        setTotal(total)
    }

    // const AddTotalITBIs = (total: number = 0) => {
    //     setTotalIITBIs(total)
    // }

    const OrderTotalsByMonths = (totalByMonths: totalByMonthsTypes[]) => {
        const total: number[] = []

        months.forEach(month => {
            totalByMonths.some(tbm => tbm.months === month) ?
                total.push(totalByMonths.filter(tbm => tbm.months === month).map(tbm => tbm.total)[0])
                : total.push(0)

        })
        setTotalByMonths(total)
    }

    const OrderITBIsByMonths = (ITBIByMonths: totalByMonthsTypes[]) => {
        const total: number[] = []

        months.forEach(month => {
            ITBIByMonths.some(tbm => tbm.months === month) ?
                total.push(ITBIByMonths.filter(tbm => tbm.months === month).map(tbm => tbm.total)[0])
                : total.push(0)

        })
        setAllITBIByMonths(total)
    }

    const OrderProductsByMonths = (ProductsByMonths: totalByMonthsTypes[]) => {
        const total: number[] = []

        months.forEach(month => {
            ProductsByMonths.some(tbm => tbm.months === month) ?
                total.push(ProductsByMonths.filter(tbm => tbm.months === month).map(tbm => tbm.count)[0])
                : total.push(0)

        })
        setAllProductsByMonths(total)
    }

    function SumAllProducts(ProductsByMonths: totalByMonthsTypes[]) {
        const sumOfProducts = ProductsByMonths.reduce((n, { count }) => n + count, 0)

        setTotalProducts(sumOfProducts)
    }

    function SumAllTotalsByMonths(totalsByMonths: totalByMonthsTypes[]) {
        const sumOfProducts = totalsByMonths.reduce((n, { total }) => n + total, 0)

        setTotalSummed(sumOfProducts)
    }

    function SumAllITBIsByMonths(ITBIsByMonths: totalByMonthsTypes[]) {
        const sumOfProducts = ITBIsByMonths.reduce((n, { total }) => n + total, 0)

        setITBIsSummed(sumOfProducts)
    }

    function AddPrepaidPercentage(percentage: number) {
        setPrepaidPercentage(percentage)
    }

    function AddCreditPercentage(percentage: number) {
        setCreditPercentage(percentage)
    }

    function AddPrepaidTotal(total: number) {
        setTotalPrepaid(total)
    }

    function AddCreditTotal(total: number) {
        setTotalCredit(total)
    }



    return (
        <>
            <Grid container spacing={6} className='pb-10'>
                <Grid item xs={12} sm={6} md={4} lg={3}>
                    {(isLoading) ?
                        <CircularProgress disableShrink />
                        :


                        <LineAreaDailySalesChart
                            series={[{ data: TotalByMonths }]}
                            avatarIcon='tabler-shopping-cart'
                            title={'Total'/*TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ComprasAnual*/}
                            avatarColor={theme.palette.Slider.errorTrack}
                            Porcertanje={Number(TotalSummed.toFixed(2)) /*dataCards.estadosCard?.compraDelAnio?.reduce((sum, item) => sum + item.total, 0) ?? 0*/}
                            coloricon='error'
                            height={300}
                            noProcentaje={true}
                        ></LineAreaDailySalesChart>
                    }
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={3}>
                    {(isLoading) ?
                        <CircularProgress disableShrink />
                        :
                        <SalesOverviewv2
                            Total={'$' + Total.toFixed(2)}
                            title={'Balance'}
                            title1v={'Prepago'}
                            title2v={'Credito'}

                            //letras pequenas
                            SubStotal={TotalCredit.toFixed(2)}
                            SubVtotal={TotalPrepaid.toFixed(2)}

                            //Porcentajes
                            porcertaje=''
                            SubSporcertaje={'%' + CreditPercentage.toFixed(1)}
                            SubVporcertaje={'%' + PrepaidPercentage.toFixed(1)}
                            valor={PrepaidPercentage}
                        />
                    }
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={3}>
                    {(isLoading) ?
                        <CircularProgress disableShrink />
                        :
                        <LineAreaDailySalesChart
                            series={[{ data: AllITBIByMonths }]}
                            avatarIcon='tabler-premium-rights'
                            title={'Impuesto'/*TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ComprasAnual*/}
                            avatarColor={theme.palette.Slider.errorTrack}
                            Porcertanje={Number(ITBIsSummed.toFixed(2)) /*dataCards.estadosCard?.compraDelAnio?.reduce((sum, item) => sum + item.total, 0) ?? 0*/}
                            coloricon='error'
                            height={300}
                            noProcentaje={true}
                        ></LineAreaDailySalesChart>
                    }
                </Grid>
                <Grid item xs={12} sm={6} md={4} lg={3}>
                    {(isLoading) ?
                        <CircularProgress disableShrink />
                        :
                        <LineAreaDailySalesChart
                            series={[{ data: AllProductsByMonths }]}
                            avatarIcon='tabler-brand-producthunt'
                            title={'Productos' /*TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ComprasAnual*/}
                            avatarColor={theme.palette.Slider.successTrack}
                            Porcertanje={Number(TotalProducts.toFixed(2))  /*dataCards.estadosCard?.compraDelAnio?.reduce((sum, item) => sum + item.total, 0) ?? 0*/}
                            coloricon='success'
                            height={300}
                            noProcentaje={true}
                        ></LineAreaDailySalesChart>
                    }
                </Grid>
            </Grid>
        </>
    )
}

export default CardsConsumptionSummary;
