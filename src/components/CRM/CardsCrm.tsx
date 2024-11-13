'use client'
import { Grid } from '@mui/material'
import React, { useEffect, useState } from 'react'

import { GetCards } from '@/libs/CRMApi/CardsRequest'
import { GetCommisionUsingProspect, GetProspectsCards } from '@/libs/CRMApi/ProspectosRequestApi'
import { useDataSeller } from '@/store/datafilterStore'
import ProspectosAmount from './ProspectosAmount'
import CardStatsVertical from '../card-statistics/Vertical'
import { DataSupSellerState } from '@/store/datafiltroStoreSupVen';
import Overview from './Overview'

interface Prospect {
  prospectosqty: number;
}



function CardsCrm() {
  const { SellerId, plantype } = useDataSeller();
  const { SupSellerId } = DataSupSellerState();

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



  const [, setSeriesProspectos] = useState<number[]>(Array(4).fill(0))
  const [, Setsales] = useState<number[]>(Array(12).fill(0))
  const [, SetCommision] = useState({ balanceTotal: 0, porcentage: 0 })
  const [, SetcommisionByUsers] = useState([])
  const [, SetTotalDisplay] = useState(0)
  const [, SetAvgProsp] = useState(0)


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
    VendorCode: valor.sellerId,
    VendorCodeTo: valor.sellerId,
  };

  const paramnewcardsSup = {
    VendorCodeTo: valor.sellerId,
    VendorCode: 0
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

  const MethodCommisionUsingProspect = (param: any) => {
    GetCommisionUsingProspect(param).then((resp) => {
      const totalCommision = resp.implementacionCommision + resp.transaccionCommision + resp.usuarioApCommision;

      setnewdataCards({
        ...resp,
        totalCommision
      });
    });
  }

  const MethodCommisionUsingProspectSup = (param: any) => {

    GetCommisionUsingProspect(param).then((resp) => {
      const totalCommision = resp.implementacionCommision + resp.transaccionCommision + resp.usuarioApCommision;

      setnewdataCardSupervisor({
        ...resp,
        totalCommision
      });
    });
  }


  // const MethodCommisionUsingProspectSup = (param: any) => {
  //   GetCommisionUsingProspect(param).then((resp) => {

  //     setnewdataCardSupervisor(resp)
  //   })
  // }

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


    const paramnewcardsSup = {
      VendorCode: SupSellerId,
      VendorCodeTo: SellerId
    };

    MethodCommisionUsingProspectSup(paramnewcardsSup)

  }, [SellerId])

  useEffect(() => {

    const paramnewcards = {
      VendorCode: Number(SupSellerId),
      VendorCodeTo: SupSellerId,
    };

    MethodCommisionUsingProspect(paramnewcards)

    const paramnewcardsSup = {
      VendorCode: SupSellerId,
      VendorCodeTo: 0
    };

    MethodCommisionUsingProspectSup(paramnewcardsSup)

  }, [SupSellerId])



  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={6}>
          <Overview
            title='Mis Comisiones de ventas Proyectadas'
            FirtsAmount={String(formatCurrency(newdataCards.implementacionCommision))}
            FirtsTitle='Implementacion'
            SecondAmount={String(formatCurrency(newdataCards.usuarioApCommision))}
            SecondTitle='Usuarios App'
            ThirdAmount={String(formatCurrency(newdataCards.transaccionCommision))}
            ThirdTitle='5% Transacciones'
            TotalAmount={String(formatCurrency(newdataCards.totalCommision))}
          />


        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={6}>
          <Overview
            title='Mis Comisiones por Supervision Proyectadas'
            FirtsAmount={String(formatCurrency(newdataCardSupervisor.implementacionCommision))}
            FirtsTitle='Implementacion'
            SecondAmount={String(formatCurrency(newdataCardSupervisor.usuarioApCommision))}
            SecondTitle='Usuarios App'
            ThirdAmount={String(formatCurrency(newdataCardSupervisor.transaccionCommision))}
            ThirdTitle='5% Transacciones'
            TotalAmount={String(formatCurrency(newdataCardSupervisor.totalCommision))}
          />

        </Grid>


        <Grid item xs={12} sm={6} md={4} lg={3.5}>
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




      </Grid>
    </div>
  )
}

export default CardsCrm
