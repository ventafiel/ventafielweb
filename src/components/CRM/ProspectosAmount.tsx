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

const ProspectosAmount = (props: CardStatsVerticalProps) => {
    // Props
    const {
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
            return <Chip label={chipText} color={chipColor} variant={chipVariant} size='small' className='self-end' />
        }
    }

    return (
        <Card style={{ height: '300px' }}>

            <CardContent className='flex flex-col gap-y-3 items-start h-full' style={{ marginTop: '10px' }}>
                <div className='flex items-center gap-x-3'>
                    <CustomAvatar variant='rounded' skin={avatarSkin} size={avatarSize} color={avatarColor}>
                        <i className={classnames(avatarIcon, `text-[${avatarIconSize}px]`)} />
                    </CustomAvatar>
                    <Typography variant='h5'>{title}</Typography>
                </div>

                <div className='flex flex-col justify-center items-center flex-grow w-full' style={{ marginLeft: '20px' }}>
                    <Typography color='text.primary' className='self-start' >{stats}</Typography>
                </div>
                <Typography color='text.disabled' className='text-center' style={{ marginBottom: '20px' }}>{subtitle}</Typography>


                {validateIfChipExists()}
            </CardContent>
        </Card>

    )
}

export default ProspectosAmount
