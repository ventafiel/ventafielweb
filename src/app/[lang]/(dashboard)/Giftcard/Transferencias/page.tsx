'use client'

import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import TableTransferencias from '@/components/GiftCard/TableTransferencias'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaDailySalesChart2 from '@/components/GiftCard/LineAreaDailySalesChart'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

export default function Transferencias() {
  const theme = useTheme()

  const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  const value: any = []

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-transfer'
            series={series!}
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasAnuales}
            avatarColor={theme.palette.error.main}
            Porcertanje={80}
            coloricon='error'
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasTotales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(10)}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='success'
            chipVariant='tonal'
            height='250px'
            width='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasLocales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Año}
            stats={String(10)}
            avatarColor='info'
            avatarIcon='tabler-map-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='info'
            chipVariant='tonal'
            height='250px'
            width='220px'
          />
        </Grid>{' '}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.TransferenciasInternacionales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Año}
            stats={String(10)}
            avatarColor='error'
            avatarIcon='tabler-world-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='error'
            chipVariant='tonal'
            height='250px'
            width='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaDailySalesChart2
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.PromedioDiario}
            Subtitulo={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Transacciones}
            total={10}
            series={series}
          />
        </Grid>
        <Grid item xs={12}>
          <TableTransferencias CustomersData={value} params={useParams()} />
        </Grid>
      </Grid>
    </div>
  )
}
