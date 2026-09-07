'use client'

// React Imports
import { useCallback, useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Tab from '@mui/material/Tab'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import Typography from '@mui/material/Typography'
import type { Theme } from '@mui/material/styles'
import { useTheme } from '@mui/material/styles'

// Third Party Imports
import classnames from 'classnames'
import type { ApexOptions } from 'apexcharts'

// Types Imports

// Components Imports
import OptionMenu from '@core/components/option-menu'
import CustomAvatar from '@core/components/mui/Avatar'

// Util Imports
import { rgbaToHex } from '@/utils/rgbaToHex'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'))

type ApexChartSeries = NonNullable<ApexOptions['series']>
type ApexChartSeriesData = Exclude<ApexChartSeries[0], number>

type TabCategory = 'orders' | 'sales' | 'profit' | 'income'

type TabType = {
  type: TabCategory
  avatarIcon: string
  series: ApexChartSeries
}

const renderTabs = (value: TabCategory, tabData: Array<TabType>) => {
  return tabData.map((item, index) => (
    <Tab
      key={index}
      value={item.type}
      className='mie-4'
      label={
        <div
          className={classnames(
            'flex flex-col items-center justify-center gap-2 is-[110px] bs-[100px] border rounded-xl',
            item.type === value ? 'border-solid border-[var(--mui-palette-primary-main)]' : 'border-dashed'
          )}
        >
          <CustomAvatar variant='rounded' skin='light' size={38} {...(item.type === value && { color: 'primary' })}>
            <i className={classnames('text-[22px]', { 'text-textSecondary': item.type !== value }, item.avatarIcon)} />
          </CustomAvatar>
          <Typography className='font-medium capitalize' color='text.primary'>
            {item.type}
          </Typography>
        </div>
      }
    />
  ))
}

const renderTabPanels = (
  value: TabCategory,
  theme: Theme,
  options: ApexOptions,
  colors: string[],
  tabData: Array<TabType>
) => {
  return tabData.map((item, index) => {
    const max = Math.max(...((item.series[0] as ApexChartSeriesData).data as number[]))
    const seriesIndex = ((item.series[0] as ApexChartSeriesData).data as number[]).indexOf(max)

    const finalColors = colors.map((color, i) =>
      seriesIndex === i ? rgbaToHex(`rgb(${theme.palette.primary.mainChannel} / 1)`) : color
    )

    return (
      <TabPanel key={index} value={item.type} className='!p-0'>
        <AppReactApexCharts
          type='bar'
          height={233}
          options={{ ...options, colors: finalColors }}
          series={item.series}
        />
      </TabPanel>
    )
  })
}

type props = {
  tabData: TabType[]
}

export const EarningReportsWithTabs = ({ tabData }: props) => {
  const params = useParams()

  // States
  const [value, setValue] = useState<TabCategory>('orders')
  const [timeFilter, setTimeFilter] = useState('Last Year')
  const [filteredData, setFilteredData] = useState(tabData)

  // Hooks
  const theme = useTheme()

  const handleChange = (event: SyntheticEvent, newValue: TabCategory) => {
    setValue(newValue)
  }

  const filterDataByTime = useCallback((period: string, data: TabType[]) => {



    const filteredData = data.map(item => {
      const seriesData = [...(item.series[0] as ApexChartSeriesData).data as number[]]

      switch (period) {
        case 'Last Week':
          return {
            ...item,
            series: [{
              data: seriesData.slice(-7)
            }]
          }
        case 'Last Month':
          return {
            ...item,
            series: [{
              data: seriesData.slice(-30)
            }]
          }
        default: 
          return item
      }
    })

    return filteredData
  }, [])

  useEffect(() => {
    setFilteredData(filterDataByTime(timeFilter, tabData))
  }, [filterDataByTime, tabData, timeFilter])

  const menuOptions = [
    {
      text: 'Last Week',
      menuItemProps: {
        onClick: () => {
          setTimeFilter('Last Week')
          setFilteredData(filterDataByTime('Last Week', tabData))
        }
      }
    },
    {
      text: 'Last Month',
      menuItemProps: {
        onClick: () => {
          setTimeFilter('Last Month')
          setFilteredData(filterDataByTime('Last Month', tabData))
        }
      }
    },
    {
      text: 'Last Year',
      menuItemProps: {
        onClick: () => {
          setTimeFilter('Last Year')
          setFilteredData(filterDataByTime('Last Year', tabData))
        }
      }
    }
  ]

  const colors = Array(12).fill(rgbaToHex(`rgb(${theme.palette.primary.mainChannel} / 0.16)`))

  const getAxisCategories = () => {
    switch(timeFilter) {
      case 'Last Week':
        return ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']
      case 'Last Month':
        return Array.from({length: 30}, (_, i) => (i + 1).toString())
      default: // Last Year
        return ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    }
  }

  const options: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        distributed: true,
        columnWidth: '33%',
        borderRadiusApplication: 'end',
        dataLabels: { position: 'top' }
      }
    },
    legend: { show: false },
    tooltip: { enabled: false },
    dataLabels: {
      offsetY: -11,
      formatter: val => `${val}k`,
      style: {
        fontWeight: 500,

        fontSize: theme.typography.body1.fontSize as string
      }
    },
    colors,
    states: {
      hover: {
        filter: { type: 'none' }
      },
      active: {
        filter: { type: 'none' }
      }
    },
    grid: {
      show: false,
      padding: {
        top: -19,
        left: -4,
        right: 0,
        bottom: -11
      }
    },
    xaxis: {
      axisTicks: { show: false },

      categories: getAxisCategories(),
      labels: {
        style: {
          fontFamily: theme.typography.fontFamily,
          fontSize: theme.typography.body2.fontSize as string
        }
      }
    },
    yaxis: {
      labels: {
        offsetX: -18,
        formatter: val => `$${val}k`,
        style: {
          fontFamily: theme.typography.fontFamily,
          fontSize: theme.typography.body2.fontSize as string
        }
      }
    },
    responsive: [
      {
        breakpoint: 1450,
        options: {
          plotOptions: {
            bar: { columnWidth: '45%' }
          }
        }
      },
      {
        breakpoint: 600,
        options: {
          dataLabels: {
            style: {
              fontSize: theme.typography.body2.fontSize as string
            }
          },
          plotOptions: {
            bar: { columnWidth: '58%' }
          }
        }
      },
      {
        breakpoint: 500,
        options: {
          plotOptions: {
            bar: { columnWidth: '70%' }
          }
        }
      }
    ]
  }

  return (
    <Card className='h-[510px]'>
      <CardHeader
        title={TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.EarningReports}
        subheader={TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.Resumengananciasanuales}
        action={<OptionMenu options={menuOptions} />}
      />
      <CardContent>
        <TabContext value={value}>
          <TabList
            variant='scrollable'
            scrollButtons='auto'
            onChange={handleChange}
            aria-label='earning report tabs'
            className='!border-0 mbe-10'
            sx={{
              '& .MuiTabs-indicator': { display: 'none !important' },
              '& .MuiTab-root': { padding: '0 !important', border: '0 !important' }
            }}
          >
            {renderTabs(value, filteredData)}
            <Tab
              disabled
              value='add'
              label={
                <div className='flex flex-col items-center justify-center is-[110px] bs-[100px] border border-dashed rounded-xl'>

                </div>
              }
            />
          </TabList>
          {renderTabPanels(value, theme, options, colors, filteredData)}
        </TabContext>
      </CardContent>
    </Card>
  )
}
