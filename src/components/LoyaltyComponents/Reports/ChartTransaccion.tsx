'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import { useColorScheme, useTheme } from '@mui/material/styles'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// Third Party Imports
import type { ApexOptions } from 'apexcharts'
import classnames from 'classnames'

// Types Imports
import type { ThemeColor } from '@core/types'

// Components Imports
import OptionMenu from '@core/components/option-menu'
import CustomAvatar from '@core/components/mui/Avatar'

// Util Imports
import { rgbaToHex } from '@/utils/rgbaToHex'
import { TraduccionPages } from '@/utils/TraduccionPages'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

type DataType = {
  title: string
  subtitle: string
  amount: string
  trendNumber: number
  avatarIcon: string
  avatarColor: ThemeColor
  trend?: 'positive' | 'negative'
}

// Vars
// const series = [{ data: [32, 98, 61, 41, 88, 47, 71] }]

const data: DataType[] = [
  {
    amount: '0',
    trendNumber: 0,
    title: 'Transacciones',
    avatarColor: 'primary',
    subtitle: '',
    avatarIcon: 'tabler-chart-pie-2'
  },
  {
    amount: '$3,571',
    trendNumber: 0,
    title: 'Puntos',
    avatarColor: 'success',
    subtitle: '',
    avatarIcon: 'tabler-currency-dollar'
  },
  {
    amount: '$430',
    trendNumber: 0,
    title: 'Total',
    avatarColor: 'secondary',
    subtitle: '',
    avatarIcon: 'tabler-credit-card'
  }
]

type Props = {
  series: Array<{ data: number[] }>
  transacciones: number
  puntos: number
  total: number
  params: any
}

const ChartTransaccion = (
  { series, transacciones, puntos, total, params }: Props

  // ,{ serverMode }: { serverMode: SystemMode }
) => {
  // Hooks
  const theme = useTheme()
  const { mode } = useColorScheme()

  data[0].amount = Number(transacciones).toString()
  data[1].amount = Number(puntos).toString()
  data[2].amount = Number(total).toString()

  // Vars
  const _mode = (mode === 'system' ? 'light' : mode) || 'light'
  const primaryColorWithOpacity = rgbaToHex(`rgb(${theme.palette.primary.mainChannel} / 0.16)`)

  if (!series) {
    series = [{ data: [0, 0, 0, 0, 0, 0, 0] }]
  }

  const options: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    tooltip: { enabled: false },
    grid: {
      show: false,
      padding: {
        top: -16,
        left: -18,
        right: -17,
        bottom: -11
      }
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        distributed: true,
        columnWidth: '60%'
      }
    },
    legend: { show: false },
    dataLabels: { enabled: false },
    colors: [
      primaryColorWithOpacity,
      primaryColorWithOpacity,
      primaryColorWithOpacity,
      primaryColorWithOpacity,
      rgbaToHex(`rgb(${theme.palette.primary.mainChannel} / 1)`),
      primaryColorWithOpacity,
      primaryColorWithOpacity
    ],
    states: {
      hover: {
        filter: { type: 'none' }
      },
      active: {
        filter: { type: 'none' }
      }
    },
    xaxis: {
      categories: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
      axisTicks: { show: false },
      axisBorder: { show: false },
      tickPlacement: 'on',
      labels: {
        style: {
          fontSize: '13px',
          colors: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.4)`)
        }
      }
    },
    yaxis: { show: false }
  }

  return (
    <Card>
      <CardHeader
        title={TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.CantidadTransacciones}
        subheader={TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ResumenGanaciasSemanales}
        action={<OptionMenu options={['Refresh', 'Update', 'Share']} />}
      />
      <CardContent className='flex flex-col gap-5'>
        {data.map((item, index) => (
          <div key={index} className='flex items-center gap-4'>
            <CustomAvatar skin='light' variant='rounded' color={item.avatarColor} size={34}>
              <i className={classnames(item.avatarIcon, 'text-[22px]')} />
            </CustomAvatar>
            <div className='flex flex-wrap justify-between items-center gap-x-4 gap-y-1 is-full'>
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {item.title}
                </Typography>
                <Typography variant='body2'>{item.subtitle}</Typography>
              </div>
              <div className='flex items-center gap-4'>
                <Typography>{item.amount}</Typography>
                <div className='flex items-center gap-1'>
                  <i
                    className={classnames(
                      item.trend === 'negative' ? 'tabler-chevron-down text-error' : 'tabler-chevron-up text-success',
                      'text-xl'
                    )}
                  />
                  <Typography variant='body2' className='text-textDisabled'>{`${item.trendNumber}%`}</Typography>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className='pbs-[60px]'>
          <AppReactApexCharts type='bar' height={125} width='100%' series={series} options={options} />
        </div>
      </CardContent>
    </Card>
  )
}

export default ChartTransaccion
