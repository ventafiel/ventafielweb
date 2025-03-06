'use client'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetAllClients, GetAllCardsClients, CountBeneficiarios } from '@/libs/GiftCardApi/ClientesRequest'
import type { CustomersCardType } from '@/types/apps/GiftCard/Customers'
import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
import TableCustomers from '@/components/GiftCard/TableCustomers'
import { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'

export default function Giftcard() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)
  
  const DataRequestCards = UseFidelizacionHook(GetAllCardsClients, empresaId)

  const [datos] = useState({
    estadosCard: {
      activos: 0,
      inactivos: 0,
      total: 0,
      consumoDelAnio: 0,
      compraDelAnio: 0,
      totalClientes: 0
    }
  })

  type AddGeneralsDataProps = {
    datos?: CustomersCardType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    estadosCard: {
      activos: datos.estadosCard.activos,
      inactivos: datos.estadosCard.inactivos,
      total: datos.estadosCard.total,
      consumoDelAnio: [],
      compraDelAnio: [],
      totalClientes: datos.estadosCard.totalClientes
    }
  }

  const [data, setData] = useState()

  const [updateTrigger, setUpdateTrigger] = useState(false)

  const updateData = () => {
    setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
  }

  const [dataCards, setDataCards] = useState<CustomersCardType>(initialgenearlData)
  const [totalBeneficiarios, setTotalBeneficiarios] = useState(0)
  const [seriesCompras, setSeriesCompras] = useState<number[]>(Array(12).fill(0))
  const [seriesConsumo, setSeriesConsumo] = useState<number[]>(Array(12).fill(0))

  useEffect(() => {
    GetAllClients(empresaId).then(result => {
      if (result && typeof result === 'object') {
        setData(...[result])
      }
    })
  }, [empresaId, updateTrigger])

  useEffect(() => {
    if (empresaId) {
      CountBeneficiarios(empresaId)
        .then(result => {
          const total = typeof result === 'number' ? result : Number(result)

          setTotalBeneficiarios(total)
        })
        .catch(error => {
          console.error('Error al obtener los beneficiarios:', error)
        })
    }
  }, [empresaId])

  useEffect(() => {
    const compraDelAnio = dataCards.estadosCard?.compraDelAnio ?? []
    const consumoDelAnio = dataCards.estadosCard?.consumoDelAnio ?? []

    const mesesCompras = Array.from({ length: 12 }, (_, i) => {
      const mesData = compraDelAnio.find(item => item.mes === i + 1)

      return mesData ? mesData.total : 0
    })

    const mesesConsumo = Array.from({ length: 12 }, (_, i) => {
      const mesData = consumoDelAnio.find(item => item.mes === i + 1)

      return mesData ? mesData.total : 0
    })

    setSeriesCompras(mesesCompras)
    setSeriesConsumo(mesesConsumo)
  }, [dataCards])

  // useEffect(() => {
  //   if (data && typeof data === 'object') {
  //     setData(...[DataRequest.data])
  //   }
  // }, [DataRequest.data])

  useEffect(() => {
    if (dataCards && typeof dataCards === 'object') {
      setDataCards(prevState => ({ ...prevState, ...DataRequestCards.data }))
    }
  }, [DataRequestCards.data])

  const theme = useTheme()

  console.log('valores: ', 0 / 0)

  let porcentajeActivos = (
    ((dataCards.estadosCard?.activos != null ? dataCards.estadosCard?.activos : 0) /
      (dataCards.estadosCard?.total != null ? dataCards.estadosCard?.total : 0)) *
    100
  ).toFixed()

  if (isNaN(Number(porcentajeActivos))) porcentajeActivos = '0'

  let porcentajeInactivos = (
    ((dataCards.estadosCard?.inactivos != null ? dataCards.estadosCard?.inactivos : 0) /
      (dataCards.estadosCard?.total != null ? dataCards.estadosCard?.total : 0)) *
    100
  ).toFixed()

  if (isNaN(Number(porcentajeInactivos))) porcentajeInactivos = '0'

  //const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  // const value: any = []

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3} className='step-1'>
          <LineChartProfit
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Clientes}
            subheader={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Alafecha}
            Total={totalBeneficiarios}
            Porcertanje={totalBeneficiarios}
            seriesData={[{ data: seriesCompras }]}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={String(dataCards.estadosCard?.total)}
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.EstadoClientes}
            title1v={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Activos}
            title2v={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Inactivos}
            SubVtotal={String(dataCards.estadosCard?.activos)}
            SubStotal={String(dataCards.estadosCard?.inactivos)}
            porcertaje=''
            SubVporcertaje={porcentajeActivos + '%'}
            SubSporcertaje={porcentajeInactivos + '%'}
            valor={porcentajeActivos}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={[{ data: seriesCompras }]}
            avatarIcon='tabler-users'
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ComprasAnual}
            avatarColor={theme.palette.Slider.primaryTrack}
            Porcertanje={dataCards.estadosCard?.compraDelAnio?.reduce((sum, item) => sum + item.total, 0) ?? 0}
            coloricon='primary'
            height={300}
            noProcentaje={true}
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-user-plus'
            series={[{ data: seriesConsumo }]}
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ConsumoAnual}
            avatarColor={theme.palette.error.main}
            Porcertanje={dataCards.estadosCard?.consumoDelAnio?.reduce((sum, item) => sum + item.total, 0) ?? 0}
            coloricon='error'
            height={300}
            noProcentaje={true}
          ></LineAreaDailySalesChart>
        </Grid>

        <Grid item xs={12}>
          <TableCustomers CustomersData={data != null ? data : []} params={useParams()} updateData={updateData} />
        </Grid>
      </Grid>
    </div>
  )
}
