/// MUI Imports
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

// Type Imports
import type { ThemeColor } from '@core/types'

type PayementStatusType = {
  text: string
  color: ThemeColor
}

type StatusChipColorType = {
  color: ThemeColor
}

export const paymentStatus: { [key: number]: PayementStatusType } = {
  1: { text: 'Paid', color: 'success' },
  2: { text: 'Pending', color: 'warning' },
  3: { text: 'Cancelled', color: 'secondary' }
}

export const statusChipColor: { [key: string]: StatusChipColorType } = {
  Delivered: { color: 'success' },
  'Out for Delivery': { color: 'primary' },
  'Ready to Pickup': { color: 'info' },
  Dispatched: { color: 'warning' }
}

const OrderDetailHeader = () => {
  // Vars
  return (
    <div className='flex flex-wrap justify-between sm:items-center max-sm:flex-col gap-y-4'>
      <div className='flex flex-col items-start gap-1'>
        <div className='flex items-center gap-2'>
          <Typography variant='h5'>{`Order #1`}</Typography>
          <Chip
            variant='tonal'
            label={'hi'}
            color={'primary'}
            size='small'
          />
          <Chip
            variant='tonal'
            label={'hi'}
            color={'primary'}
            size='small'
          />
        </div>
        <Typography>{`${new Date('9/9/2025').toDateString()}, UTC (ET)`}</Typography>
      </div>
    </div>
  )
}

export default OrderDetailHeader
