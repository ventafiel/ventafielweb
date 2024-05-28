'use client'

import { useTheme, styled } from '@mui/material/styles'
import { Box, Grid } from '@mui/material'
import ChartsStatus from '@/components/Tickets/ChartsStatus'
import type { ThemeColor } from '@core/types'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import Typs from '@/components/Comprobantes/Typs'
import type { DataTypes2 } from '@/types/apps/Comprobantes/Datatypes'
import ComprobantesListTable from '@/components/Comprobantes/TableComprobantes'
import type { FacturaType } from '@/types/apps/Comprobantes/ComprobantesTypes'

const Wrapper = styled(Box)(({}) => ({
  maxWidth: '1200px',
  margin: '0 auto',
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '6px',
  gridAutoRows: 'minmax(120px, auto)',
  marginLeft: '1px'
}))

const One = styled(Box)({
  gridColumn: '1',
  gap: '8px',
  gridRow: '1 / span 100',
  width: '200px'
})

const Two = styled(Box)({
  gridColumn: '2',
  gridRow: '1/6',
  width: '200px'
})

const Three = styled(Box)({
  gridColumn: '3/5',
  gridRow: '1/6',
  width: '450px'
})

const Four = styled(Box)({
  gridColumn: '5',
  gridRow: '1/5',
  width: '450px'
})

const Five = styled(Box)({
  gridColumn: '1',
  gridRow: '2/5',
  width: '219px'
})

const Six = styled(Box)({
  gridColumn: '2',
  gridRow: '2/5',
  width: '219px'
})

const Seven = styled(Box)({
  gridColumn: '3',
  gridRow: '2/5',
  width: '219px'
})

const Eight = styled(Box)({
  gridColumn: '4',
  gridRow: '2/5',
  width: '219px'
})

const Nine = styled(Box)({
  gridColumn: '1/6',
  gridRow: '5'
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

  const data2: DataTypes2[] = [
    {
      title: 'Consumidor Final',
      subtitle: 'United States',
      trendNumber: 25.8,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'primary',
      avatarIconSize: 28,
      avatarIcon: 'tabler-cube'
    },
    {
      title: 'Credito Final',
      subtitle: 'Brazil',
      trendNumber: 16.2,
      trend: 'negative',
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'info',
      avatarIconSize: 28,
      avatarIcon: 'tabler-truck'
    },
    {
      title: 'Valor Final',
      subtitle: 'India',
      trendNumber: 12.3,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'success',
      avatarIconSize: 28,
      avatarIcon: 'tabler-circle-check'
    },
    {
      title: 'Gubernamental',
      subtitle: 'Australia',
      trendNumber: 11.9,
      trend: 'negative',
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'warning',
      avatarIconSize: 28,
      avatarIcon: 'tabler-circle-percentage'
    },
    {
      title: 'Regimen Especial',
      subtitle: 'France',
      trendNumber: 16.2,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'info',
      avatarIconSize: 28,
      avatarIcon: 'tabler-clock'
    },
    {
      title: 'Unico Ingreso',
      subtitle: 'China',
      trendNumber: 14.8,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'error',
      avatarIconSize: 28,
      avatarIcon: 'tabler-users'
    },
    {
      title: 'Unico Ingreso',
      subtitle: 'China',
      trendNumber: 14.8,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'error',
      avatarIconSize: 28,
      avatarIcon: 'tabler-users'
    },
    {
      title: 'Final',
      subtitle: 'China',
      trendNumber: 14.8,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'error',
      avatarIconSize: 28,
      avatarIcon: 'tabler-users'
    },
    {
      title: 'Sin Comprobantes',
      subtitle: 'China',
      trendNumber: 14.8,
      avatarSkin: 'light',
      avatarSize: 44,
      avatarColor: 'error',
      avatarIconSize: 28,
      avatarIcon: 'tabler-users'
    }
  ]

  const exampleFacturas: FacturaType[] = [
    {
      tipoFactura: 'SIN COMPROBANTE',
      numero: 'FC00724749',
      fecha: '2024-04-30T21:57:07.79',
      rnc: '124012449',
      rnc_cliente: '402-0868202-7',
      referencia: null,
      nombre_cliente: 'Juan Pérez',
      tarjetaHabiente: null,
      identificacion: null,
      producto: 'Gas Licuado de Petroleo (GLP)',
      tarjetaid: '1003354726518180',
      cantidad: 21.12,
      monto: 2800,
      impuesto: 0,
      total: 2800,
      terminal: '004',
      operario: 'Gerald Rodríguez',
      grupo: null,
      kilometraje: null,
      rendimiento: null,
      estado: 'EMI',
      propina: 0,
      fecha_vence: null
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
          <LineAreaYearlySalesChart
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total={10}
            Porcertanje={10}
            series={series}
          />
        </Two>
        <Three>
          <ChartsStatus data={data} />
        </Three>
        <Four>
          <Typs data={data2} />
        </Four>
        <Five>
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
        <Nine>
          <ComprobantesListTable FacturasData={exampleFacturas} />
        </Nine>
      </Wrapper>
      <Grid container spacing={2}>
        <Grid item xs={12}></Grid>
      </Grid>
    </div>
  )
}
