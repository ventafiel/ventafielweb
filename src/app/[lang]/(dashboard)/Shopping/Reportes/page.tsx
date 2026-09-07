'use client'

import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import DistributedBarChartOrder from '@/components/E-Commerce/Reportes/Cards/DistributedBarchartOrderForReportes'
import CardStatVertical from '@/components/E-Commerce/Reportes/Cards/VerticalForReportes'
import BarChartRevenueGrowth from '@/components/E-Commerce/Reportes/Cards/BarChartRevenueGrowth'
import { EarningReportsWithTabs } from '@/components/E-Commerce/Reportes/Cards/EarningReports'
import SalesByCountries from '@/components/E-Commerce/Reportes/Cards/SalesByCountries'
import LastTransaction from '@/components/E-Commerce/Reportes/Cards/LastTransaction'
import LineAreaYearlySalesChart from '@/components/E-Commerce/Reportes/Cards/LineAreaYearlySalesChartForReportes'
import { useEffect, useState } from 'react'
import {
  GetReportsDataEcommerce,
  GetUltimasTransacciones
} from '@/libs/Ecommerce/ReportesRequestApi'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useTour } from '@reactour/tour'
import { usDollarFormatter } from '@/utils/Formatter'

const MonthMap: { [key: string]: number } = {
  January: 0,
  February: 1,
  March: 2,
  April: 3,
  May: 4,
  June: 5,
  July: 6,
  August: 7,
  September: 8,
  October: 9,
  November: 10,
  December: 11,
  Enero: 0,
  Febrero: 1,
  Marzo: 2,
  Abril: 3,
  Mayo: 4,
  Junio: 5,
  Julio: 6,
  Agosto: 7,
  Septiembre: 8,
  Octubre: 9,
  Noviembre: 10,
  Diciembre: 11
}

const defaultMonthlyData = (): number[] => Array(12).fill(0)

const getMonthIndex = (item: any, fallbackIndex: number) => {
  const rawMonth = item?.months ?? item?.month ?? item?.mes ?? item?.Month ?? item?.Mes

  if (typeof rawMonth === 'number') {
    return rawMonth >= 1 && rawMonth <= 12 ? rawMonth - 1 : fallbackIndex
  }

  if (typeof rawMonth === 'string') {
    const monthNumber = Number(rawMonth)

    if (!Number.isNaN(monthNumber) && monthNumber >= 1 && monthNumber <= 12) {
      return monthNumber - 1
    }

    return MonthMap[rawMonth] ?? fallbackIndex
  }

  return fallbackIndex
}

const getMonthlyValue = (item: any) => {
  const value = item?.count ?? item?.total ?? item?.monto ?? item?.amount ?? item?.value ?? item
  const numericValue = Number(value)

  return Number.isFinite(numericValue) ? numericValue : 0
}

const normalizeMonthlySeries = (data: any): number[] => {
  const values = Array.isArray(data) ? data : []

  if (values.every(item => typeof item === 'number')) {
    return defaultMonthlyData().map((_, index) => Number(values[index] ?? 0))
  }

  return values.reduce<number[]>((months, item, index) => {
    const monthIndex = getMonthIndex(item, index)

    if (monthIndex >= 0 && monthIndex < 12) {
      months[monthIndex] = getMonthlyValue(item)
    }

    return months
  }, defaultMonthlyData())
}

export default function Reportes() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(36)
      localStorage.setItem('currentStep', String(36))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const parametros = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params = {
    rnc: valor.rnc,
    empresaId: valor.empresaId
  }

  const initialOrdenesSPasada = [
    { data: [0,0,0,0,0,0,0] }
  ]





  const [ordenesSPasada, SetOrdenesSPasada] = useState(initialOrdenesSPasada)
  const [totalordenesbyweek, Settotalordenesbyweek] = useState(0)
  const [ProfitPorSemana, SetProfitPorSemana] = useState([{ data: [0, 0, 0, 0, 0, 0, 0], total: 0 }]);
  const [totalTransaccionesAñoPasado, SetTotalTransaccionesAñoPasado] = useState([{ data: [0,0,0,0,0,0,0,0,0,0,0,0], total: 0 }])
  const [Transaccionesbycountry, SetTransaccionesbycountry] = useState([])
  const [ProfitPorYear, SetProfitPorYear] = useState([{ data: [0, 0, 0, 0, 0, 0, 0,0,0,0,0,0]}]);
  const [SalesPorYear, SetSalesPorYear] = useState([{ data: [0, 0, 0, 0, 0, 0, 0,0,0,0,0,0]}]);
  const [OrderPorYear, SetOrderPorYear] = useState([{ data: [0, 0, 0, 0, 0, 0, 0,0,0,0,0,0]}]);
  const [, SetdatosTarjeta] = useState([])
  const [totalMonto, SetTotalMonto] = useState(0);
  const [dataT, setDataT] = useState<any[]>([]);


  const fetchData = async () => {
        try {

            const response = await GetUltimasTransacciones(valor.empresaId);

            setDataT(response as any[]);

        } catch (err) {
            console.error("Error fetching data:", err);
            setDataT([]);

        }
    };


    useEffect(() => {
        fetchData();
    }
    , []);

  useEffect(() => {
    GetReportsDataEcommerce(params.empresaId).then(resp=>{


      const formattedData = [{ data: resp.datosOrdensbyWeek.chartDataWeek.orderByWeek.data }];
      const fromatterDataProfitPorYear = [{ data: normalizeMonthlySeries(resp.datosOrdensbyYear.chartData.profitYears.data) }];
      const fromatterDataSalesPorYear = [{ data: normalizeMonthlySeries(resp.datosOrdensbyYear.chartData.salesByYears.data) }];
      const fromatterDataOrderPorYear = [{ data: normalizeMonthlySeries(resp.datosOrdensbyYear.chartData.orderByYear.data) }];
      const sum = resp.datosOrdensbyWeek.chartDataWeek.orderByWeek.data.reduce((total:any, value:any) => total + value, 0);
      const yearlyTransactionsData = normalizeMonthlySeries(resp.datosOrdensbyYear.chartData.transationThisYerar.data)


      const formattedDatatransaction = [{
        data: yearlyTransactionsData,
        total: yearlyTransactionsData.reduce((total: number, value: number) => total + value, 0)
      }];
  
      const formattedDataProfit = [{
      
        data: resp.datosOrdensbyWeek.chartDataWeek.profitYears.data,
       
        total: resp.datosOrdensbyWeek.chartDataWeek.profitYears.data.reduce((total: number, value: number) => total + value, 0)
      
      }];

      Settotalordenesbyweek(sum)
      SetOrdenesSPasada(formattedData);
      SetTotalTransaccionesAñoPasado(formattedDatatransaction)
      SetProfitPorSemana(formattedDataProfit)
      SetTransaccionesbycountry(resp.datosOrdenbyCountries)
      SetProfitPorYear(fromatterDataProfitPorYear)
      SetSalesPorYear(fromatterDataSalesPorYear)
      SetOrderPorYear(fromatterDataOrderPorYear)
      SetdatosTarjeta(resp.transationReport)

 
      const totalMontoCalculado = resp.transationReport.reduce((total: number, transaccion: any) => {
        return total + (transaccion.monto || 0); 
      }, 0);

      SetTotalMonto(totalMontoCalculado); 
      

    })

  }, [])

  const theme = useTheme()



  
    const tabData: any[] = [
    {

      type: 'orders',
      avatarIcon: 'tabler-shopping-cart',
      series: OrderPorYear
    },
    {

      type: 'sales',
      avatarIcon: 'tabler-chart-bar',
      series: SalesPorYear
    },
    {

      type: 'profit',
      avatarIcon: 'tabler-currency-dollar',
      series: ProfitPorYear
    }
  ]

  

  const formattedTransactions: any = dataT.map((transaccion: any) => ({
    monto: transaccion.total == null ? 0 : transaccion.total,
    status: transaccion.status,
    fecha: transaccion.fecha,
    cliente: transaccion.cliente == null ? 'N/A' : transaccion.cliente,
    nombre_tarjeta: transaccion.ordenId == null ? '0' : transaccion.ordenId,
    imgName:transaccion.banderaUrl
    
  }))

  return (
    <div className='step-37'>
      <div className='flex'>
        <Grid container spacing={4}>
          <Grid item xs={2}>
            <DistributedBarChartOrder
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Ordenes}
              subheader={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              Total={String(usDollarFormatter.format(totalordenesbyweek)) }
              Porcertanje=''
              series={ordenesSPasada}
              actionSelectedColor={theme.palette.action.selected}
              height='240px'
            />
          </Grid>
          <Grid item xs={2}>
            <LineAreaYearlySalesChart
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Transacciones}
              subheader={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.AñoPasado}
              TotalString={String(usDollarFormatter.format(totalTransaccionesAñoPasado[0].total)) }
              series={[{ data: totalTransaccionesAñoPasado[0].data }]} 
              height='240px'
            />
          </Grid>
          <Grid item xs={2}>
            <CardStatVertical
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.Beneficiototal}
              subtitle={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              stats={String(usDollarFormatter.format(ProfitPorSemana[0].total)) }
              avatarColor='error'
              avatarIcon='tabler-users-group'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipColor='error'
              chipVariant='tonal'
              size={`h-[240px]`}
            />
          </Grid>
          <Grid item xs={2}>
            <CardStatVertical
              title={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.TotalTransacciones}
              subtitle={TraduccionPages(parametros)?.Compras.ComprasSubMenu.Reportes.SemanaPasada}
              stats={String(usDollarFormatter.format(totalMonto)) }
              avatarColor='error'
              avatarIcon='tabler-users-group'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipColor='error'
              chipVariant='tonal'
              size={` h-[240px]`}

            />
          </Grid>
          <Grid item>
          <BarChartRevenueGrowth 
              total={String(usDollarFormatter.format(ProfitPorSemana[0].total)) }

            series={[{ data: ProfitPorSemana[0].data }]} 
            />
          </Grid>
          <Grid container spacing={4} className='ml-[2.3px] mt-2'>
            <Grid item xs={8}>
              <EarningReportsWithTabs tabData={tabData} />
            </Grid>
            <Grid item>
              <SalesByCountries data={Transaccionesbycountry} />
            </Grid>
          </Grid>
          <Grid container className='mt-4 ml-[14px]'>
            <Grid item xs={12}>
              <LastTransaction data={formattedTransactions} />
            </Grid>
          </Grid>
        </Grid>
      </div>
    </div>
  )
}
