'use client'
import { Grid } from '@mui/material'
import React, { useEffect, useState } from 'react'

import { GetCards } from '@/libs/CRMApi/CardsRequest'
import { GetCommisionUsingProspect, GetProspectsCards, PropecsCardsSup } from '@/libs/CRMApi/ProspectosRequestApi'
import { useDataSeller } from '@/store/datafilterStore'
import { DataSupSellerState } from '@/store/datafiltroStoreSupVen';
import Overview from './Overview'
import OverviewSupSeller from './OverviewSupSeller'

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
    supervisorName?: string;
    supervisorImage?: string;
    sellerName?: string | null;
    sellerImage?: string | null;
    imagesGroup?: {
      id: number;
      name: string;
      avatarGroup: string[];
    }[];
  };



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

  const [dataCardsSup, setDataCardsSup] = useState<DataCardsRequest[]>([{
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
    totalCommision: 0,
    supervisorName: '',
    supervisorImage: '',
    sellerName: null,
    sellerImage: null,
    imagesGroup: [

      {
        id: 1,
        name: "Vendedor",
        avatarGroup: [
          ""
        ]
      }
    ],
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
    sellerId: valor.sellerId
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
      sellerId: SellerId == "0" ? SupSellerId : SellerId
    };

    if (SupSellerId == '0' || SupSellerId == 'todos') {

      getdatoscards(param)
    }

    if (SupSellerId != '0') {
      const param = {
        companyCode: valor.companycode,
        pageNumber: 1,
        typePlan: plantype,
        sellerId: SupSellerId
      };

      getdatoscards(param)

    }

  }, [plantype, SellerId])

  useEffect(() => {

    const param = {
      companyCode: valor.companycode,
      pageNumber: 1,
      typePlan: plantype,
      sellerId: SupSellerId == "todos" ? 0 : SupSellerId
    };

    const paramSup = {
      companyCode: valor.companycode,
      pageNumber: 1,
      typePlan: plantype,
      sellerId: SupSellerId == "todos" ? 0 : SupSellerId,
      IsSupervisor: true


    };

    restartdata()

    if (SellerId != valor.sellerId) {

      getdatoscardsSup(paramSup)

    }

    getdatoscards(param)

  }, [SupSellerId])



  const getdatoscards = (param: any) => {
    GetProspectsCards(param).then((resp) => {

      setDataCards(resp)
    })
  }



  const getdatoscardsSup = (param: any) => {
    PropecsCardsSup(param).then((resp) => {

      setDataCardsSup(resp)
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



  const restartdata = () => {
    setDataCardsSup([{
      prospectCount: 0,
      prospectAmount: 0,
      commissionAmount: 0
    }])
    setDataCards([{
      prospectCount: 0,
      prospectAmount: 0,
      commissionAmount: 0
    }])
  }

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


  const [isFirstRender, setIsFirstRender] = useState(true);
  const [isFirstRenderSup, setIsFirstRenderSup] = useState(true);

  useEffect(() => {

    if (!isFirstRender) {
      if (SellerId !== undefined) {

        const paramnewcardsSup = {
          VendorCode: SupSellerId == 'todos' ? SellerId : SupSellerId,
          VendorCodeTo: 0,
          IsSupervisor: true
        };

        const param = {
          companyCode: valor.companycode,
          pageNumber: 1,
          typePlan: plantype,
          sellerId: SellerId == "todos" || SellerId == "0" ? SupSellerId : SellerId,
          IsSupervisor: SupSellerId == "todos" ? true : false


        };

        MethodCommisionUsingProspectSup(paramnewcardsSup);

        restartdata()

        if (SupSellerId == '0' && SellerId == "todos" && valor.sellerId == 4) {

          getdatoscardsSup(param)
        } else {
          if (SupSellerId != '0' && (SupSellerId != SellerId) && valor.sellerId == 4) {
            getdatoscardsSup(param)

          }
          else {

            const param = {
              companyCode: valor.companycode,
              pageNumber: 1,
              typePlan: plantype,
              sellerId: SellerId == "todos" || SellerId == "0" ? SupSellerId : SellerId,
              IsSupervisor: SupSellerId != "todos" ? true : false


            };

            getdatoscardsSup(param)

          }
        }

      }
    } else {
      setIsFirstRender(false);
    }
  }, [SellerId]);


  useEffect(() => {
    if (!isFirstRender) {


      if (SellerId !== undefined && SupSellerId == '0') {

        const paramnewcards = {
          VendorCode: SellerId == 'todos' ? 0 : SellerId,
          VendorCodeTo: SellerId == 'todos' ? 0 : SellerId,
          IsSupervisor: false
        };

        MethodCommisionUsingProspect(paramnewcards);



      }
    } else {

      setIsFirstRender(false);
    }

    const paramnewcardsSup = {

      VendorCode: SupSellerId == 'todos' ? valor.sellerId : SupSellerId,
      VendorCodeTo: SellerId == 'todos' ? 0 : SellerId,
      IsSupervisor: true
    };

    MethodCommisionUsingProspectSup(paramnewcardsSup)
  }, [SellerId]);


  useEffect(() => {
    if (!isFirstRenderSup) {
      if (SellerId !== undefined) {
        const paramnewcards = {
          VendorCode: Number(SupSellerId),
          VendorCodeTo: SupSellerId,
        };

        MethodCommisionUsingProspect(paramnewcards)

        const paramnewcardsSup = {
          VendorCode: SupSellerId == 'todos' ? valor.sellerId : SupSellerId,
          VendorCodeTo: 0,
          IsSupervisor: true
        };

        MethodCommisionUsingProspectSup(paramnewcardsSup)
      }
    } else {
      setIsFirstRenderSup(false);
    }
  }, [SupSellerId])


  useEffect(() => {

    getdatoscards(param)
    restartdata()


    if (SellerId != valor.sellerId) {

      getdatoscardsSup(param)
    }

    MethodCommisionUsingProspect(paramnewcards)
    MethodCommisionUsingProspectSup(paramnewcardsSup)

  }, [])

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={6}>
          <Overview
            title='Comisiones Proyectadas '
            FirtsAmount={String(formatCurrency(newdataCards.implementacionCommision))}
            FirtsTitle='Implementacion'
            SecondAmount={String(formatCurrency(newdataCards.usuarioApCommision))}
            SecondTitle='4% Usuarios App'
            ThirdAmount={String(formatCurrency(newdataCards.transaccionCommision))}
            ThirdTitle='5% Trans. / Mensual'
            TotalAmount={String(formatCurrency(newdataCards.totalCommision))}
            secondtotal={`Prospectos: ${dataCards[0].prospectCount}`}
            ThirdtotalAmount={`Monto: ${String(formatCurrency(dataCards[0].prospectAmount))}`}
            datasseller={newdataCards.sellerImage}
          />


        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={6}>
          <OverviewSupSeller
            title='Comisiones Super. Proy. '
            FirtsAmount={String(formatCurrency(newdataCardSupervisor.implementacionCommision))}
            FirtsTitle='4% Implementacion'
            SecondAmount={String(formatCurrency(newdataCardSupervisor.usuarioApCommision))}
            SecondTitle='1% Usuarios App'
            ThirdAmount={String(formatCurrency(newdataCardSupervisor.transaccionCommision))}
            ThirdTitle='1% Trans. / Mensual'
            TotalAmount={String(formatCurrency(newdataCardSupervisor.totalCommision))}
            ThirdtotalAmount={`Monto: ${String(formatCurrency(dataCardsSup[0].prospectAmount))}`}
            secondtotal={`Prospectos: ${dataCardsSup[0].prospectCount}`}
            datasseller={newdataCardSupervisor.imagesGroup}
          />

        </Grid>


      </Grid>
    </div>
  )
}

export default CardsCrm
