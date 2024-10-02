'use client'

// import { TraduccionPages } from '@/utils/TraduccionPages'
import { Avatar, Card, CardContent, Divider, Grid, Typography, useMediaQuery } from '@mui/material'
import { useParams } from 'next/navigation'
import type { Theme } from '@mui/material/styles'
import classnames from 'classnames'
import { useEffect, useState } from 'react'
import TableOrdenes from '@/components/E-Commerce/TableOrdenes'
import { CountOrdersByStatus } from '@/libs/ShoppingApi/OrdenesRequest'
import { useTour } from '@reactour/tour'
import { TraduccionPages } from '@/utils/TraduccionPages'

interface StatusCount {
  StatusID: number
  Total_Ordenes: number
}

interface StatusInfo {
  label: string
  icon: string
}

function Ordenes() {
  // TOUR
  const { setIsOpen, setCurrentStep } = useTour()

  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [statusCounts, setStatusCounts] = useState<StatusCount[]>([])


  const statusMap: Record<number, StatusInfo> = {
    4: {
      label: TraduccionPages(useParams())?.Compras.CategoriaTabla.Pagos,
      icon: 'tabler-calendar-time'
    },
    2: {
      label: TraduccionPages(useParams())?.Compras.CategoriaTabla.Completados,

      icon: 'tabler-checks'
    },
    5: {
      label: TraduccionPages(useParams())?.Compras.CategoriaTabla.Reembolsados,

      icon: 'tabler-wallet'
    },
    3: {
      label: TraduccionPages(useParams())?.Compras.CategoriaTabla.Fallido,

      icon: 'tabler-alert-octagon'
    }
  }

  const isBelowMdScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'))
  const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    CountOrdersByStatus(params)
      .then(result => {
        setStatusCounts(result)
        console.log('Datos a traer', result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [valor.empresaId])

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
      localStorage.setItem('currentStep', String(0))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  return (
    <>
      <Card>
        <CardContent className='step-2'>
          <Grid container spacing={6}>
            {statusCounts.map((statusCount, index) => {
              const { StatusID, Total_Ordenes } = statusCount
              const statusInfo = statusMap[StatusID]

              if (!statusInfo) return null // Evita renderizar si no hay info para el StatusID

              return (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={3}
                  key={StatusID}
                  className={classnames({
                    '[&:nth-of-type(odd)>div]:pie-6 [&:nth-of-type(odd)>div]:border-ie':
                      isBelowMdScreen && !isBelowSmScreen,
                    '[&:not(:last-child)>div]:pie-6 [&:not(:last-child)>div]:border-ie': !isBelowMdScreen
                  })}
                >
                  <div className='flex justify-between items-center'>
                    <div className='flex flex-col'>
                      <Typography variant='h4'>{Total_Ordenes}</Typography>
                      <Typography>{statusInfo.label}</Typography>
                    </div>
                    <Avatar variant='rounded' className='is-[42px] bs-[42px]'>
                      <i className={classnames(statusInfo.icon, 'text-[26px]')}></i>
                    </Avatar>
                  </div>
                  {isBelowMdScreen && !isBelowSmScreen && index < statusCounts.length - 1 && (
                    <Divider
                      className={classnames('mbs-6', {
                        'mie-6': index % 2 === 0
                      })}
                    />
                  )}
                  {isBelowSmScreen && index < statusCounts.length - 1 && <Divider className='mbs-6' />}
                </Grid>
              )
            })}
          </Grid>
        </CardContent>
      </Card>
        <br/>

        <TableOrdenes tableData={[]} params={useParams()} />
    </>
  )
}

export default Ordenes
