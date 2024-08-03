// MUI Imports
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import classnames from 'classnames'

// Type Import
import type { CardStatsVerticalProps } from '@/types/pages/widgetTypes'

// Component Import
import CustomAvatar from '@core/components/mui/Avatar'

type extraProps = CardStatsVerticalProps & {
  marginTop?: string
}

const CardStatsVertical = (props: extraProps) => {
  // Props
  const {
    marginTop,
    stats,
    title,
    subtitle,
    avatarIcon,
    avatarColor,
    avatarSize,
    avatarIconSize,
    avatarSkin,
    chipText,
    chipColor,
    chipVariant
  } = props

  const validateIfChipExists = () => {
    if (chipColor && chipText && chipVariant != undefined) {
      return <Chip label={chipText} color={chipColor} variant={chipVariant} size='small' />
    }
  }

  return (
    <Card className={`w-[205px] h-[250px]`}>
      <CardContent className='flex flex-col gap-y-3 items-start '>
        <CustomAvatar variant='rounded' skin={avatarSkin} size={avatarSize} color={avatarColor}>
          <i className={classnames(avatarIcon, `text-[${avatarIconSize}px]`)} />
        </CustomAvatar>
        <div className='flex flex-col gap-y-2'>
          <Typography variant='h5'>{title}</Typography>
          <Typography color='text.disabled'>{subtitle}</Typography>
          <Typography color='text.primary'>{stats}</Typography>
        </div>
        {validateIfChipExists()}
      </CardContent>
    </Card>
  )
}

export default CardStatsVertical
