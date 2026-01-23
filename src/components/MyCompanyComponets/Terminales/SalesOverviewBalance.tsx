'use client'

// MUI Imports
import Card from '@mui/material/Card'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import MuiLinearProgress from '@mui/material/LinearProgress'
import { styled } from '@mui/material/styles'

// Custom Components Imports
import CustomAvatar from '@core/components/mui/Avatar'

const LinearProgress = styled(MuiLinearProgress)(() => ({
    '&.MuiLinearProgress-colorInfo': { backgroundColor: 'var(--mui-palette-primary-main)' },
    '& .MuiLinearProgress-bar': {
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0
    }
}))

type Props = {
    title: string
    title1v: string
    title2v: string
    Total: string
    SubVtotal: string
    SubStotal: string
    porcertaje: string
    SubVporcertaje: string
    SubSporcertaje: string
    valor: number
    altura?: string
}

const SalesOverviewBalance = ({
    Total,
    SubVtotal,
    SubStotal,
    porcertaje,
    SubVporcertaje,
    SubSporcertaje,
    valor,
    title,
    title1v,
    title2v,
    altura
}: Props) => {
    return (
        <Card style={{ height: (altura) ? altura : '300px' }}>
            <CardContent>
                <div className='flex items-start justify-between gap-3'>
                    <div>
                        <Typography>{title}</Typography>
                        <Typography variant='h4'>{Total}</Typography>
                    </div>
                    <Typography color='success.main' className='font-medium'>
                        {porcertaje}
                    </Typography>
                </div>
                <div className='flex items-center justify-between mlb-[1.4375rem]'>
                    <div className='flex flex-col plb-2.25'>
                    </div>
                </div>
                <LinearProgress value={valor} color='info' variant='determinate' className='bs-2.5' />
            </CardContent>
        </Card>
    )
}

export default SalesOverviewBalance
