'use client'

import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import TableOrdenes from '@/components/E-Commerce/Ordenes/TableOrdenes'
import OrdersNavigation from '@/components/E-Commerce/Ordenes/OrdersNavigation'
import RestriccionesDeVenta from '@/components/E-Commerce/Ordenes/RestriccionesDeVenta'
import ReporteCierre from '@/components/E-Commerce/Ordenes/ReporteCierre/ReporteCierre'
import { useTour } from '@reactour/tour'

/*
  Referencias comentadas (no borrar):
  import { TraduccionPages } from '@/utils/TraduccionPages'
  import { Avatar, Card, CardContent, Divider, Grid, Typography, useMediaQuery } from '@mui/material'
  import type { Theme } from '@mui/material/styles'
  import classnames from 'classnames'
  import { CountOrdersByStatus } from '@/libs/ShoppingApi/OrdenesRequest'
*/

// interface StatusCount {
//   StatusID: number
//   Total_Ordenes: number
// }

// interface StatusInfo {
//   label: string
//   icon: string
// }

function Ordenes() {
  // TOUR
  const { setIsOpen, setCurrentStep } = useTour()

  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'
  const params = useParams()

  // const valor = JSON.parse(localStorage.getItem('Values')!)

  // const [statusCounts, setStatusCounts] = useState<StatusCount[]>([])

//TraduccionPages(useParams())?.Compras.CategoriaTabla.Pago

  // const statusMap: Record<number, StatusInfo> = {
  //   15: {
  //     label: 'Nuevos Pedidos',
  //     icon: 'tabler-calendar-time'
  //   },
  //   20: {
  //     label: 'Recogida',

  //     icon: 'tabler-wallet'
  //   },
  //   19: {
  //     label: 'En Salida para Entrega',

  //     icon: 'tabler-truck-delivery'
  //   },
  //   21: {
  //     label: 'Entregado',

  //     icon: 'tabler-checks'
  //   },
  // }

  // const isBelowMdScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'))
  // const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  // useEffect(() => {
  //   const params = {
  //     empresaid: valor.empresaId
  //   }

  //   CountOrdersByStatus(params)
  //     .then(result => {
  //       setStatusCounts(result)
  //     })
  //     .catch(error => {
  //       console.error('Error fetching states:', error)
  //     })
  // }, [valor.empresaId])

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
      localStorage.setItem('currentStep', String(0))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const tabContentList = {
    ListadoDeOrdenes: <TableOrdenes tableData={[]} params={params} />,
    RestriccionesDeVenta: <RestriccionesDeVenta />,
    ReporteDeCierre: <ReporteCierre />
  }

  return (
    <>
      {/*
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
      */}

      <OrdersNavigation tabContentList={tabContentList} />
    </>
  )
}

export default Ordenes
