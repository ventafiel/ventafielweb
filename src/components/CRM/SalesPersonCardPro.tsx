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

const SalesPersonCardPro = (props: CardStatsVerticalProps) => {
    // Props
    const {
        title,
        subtitle,
        avatarIcon,
        avatarColor,
        avatarSize,
        avatarIconSize,
        avatarSkin,
        DatosImplementacion,
        DatosUsuariosApp,
        DatosTransacciones,
        total
    } = props

    // const validateIfChipExists = () => {
    //     if (chipColor && chipText && chipVariant != undefined) {
    //         return <Chip label={chipText} color={chipColor} variant={chipVariant} size='small' className='self-end' />
    //     }
    // }

    return (
        <Card style={{ height: '300px' }}>

            <CardContent className='flex flex-col gap-y-3 items-start h-full' >
                <div className='flex items-center gap-x-3'>
                    <CustomAvatar variant='rounded' skin={avatarSkin} size={avatarSize} color={avatarColor}>
                        <i className={classnames(avatarIcon, `text-[${avatarIconSize}px]`)} />
                    </CustomAvatar>
                    <Typography variant='h5'>{title}</Typography>
                </div>


                <div className='flex flex-col justify-center items-center flex-grow w-full' style={{ marginLeft: '20px', marginTop: '15px' }}>
                    <Typography color='text.primary' className='self-start flex items-center'>
                        <span style={{ marginRight: '55px' }}>Imprementacion</span>
                        <Chip label={DatosImplementacion} color="info" variant="outlined" />

                    </Typography>
                </div>



                <div className='flex flex-col justify-center items-center flex-grow w-full' style={{ marginLeft: '20px' }}>
                    <Typography color='text.primary' className='self-start flex items-center'>
                        <span style={{ marginRight: '83px' }}>Usuario App</span>
                        <Chip label={DatosUsuariosApp} color="primary" variant="outlined" />

                    </Typography>
                </div>


                <div className='flex flex-col justify-center items-center flex-grow w-full' style={{ marginLeft: '20px' }}>
                    <Typography color='text.primary' className='self-start flex items-center'>
                        <span style={{ marginRight: '40px' }}>5% Transacciones</span>
                        <Chip label={DatosTransacciones} color="warning" variant="outlined" />

                    </Typography>
                </div>
                <div className='flex flex-col justify-center items-center flex-grow w-full' style={{ marginLeft: '20px', marginTop: '20px' }}>
                    <Typography color='text.primary' className='self-start flex items-center'>
                        <span style={{ marginRight: '132px' }}> <strong> Total</strong></span>
                        <Chip label={total} color="success" variant="outlined" />

                    </Typography>
                </div>

                <Typography color='text.disabled' className='text-center' style={{ marginBottom: '20px' }}>{subtitle}</Typography>


            </CardContent>
        </Card>

    )
}

export default SalesPersonCardPro
