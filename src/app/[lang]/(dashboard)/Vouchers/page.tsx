'use client'

import { useTheme, styled } from '@mui/material/styles'
import { Box } from '@mui/material'
import ChartsStatus from '@/components/Tickets/ChartsStatus'
import type { ThemeColor } from '@core/types'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import Typs from '@/components/Comporbantes/Typs'

const Wrapper = styled(Box)(({}) => ({
  maxWidth: '1200px',
  margin: '0 auto',
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '8px',
  gridAutoRows: 'minmax(120px, auto)'
}))

const One = styled(Box)({
  gridColumn: '1',
  gap: '8px',
  gridRow: '1 / span 100' // Make it taller
})

const Two = styled(Box)({
  gridColumn: '2',
  gridRow: '1/6'
})

const Three = styled(Box)({
  gridColumn: '3/5',
  gridRow: '1/6'
})

const Four = styled(Box)({
  gridColumn: '5',
  gridRow: '1/5'
})

const Five = styled(Box)({
  gridColumn: '1',
  gridRow: '2/5'
})

const Six = styled(Box)({
  gridColumn: '2',
  gridRow: '2/5'
})

const Seven = styled(Box)({
  gridColumn: '3',
  gridRow: '2/5'
})

const Eight = styled(Box)({
  gridColumn: '4',
  gridRow: '2/5'
})

export default function Vouchers() {
  const theme = useTheme()

  const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  type DataType = {
    title: string
    chipText: string
    progress: number
    subtitle: string
    chipColor?: ThemeColor
    progressColor?: ThemeColor
  }

  const data: DataType[] = [
    {
      progress: 85,
      chipText: '+92k',
      chipColor: 'success',
      title: 'Año',
      subtitle: '1.2k new subscriber'
    },
    {
      progress: 65,
      chipText: '+38k',
      chipColor: 'success',
      progressColor: 'info',
      title: 'Mes',
      subtitle: '2.4k new orders'
    }
  ]

  return (
    <div>
      <Wrapper>
        <One>
          <DistributedBarChartOrder
            title='Ventas del año'
            subheader=''
            Total='$150'
            Porcertanje='19.05%'
            series={series}
            actionSelectedColor={theme.palette.action.selected}
          />
        </One>
        <Two>
          {' '}
          <LineAreaYearlySalesChart
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total={10}
            Porcertanje={10}
            series={series}
          />
        </Two>
        <Three>
          {' '}
          <ChartsStatus data={data} />
        </Three>
        <Four>
          {' '}
          <Typs />
        </Four>
        <Five>
          {' '}
          <CardStatVertical
            title='Producto'
            subtitle='Last Week'
            stats={String(10)}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='error'
            chipVariant='tonal'
          />
        </Five>
        <Six>
          {' '}
          <CardStatVertical
            title='10% de Ley'
            subtitle='Last Week'
            stats={String(10)}
            avatarColor='error'
            avatarIcon='tabler-users-group'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='error'
            chipVariant='tonal'
          />
        </Six>
        <Seven>
          {' '}
          <CardStatVertical
            title='SubTotal'
            subtitle='Last Week'
            stats={String(10)}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='success'
            chipVariant='tonal'
          />
        </Seven>
        <Eight>
          {' '}
          <CardStatVertical
            title='Total de Impuestos'
            subtitle='Last Week'
            stats={String(10)}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='success'
            chipVariant='tonal'
          />
        </Eight>
      </Wrapper>
    </div>
  )
}
