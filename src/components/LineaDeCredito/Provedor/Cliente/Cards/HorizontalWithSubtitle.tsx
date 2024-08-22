// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// Third-party Imports
import classnames from 'classnames'

// Type Imports
import type { ThemeColor } from '@core/types'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'
import { Grid } from '@mui/material'

export type UserDataType = {
  title?: string
  value?: string
  avatarIcon?: string
  avatarColor?: ThemeColor
  porcentaje?: string
  porcentajeSubtitle?: string
  change?: string
  changeNumber?: string
  subTitle?: string
}

const HorizontalWithSubtitle = (props: UserDataType) => {
  console.log('Propiedades')
  console.log(props)

  // Props
  const { title, value, avatarIcon, porcentaje, porcentajeSubtitle } = props

  return (
    <Card className='w-[451px] h-[140px] border-b-4 border-blue-500'>
      <CardContent className='flex justify-between gap-1'>
        <Grid container spacing={2}>
          <Grid item xs={2}>
            <CustomAvatar color='primary' skin='light' variant='rounded' size={42}>
              <i className={classnames(`${avatarIcon}`, 'text-[26px]')} />
            </CustomAvatar>
          </Grid>
          <Grid item xs={10}>
            <Typography variant='h4'>{value}</Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant='body2'>{title}</Typography>
            <Typography variant='body2' className='text-black'>
              {porcentaje} <span className='text-gray-400'>{porcentajeSubtitle}</span>
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default HorizontalWithSubtitle
