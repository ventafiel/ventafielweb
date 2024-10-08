'use client'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import type { SalesCardsType } from '@/types/apps/GiftCard/Ventas'
import { useEffect, useState } from 'react'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetAllCardsTrans } from '@/libs/GiftCardApi/SalesRequest'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import TableVentas from '@/components/GiftCard/TableVentas'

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
  December: 11
}

export default function Giftcard() {
  const [datos] = useState({
    ventasOfYear: [],
    weekCardCount: [],
    ventasOfMonth: 0,
    consumoAnual: 0,
    ventaInternacional: 0,
    ventaNacional: 0,
    ventaPromedioCompra: 0
  })

  type AddGeneralsDataProps = {
    datos?: SalesCardsType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    ventasOfYear: datos.ventasOfYear,
    weekCardCount: datos.weekCardCount,
    ventasOfMonth: datos.ventasOfMonth,
    consumoAnual: datos.consumoAnual,
    ventaInternacional: datos.ventaInternacional,
    ventaNacional: datos.ventaNacional,
    ventaPromedioCompra: datos.ventaPromedioCompra
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const dataCardsRequest = UseFidelizacionHook(GetAllCardsTrans, valor.empresaId)
  const [dataCards, setDataCards] = useState<SalesCardsType>(initialgenearlData)

  useEffect(() => {
    if (dataCardsRequest.data && typeof dataCardsRequest.data === 'object') {
      setDataCards(prevState => ({ ...prevState, ...dataCardsRequest.data }))
    }
  }, [dataCardsRequest.data])

  let datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

  if (dataCards.ventasOfYear) {
    dataCards.ventasOfYear.forEach(element => {
      if (MonthMap[element.months]) {
        datatransaccionesPormes.map(x => {
          x.data[MonthMap[element.months]] = element.count
        })
      } else {
        datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
      }
    })
  }

  const Theme = useTheme()

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2.25}>
          <LineAreaDailySalesChart
            series={datatransaccionesPormes!}
            avatarIcon='tabler-shopping-cart'
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ComprasAnual}
            avatarColor={Theme.palette.error.main}
            Porcertanje={dataCards.consumoAnual ?? 0}
            coloricon='error'
            height={300}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <CardStatsVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.VentasTotales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(dataCards.ventaNacional ?? 0)}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(dataCards.ventaNacional ?? 0)}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <CardStatsVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.VentasLocales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(dataCards.ventaNacional ?? 0)}
            avatarColor='info'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(dataCards.ventaNacional ?? 0)}
            chipColor='info'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <CardStatsVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.VentasInternacionales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(dataCards.ventaInternacional ?? 0)}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(dataCards.ventaInternacional ?? 0)}
            chipColor='error'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.25}>
          <LineAreaDailySalesChart
            series={datatransaccionesPormes!}
            avatarIcon='tabler-percentage'
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.PromedioDiario}
            avatarColor={Theme.palette.success.main}
            Porcertanje={dataCards.ventaPromedioCompra ?? 0}
            coloricon='success'
            noProcentaje={true}
            height={300}
            noProcentaje={true}
          />
        </Grid>
        <Grid item xs={12}>
          <TableVentas></TableVentas>
        </Grid>
      </Grid>
    </div>
  )
}
