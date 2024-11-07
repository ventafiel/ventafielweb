'use client'
import { Grid } from '@mui/material'
import React, { useEffect, useState } from 'react'

import CardStatsVertical from '../card-statistics/Vertical'
import LineAreaDailySalesChart2 from '../GiftCard/LineAreaDailySalesChart'
import ChartReviewCRM from './ChartReviewCRM'
import { GetCards } from '@/libs/CRMApi/CardsRequest'
import { GetProspectsCards } from '@/libs/CRMApi/ProspectosRequestApi'
import { useDataSeller } from '@/store/datafilterStore'

interface Prospect {
  prospectosqty: number;
}



function CardsCrm() {
  const { SellerId, plantype } = useDataSeller();

  const valor = JSON.parse(localStorage.getItem('Values')!)

  type DataCardsRequest = {
    prospectCount: number;
    prospectAmount: number;
    commissionAmount: number;
  }


  // const series = { data: [300, 150, 120, 400, 250, 200, 180, 130, 110, 160, 170, 140, 190, 210, 220, 230, 240, 260, 270, 280, 290, 300, 310, 320, 330, 340, 350, 360, 370, 380] };
  // const seriesP = { data: [104, 75, 95, 37] }
  const [, setSeriesProspectos] = useState<number[]>(Array(4).fill(0))
  const [localsales, Setsales] = useState<number[]>(Array(12).fill(0))
  const [, SetCommision] = useState({ balanceTotal: 0, porcentage: 0 })
  const [, SetcommisionByUsers] = useState([])
  const [totalDisplay, SetTotalDisplay] = useState(0)
  const [, SetAvgProsp] = useState(0)


  const [dataCards, setDataCards] = useState<DataCardsRequest[]>([{
    prospectCount: 0,
    prospectAmount: 0,
    commissionAmount: 0
  }]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'DOP'
    }).format(value)
  }

  const param = {
    companyCode: valor.companycode,
    pageNumber: 1,
    typePlan: plantype,
    sellerId: SellerId
  };

  useEffect(() => {

    const param = {
      companyCode: valor.companycode,
      pageNumber: 1,
      typePlan: plantype,
      sellerId: SellerId
    };
    getdatoscards(param)

  }, [plantype, SellerId])



  const getdatoscards = (param: any) => {
    GetProspectsCards(param).then((resp) => {

      setDataCards(resp)
    })
  }
  useEffect(() => {
    getdatoscards(param)

  }, [])





  useEffect(() => {

    GetCards({ vendorCode: valor.sellerId, year: 2024 })
      .then((result: any) => {
        const { prospects, sales, commisionProjected, commisionByUsers
        } = result;

        if (sales) {
          // console.info(sales)
          Setsales(sales)

          //Setsales(prev => { return { ...prev, data: sales } });
          //console.info('local value', localsales)

          const _totalDisplay = sales.reduce((prev: number, current: number) => {
            return prev + current;
          })

          const formattedTotalDisplay = _totalDisplay.toLocaleString('es-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });

          SetTotalDisplay(formattedTotalDisplay);


        }

        if (commisionProjected) {
          SetCommision(commisionProjected)
        }

        if (commisionByUsers) {
          SetcommisionByUsers(commisionByUsers);
        }

        // console.log(result)

        if (prospects) {
          setSeriesProspectos(prospects.map((_c: Prospect) => (
            _c.prospectosqty
          )))
        }

        const _totalDisplay = prospects.reduce((prev: number, current: { prospectosqty: number }) => {
          return prev + current.prospectosqty;
        }, 0)

        const average = prospects.length > 0 ? _totalDisplay / prospects.length : 0;


        SetAvgProsp(Number(average.toFixed(2) ?? 0));


      })
      .catch(error => {
        console.info('Error al obtener los prospectos:', error)
      })
  }, [valor.sellerId])





  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          {/* <DistributedBarChartOrder
            title={'Prospectos'}
            subheader={'Ultima Semana'}
            Porcertanje={String(avgPros) + '%'}
            actionSelectedColor={'#B0BEC5'}
            series={[{ data: seriesProspectos }]}
            Total=''
          ></DistributedBarChartOrder> */}
          <CardStatsVertical
            stats={String(formatCurrency(dataCards[0].prospectAmount))}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            title={'Prospectos'}
            subtitle={''}
            avatarSkin='light'
            chipColor='error'
            chipText={String(dataCards[0].prospectCount)}
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaDailySalesChart2
            title={'Ventas'}
            Subtitulo={'Ultimo Mes'}
            total={totalDisplay}
            series={[{ data: localsales }]}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            stats={'1.28k'}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            title={'Comisiones Cobradas'}
            subtitle={'Ultima Semana'}
            avatarSkin='light'
            chipColor='error'
            chipText={'-12.2%'}
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            title={'Proyeccion Comisiones'}
            subtitle={'Ultima Semana'}
            stats={String(formatCurrency(dataCards[0].commissionAmount))}

            // stats={'$' + (commision.balanceTotal ? commision.balanceTotal.toLocaleString('en-US', {
            //   minimumFractionDigits: 2,
            //   maximumFractionDigits: 2,
            // }) : '0.00')}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText=''
            // chipText={'$' + (commision.porcentage.toFixed(2) ? commision.porcentage.toLocaleString('en-US', {
            //   minimumFractionDigits: 2,
            //   maximumFractionDigits: 2,
            // }) : '0.00')}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartReviewCRM />
          {/* <CardStatsVertical
            title={''}
            subtitle={''}
            stats={''}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={''}
            chipColor='error'
            chipVariant='tonal'
          /> */}
        </Grid>


      </Grid>
    </div>
  )
}

export default CardsCrm
