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
import type { DataTypes2 } from '@/types/apps/Comprobantes/Datatypes'

// type AvatarSkin = 'filled' | 'light' | 'light-static' | undefined
// type AvatarColor = 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | undefined

// type DataType = {
//   title: string
//   subtitle: string
//   trendNumber: number
//   trend?: 'positive' | 'negative'
//   avatarSkin: AvatarSkin
//   avatarSize: number
//   avatarColor: AvatarColor
//   avatarIconSize: number
//   avatarIcon: string
// }

// // Vars
//
type Props = {
  data: DataTypes2[]
}

const Typs = ({ data }: Props) => {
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
              </div>
              <div className='flex items-center gap-1'>
                <Typography
                  variant='h6'
                >{`${item.trendNumber}`}</Typography>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default Typs
