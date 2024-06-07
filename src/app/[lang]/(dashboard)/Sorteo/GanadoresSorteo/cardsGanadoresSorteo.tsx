'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'

// import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles'

// Third-party Imports
import classnames from 'classnames'
import CustomAvatar from '@core/components/mui/Avatar'
import { useEffect, useState } from 'react'

// Vars
const CardData = [
  /*
  {
    title: 24,
    subtitle: 'Clients',
    icon: 'tabler-user'
  },
  */
  {
    title: 0,
    subtitle: 'Ganadores',
    icon: 'tabler-pennant'
  },
  {
    title: 0,
    subtitle: 'Premios Otorgados',
    icon: 'tabler-trophy'
  }

  /*
  {
    title: '$2.46k',
    subtitle: 'Paid',
    icon: 'tabler-checks'
  },
  {
    title: '$876',
    subtitle: 'Unpaid',
    icon: 'tabler-circle-off'
  }
  */
]

type Cards = {
  title?: number
  subtitle?: string
  icon?: string
}

const CalculateWinnersTotals = function (tableData: any[]) {
  const result = tableData.reduce((sum, current) => sum + current.cantidad_premio, 0)

  return result
}

const CardsGanadoresSorteo = ({ TableData }: { TableData: any[] }) => {
  const [cards, setcards] = useState<Cards[]>([])

  // Hooks

  const isBelowMdScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'))
  const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  useEffect(() => {
    if (TableData.length > 0) {
      const total = CalculateWinnersTotals(TableData)

      CardData[0].title = total
      CardData[1].title = total
      setcards(CardData)
    }
  }, [TableData])

  return (
    <Card>
      <CardContent>
        <Grid container spacing={6}>
          {cards.map((item, index) => (
            <Grid
              item
              xs={12}
              sm={6}
              md={3}
              key={index}
              className={classnames({
                '[&:nth-of-type(odd)>div]:pie-6 [&:nth-of-type(odd)>div]:border-ie':
                  isBelowMdScreen && !isBelowSmScreen,
                '[&:not(:last-child)>div]:pie-6 [&:not(:last-child)>div]:border-ie': !isBelowMdScreen
              })}
            >
              <div className='flex justify-between items-center'>
                <div className='flex flex-col'>
                  <Typography variant='h4'>{item.title}</Typography>
                  <Typography>{item.subtitle}</Typography>
                </div>
                <CustomAvatar variant='rounded' skin='light' size={28} color='warning'>
                  <i className={classnames(item.icon, 'text-[26px]')}></i>
                </CustomAvatar>
              </div>
              {isBelowMdScreen && !isBelowSmScreen && index < cards.length - 2 && (
                <Divider
                  className={classnames('mbs-6', {
                    'mie-6': index % 2 === 0
                  })}
                />
              )}
              {isBelowSmScreen && index < cards.length - 1 && <Divider className='mbs-6' />}
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  )
}

export default CardsGanadoresSorteo
