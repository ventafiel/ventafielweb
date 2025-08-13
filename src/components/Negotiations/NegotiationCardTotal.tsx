'use client'

// MUI Imports
// import MuiCard from '@mui/material/Card'

import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// import { styled } from '@mui/material/styles'
// import type { CardProps } from '@mui/material/Card'

// Third-party Imports
import classnames from 'classnames'

// Types Imports
// import type { ThemeColor } from '@core/types'

// import type { CardStatsHorizontalWithBorderProps } from '@/types/pages/widgetTypes'
import type { ColumnType } from '@/types/apps/kanbanTypes';

//Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

// type Props = CardProps & {
//   color: ThemeColor
// }

// const Card = styled(MuiCard)<Props>(({ color }) => ({
//   transition: 'border 0.3s ease-in-out, box-shadow 0.3s ease-in-out, margin 0.3s ease-in-out',
//   borderBottomWidth: '2px',
//   borderBottomColor: `var(--mui-palette-${color}-darkerOpacity)`,
//   '[data-skin="bordered"] &:hover': {
//     boxShadow: 'none'
//   },
//   '&:hover': {
//     borderBottomWidth: '3px',
//     borderBottomColor: `var(--mui-palette-${color}-main) !important`,
//     boxShadow: 'var(--mui-customShadows-lg)',
//     marginBlockEnd: '-1px'
//   }
// }))

type props = {
   column: ColumnType,
   tasklength: number,
   taskMonto: string,
}

const NegotiationCardTotal = (props: props) => {
  // Props
  const { tasklength, taskMonto, column} = props
  const { icon, color, title } = column

  return (

    // <Card color={color || 'primary'}>
      <CardContent className='flex flex-col gap-1'>
    <>
        <div className='flex items-center gap-4'>
          <CustomAvatar size={30} color={color} skin='light' variant='rounded'>
            <i className={classnames(icon, 'text-[18px]')} />
          </CustomAvatar>
          <Typography variant='body2' color='text.disabled'>
              Monto:
            </Typography>
        </div>
        <div className='flex items-center gap-4'>
           <Typography  variant='h6' fontWeight='bold'>{taskMonto}</Typography>
        </div>
        <div className='flex flex-col gap-1'>
          <Typography>{title}</Typography>
          <div className='flex items-center gap-2'>
             <Typography variant='body2' color='text.disabled'>
              Negociaciones:
            </Typography>
          </div>
          <div className='flex items-center gap-2'>
            <Typography
              color='text.primary'
              fontWeight='bold'
            >{tasklength}
            </Typography>
           
          </div>
        </div>
      </>

      </CardContent>

    // </Card>
  )
}

export default NegotiationCardTotal