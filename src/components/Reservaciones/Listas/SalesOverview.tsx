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
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

const LinearProgress = styled(MuiLinearProgress)(() => ({
  '&.MuiLinearProgress-colorInfo': { backgroundColor: 'var(--mui-palette-primary-main)' },
  '& .MuiLinearProgress-bar': {
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0
  }
}))

type Props = {
  subheader: string
  Porcentaje: number
  Total: number
  PorcertanjeOrder: number
  TotalOrder: number
  PorcertanjeVisits: number
  TotalVisits: number
  width: string
  height: string
}

const SalesOverview = ({
  subheader,
  Porcentaje,
  Total,
  PorcertanjeOrder,
  PorcertanjeVisits,
  TotalOrder,
  TotalVisits,
  width,
  height
}: Props) => {
  return (
    <Card style={{ height: height, width: width }}>
      <CardContent>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <Typography>{subheader}</Typography>
            <Typography variant='h4'>${Total}k</Typography>
          </div>
          <Typography color='success.main' className='font-medium'>
            +{Porcentaje}%
          </Typography>
        </div>
        <div className='flex items-center justify-between gap-2 mlb-6'>
          <div className='flex flex-col plb-2.25'>
            <div className='flex items-center mbe-2.5 gap-x-[6px]'>
              <CustomAvatar skin='light' color='info' variant='rounded' size={24}>
                <i className='tabler-shopping-cart text-lg' />
              </CustomAvatar>
              <Typography>{TraduccionPages(useParams())?.Reseervaciones.ListadoCards.Resumen.orden}</Typography>
            </div>
            <Typography variant='h5'>{PorcertanjeOrder}%</Typography>
            <Typography variant='body2' color='text.disabled'>
              {TotalOrder}
            </Typography>
          </div>
          <Divider flexItem orientation='vertical'>
            <CustomAvatar skin='light' color='secondary' size={24} className='text-xs text-textDisabled bg-actionHover'>
              VS
            </CustomAvatar>
          </Divider>
          <div className='flex items-end flex-col plb-2'>
            <div className='flex items-center mbe-2 gap-x-[6px]'>
              <Typography color='text.secondary' className='m'>
                {TraduccionPages(useParams())?.Reseervaciones.ListadoCards.Resumen.visitas}
              </Typography>
              <CustomAvatar skin='light' variant='rounded' size={24} color='primary'>
                <i className='tabler-link text-lg' />
              </CustomAvatar>
            </div>
            <Typography variant='h5'>{PorcertanjeVisits}%</Typography>
            <Typography variant='body2' color='text.disabled'>
              {TotalVisits}
            </Typography>
          </div>
        </div>
        <LinearProgress value={65} color='info' variant='determinate' className='bs-2.5' />
      </CardContent>
    </Card>
  )
}

export default SalesOverview
