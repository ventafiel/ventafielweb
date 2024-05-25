// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// Third-party Imports
import classnames from 'classnames'

// Components Imports
import OptionMenu from '@core/components/option-menu'

// import { Icon } from '@mui/material'
import CustomAvatar from '@core/components/mui/Avatar'

type AvatarSkin = 'filled' | 'light' | 'light-static' | undefined
type AvatarColor = 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | undefined

type DataType = {
  title: string
  subtitle: string
  trendNumber: number
  trend?: 'positive' | 'negative'
  avatarSkin: AvatarSkin
  avatarSize: number
  avatarColor: AvatarColor
  avatarIconSize: number
  avatarIcon: string
}

// Vars
const data: DataType[] = [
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

const Typs = () => {
  return (
    <Card>
      <CardHeader
        title='Sales by Countries'
        subheader='Monthly Sales Overview'
        action={<OptionMenu options={['Last Week', 'Last Month', 'Last Year']} />}
      />
      <CardContent className='flex flex-col gap-[1.0875rem]'>
        {data.map((item, index) => (
          <div key={index} className='flex items-center gap-4'>
            {/* <img src={item.imgSrc} alt={item.subtitle} width={34} />
             */}
            <CustomAvatar variant='rounded' skin={item.avatarSkin} size={item.avatarSize} color={item.avatarColor}>
              <i className={classnames(item.avatarIcon, `text-[${item.avatarIconSize}px]`)} />
            </CustomAvatar>
            <div className='flex flex-wrap justify-between items-center gap-x-4 gap-y-1 is-full'>
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {item.title}
                </Typography>
                <Typography variant='body2'>{item.subtitle}</Typography>
              </div>
              <div className='flex items-center gap-1'>
                <i
                  className={classnames(
                    item.trend === 'negative' ? 'tabler-chevron-down text-error' : 'tabler-chevron-up text-success',
                    'text-xl'
                  )}
                />
                <Typography
                  variant='h6'
                  color={`${item.trend === 'negative' ? 'error' : 'success'}.main`}
                >{`${item.trendNumber}%`}</Typography>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default Typs
