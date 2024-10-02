'use client'

import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import TableTransferencias from '@/components/GiftCard/TableTransferencias'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaDailySalesChart2 from '@/components/GiftCard/LineAreaDailySalesChart'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { GetTransferenciaCard } from '@/libs/GiftCardApi/TransferenciasRequest'
import type { TransferenciaCard } from '@/types/apps/GiftCard/Transferencias'

export default function Transferencias() {
  const theme = useTheme()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [cardsData, setCardsData] = useState<TransferenciaCard>()

  useEffect(() => {
    GetTransferenciaCard(valor.empresaId).then(response => {
      setCardsData(response)
    })
  }, [])

  const series = [
    {
      data: [
        cardsData?.transferenciasDelAño[1] ?? 0,
        cardsData?.transferenciasDelAño[2] ?? 0,
        cardsData?.transferenciasDelAño[3] ?? 0,
        cardsData?.transferenciasDelAño[4] ?? 0,
        cardsData?.transferenciasDelAño[5] ?? 0,
        cardsData?.transferenciasDelAño[6] ?? 0,
        cardsData?.transferenciasDelAño[7] ?? 0,
        cardsData?.transferenciasDelAño[8] ?? 0,
        cardsData?.transferenciasDelAño[9] ?? 0,
        cardsData?.transferenciasDelAño[10] ?? 0,
        cardsData?.transferenciasDelAño[11] ?? 0,
        cardsData?.transferenciasDelAño[12] ?? 0
      ]
    }
  ]

  const promedioCompleto = cardsData?.transferenciasPromedioDiario.promedio_diario.toFixed(2) ?? 0

  const promedio = Number(promedioCompleto)

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-transfer'
            series={series}
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasAnuales}
            avatarColor={theme.palette.error.main}
            Porcertanje={cardsData?.transferenciasDelAño[0] ?? 0}
            coloricon='error'
            height={300}
            noProcentaje={true}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasTotales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(cardsData?.transferenciasUltimoMes.total_transferencias ?? 0)}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(cardsData?.transferenciasUltimoMes.total_transferencias ?? 0)}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasLocales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Año}
            stats={String(cardsData?.totalTransferenciasLocales.cantidad_transacciones ?? 0)}
            avatarColor='info'
            avatarIcon='tabler-map-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(cardsData?.totalTransferenciasLocales.cantidad_transacciones ?? 0)}
            chipColor='info'
            chipVariant='tonal'
          />
        </Grid>{' '}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasInternacionales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Año}
            stats={String(cardsData?.totalTransferenciasInternacionales.cantidad_transacciones ?? 0)}
            avatarColor='error'
            avatarIcon='tabler-world-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(cardsData?.totalTransferenciasInternacionales.cantidad_transacciones ?? 0)}
            chipColor='error'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart2
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.PromedioDiario}
            Subtitulo={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Transacciones}
            total={promedio}
            series={series}
          />
        </Grid>
        <Grid item xs={12}>
          <TableTransferencias params={useParams()} />
        </Grid>
      </Grid>
    </div>
  )
}
