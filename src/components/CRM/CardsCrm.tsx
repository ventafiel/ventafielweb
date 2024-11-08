'use client'
import { Grid } from '@mui/material'
import React, { useEffect, useState } from 'react'

import { GetCards } from '@/libs/CRMApi/CardsRequest'
import { GetCommisionUsingProspect, GetProspectsCards } from '@/libs/CRMApi/ProspectosRequestApi'
import { useDataSeller } from '@/store/datafilterStore'
import ProspectosAmount from './ProspectosAmount'
import SalesPersonCardPro from './SalesPersonCardPro'
import CardStatsVertical from '../card-statistics/Vertical'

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
  type NewDataCardsRequest = {
    implementacionCommision: number;
    transaccionCommision: number;
    usuarioApCommision: number;
    totalCommision: number;
  }


  // const series = { data: [300, 150, 120, 400, 250, 200, 180, 130, 110, 160, 170, 140, 190, 210, 220, 230, 240, 260, 270, 280, 290, 300, 310, 320, 330, 340, 350, 360, 370, 380] };
  // const seriesP = { data: [104, 75, 95, 37] }
  const [, setSeriesProspectos] = useState<number[]>(Array(4).fill(0))
  const [, Setsales] = useState<number[]>(Array(12).fill(0))
  const [, SetCommision] = useState({ balanceTotal: 0, porcentage: 0 })
  const [, SetcommisionByUsers] = useState([])
  const [, SetTotalDisplay] = useState(0)
  const [, SetAvgProsp] = useState(0)
  const [update] = useAtom(updateCards)


  const [dataCards, setDataCards] = useState<DataCardsRequest[]>([{
    prospectCount: 0,
    prospectAmount: 0,
    commissionAmount: 0
  }]);


  const [newdataCards, setnewdataCards] = useState<NewDataCardsRequest>({
    implementacionCommision: 0,
    transaccionCommision: 0,
    usuarioApCommision: 0,
    totalCommision: 0
  });

  const [newdataCardSupervisor, setnewdataCardSupervisor] = useState<NewDataCardsRequest>({
    implementacionCommision: 0,
    transaccionCommision: 0,
    usuarioApCommision: 0,
    totalCommision: 0
  });

  const formatCurrency = (value: number) => {
    const formattedValue = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      currencyDisplay: 'narrowSymbol'
    }).format(value);

    return `US ${formattedValue.replace(/\s?US\$|\s?\$$/, '').trim()}`;
  };

  const param = {
    companyCode: valor.companycode,
    pageNumber: 1,
    typePlan: plantype,
    sellerId: SellerId
  };

  const paramnewcards = {
    VendorCode: SellerId == 'todos' ? valor.sellerId : SellerId,
    VendorCodeTo: 0,
  };

  const paramnewcardsSup = {
    VendorCodeTo: valor.sellerId,
    VendorCode: valor.sellerId
  };

  useEffect(() => {

    const param = {
      companyCode: valor.companycode,
      pageNumber: 1,
      typePlan: plantype,
      sellerId: SellerId
    };

    getdatoscards(param)

  }, [plantype, SellerId, update])



  const getdatoscards = (param: any) => {
    GetProspectsCards(param).then((resp) => {

      setDataCards(resp)
    })
  }

  const MethodCommisionUsingProspect = (param: any) => {

    GetCommisionUsingProspect(param).then((resp) => {
      setnewdataCards(resp)

      // setDataCards(resp)
    })
  }



  const MethodCommisionUsingProspectSup = (param: any) => {
    GetCommisionUsingProspect(param).then((resp) => {

      setnewdataCardSupervisor(resp)
    })
  }

  useEffect(() => {

    getdatoscards(param)
    MethodCommisionUsingProspect(paramnewcards)
    MethodCommisionUsingProspectSup(paramnewcardsSup)

  }, [])





  useEffect(() => {

    GetCards({ vendorCode: valor.sellerId, year: 2024 })
      .then((result: any) => {
        const { prospects, sales, commisionProjected, commisionByUsers
        } = result;

        if (sales) {

          Setsales(sales)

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


  useEffect(() => {

    const paramnewcards = {
      VendorCode: Number(SellerId) == 0 ? valor.sellerId : SellerId,
      VendorCodeTo: 0,
    };

    MethodCommisionUsingProspect(paramnewcards)



  }, [SellerId])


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
          <ProspectosAmount
            stats={String(formatCurrency(dataCards[0].prospectAmount))}
            avatarColor='error'
            avatarIcon='tabler-currency-dollar'
            title={'Prospectos'}
            subtitle={''}
            avatarSkin='light'
            chipColor='error'
            chipText={String(dataCards[0].prospectCount)}
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3.5}>
          <SalesPersonCardPro
            DatosTransacciones={String(formatCurrency(newdataCardSupervisor.transaccionCommision))}
            DatosUsuariosApp={String(formatCurrency(newdataCardSupervisor.usuarioApCommision))}
            DatosImplementacion={String(formatCurrency(newdataCardSupervisor.implementacionCommision))}
            avatarColor='info'
            avatarIcon='tabler-wallet'
            title={'Proyeccion de Supervisor'}
            subtitle={''}
            avatarSkin='light'
            chipColor='primary'
            chipText={String(dataCards[0].prospectCount)}
            chipVariant='tonal'
            total={String(formatCurrency(newdataCardSupervisor.totalCommision))}

          />

        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3.5}>
          <SalesPersonCardPro
            DatosTransacciones={String(formatCurrency(newdataCards.transaccionCommision))}
            DatosUsuariosApp={String(formatCurrency(newdataCards.usuarioApCommision))}
            DatosImplementacion={String(formatCurrency(newdataCards.implementacionCommision))}
            avatarColor='primary'
            avatarIcon='tabler-wallet'
            title={'Proyeccion de Vendedores'}
            subtitle={''}
            avatarSkin='light'
            chipColor='error'
            chipText={String(dataCards[0].prospectCount)}
            chipVariant='tonal'
            total={String(formatCurrency(newdataCards.totalCommision))}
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

        {/* <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            title={'Proyeccion Comisiones'}
            subtitle={'Ultima Semana'}
            stats={String(formatCurrency(dataCards[0].commissionAmount))}

            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText=''
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid> */}
        {/* 
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartReviewCRM />
 
        </Grid> */}


      </Grid>
    </div>
  )
}

export default CardsCrm
