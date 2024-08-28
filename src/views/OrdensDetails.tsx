'use client'
import { Box, Card, CardContent, CardHeader, Grid, Link, Typography } from '@mui/material'

//import { useSearchParams } from 'next/navigation'

import OrdenesDetailTable from '@/components/E-Commerce/OrdensDetail'
import CustomAvatar from '@core/components/mui/Avatar'
import classnames from 'classnames'

import Timeline from '@mui/lab/Timeline'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams, useSearchParams } from 'next/navigation'
import { GetOrdenesDetalles } from '@/libs/ShoppingApi/OrdenesRequest'
import { useEffect, useState } from 'react'
import type { productosType } from '@/types/apps/Shopping/Ordenes'

export default function OrdenesDetail() {
  const params = useParams()

  const search = useSearchParams()

  const orden = search.get('orden')
  const [data, setData] = useState<productosType>()

  useEffect(() => {
    GetOrdenesDetalles(orden)
      .then(result => {
        setData(result[0])
        console.log('dattaaaaaaaa', result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [orden])
  const subtotal = data?.Monto || 0
  const impuesto = data?.ITBS || 0
  const tarifaenvio = data?.TarifaEnvio || 0
  const total = data?.Total || 0

  return (
    <div style={{ display: 'flex' }}>
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={5}>
          <Grid item xs={8}>
            <Card style={{ height: '540px' }}>
              <CardContent>
                <Typography variant='h4'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.OrderDetails}
                </Typography>
                <br />
                <OrdenesDetailTable dataTable={[{}]} />
                <br />

                <div style={{ float: 'right' }}>
                  <div style={{ display: 'flex' }}>
                    <Typography variant='h5' style={{ paddingRight: '70px' }}>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Subtotal}
                    </Typography>{' '}
                    <Typography variant='h5' style={{ marginLeft: '75px' }}>{`$${subtotal}`}</Typography>
                  </div>

                  <div style={{ display: 'flex' }}>
                    <Typography variant='h5' style={{ paddingRight: '20px' }}>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.TarifaEnvio}
                    </Typography>{' '}
                    <Typography variant='h5' style={{ marginLeft: '75px' }}>
                      {`$${tarifaenvio}`}
                    </Typography>
                  </div>

                  <div style={{ display: 'flex' }}>
                    <Typography variant='h5'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Impuesto}
                    </Typography>{' '}
                    <Typography style={{ marginLeft: '140px' }} variant='h5'>
                      {`$${impuesto}`}
                    </Typography>
                  </div>

                  <div style={{ display: 'flex' }}>
                    <Typography variant='h5'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Total}
                    </Typography>{' '}
                    <Typography style={{ marginLeft: '176px' }} variant='h5'>
                      {`$${total}`}
                    </Typography>
                  </div>
                </div>
              </CardContent>
            </Card>
            <br />
            <Card style={{ height: '700px' }}>
              <CardHeader></CardHeader>
              <CardContent>
                <Typography variant='h4'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Actividadenvio}
                </Typography>
                <div style={{ marginLeft: '-800px' }}>
                  <br />
                  <Timeline>
                    <TimelineItem>
                      <TimelineSeparator>
                        <TimelineDot color='primary' />
                        <TimelineConnector />
                      </TimelineSeparator>
                      <TimelineContent>
                        <div className='flex flex-wrap items-center justify-between gap-x-1 mbe-2.5'>
                          <Typography className='font-medium' color='text.primary'>
                            Order was placed (Order ID: #32543)
                          </Typography>
                          <Typography variant='caption' color='text.disabled'>
                            12 min ago
                          </Typography>
                        </div>
                        <Typography className='mbe-2'>Your order has been placed successfully</Typography>
                      </TimelineContent>
                    </TimelineItem>
                    <TimelineItem>
                      <TimelineSeparator>
                        <TimelineDot color='primary' />
                        <TimelineConnector />
                      </TimelineSeparator>
                      <TimelineContent>
                        <div className='flex flex-wrap items-center justify-between gap-x-1 mbe-2.5'>
                          <Typography className='font-medium' color='text.primary'>
                            Pick-Up
                          </Typography>
                          <Typography variant='caption' color='text.disabled'>
                            12 min ago
                          </Typography>
                        </div>
                        <Typography className='mbe-2'>Pick-up scheduled with courier</Typography>
                      </TimelineContent>
                    </TimelineItem>
                    <TimelineItem>
                      <TimelineSeparator>
                        <TimelineDot color='primary' />
                        <TimelineConnector />
                      </TimelineSeparator>
                      <TimelineContent>
                        <div className='flex flex-wrap items-center justify-between gap-x-1 mbe-2.5'>
                          <Typography className='font-medium' color='text.primary'>
                            Dispatched
                          </Typography>
                          <Typography variant='caption' color='text.disabled'>
                            12 min ago
                          </Typography>
                        </div>
                        <Typography className='mbe-2'>Item has been picked up by courier</Typography>
                      </TimelineContent>
                    </TimelineItem>
                    <TimelineItem>
                      <TimelineSeparator>
                        <TimelineDot color='primary'></TimelineDot>
                        <TimelineConnector />
                      </TimelineSeparator>
                      <TimelineContent>
                        <div className='flex flex-wrap items-center justify-between gap-x-1 mbe-2.5'>
                          <Typography className='font-medium' color='text.primary'>
                            Package Arrived
                          </Typography>
                          <Typography variant='caption' color='text.disabled'>
                            12 min ago
                          </Typography>
                        </div>
                        <Typography className='mbe-2'>Package arrived at an Amazon facility, NY</Typography>
                      </TimelineContent>
                    </TimelineItem>
                    <TimelineItem>
                      <TimelineSeparator>
                        <TimelineDot color='primary'></TimelineDot>
                        <TimelineConnector />
                      </TimelineSeparator>
                      <TimelineContent>
                        <div className='flex flex-wrap items-center justify-between gap-x-1 mbe-2.5'>
                          <Typography className='font-medium' color='text.primary'>
                            Dispached for Delivery
                          </Typography>
                          <Typography variant='caption' color='text.disabled'>
                            12 min ago
                          </Typography>
                        </div>
                        <Typography className='mbe-2'>Package has left at an Amazon facility, NY</Typography>
                      </TimelineContent>
                    </TimelineItem>
                    <TimelineItem>
                      <TimelineSeparator>
                        <TimelineDot color='grey'></TimelineDot>
                        <TimelineConnector />
                      </TimelineSeparator>
                      <TimelineContent>
                        <div className='flex flex-wrap items-center justify-between gap-x-1 mbe-2.5'>
                          <Typography className='font-medium' color='text.primary'>
                            Delivery
                          </Typography>
                          <Typography variant='caption' color='text.disabled'>
                            12 min ago
                          </Typography>
                        </div>
                        <Typography className='mbe-2'>Package will be delivered by tomorrow</Typography>
                      </TimelineContent>
                    </TimelineItem>
                  </Timeline>
                </div>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={4}>
            <Card style={{ height: '340px' }}>
              <CardContent>
                <Typography variant='h4'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Detallespersonalizados}
                </Typography>
                <br />

                <div className='flex items-center gap-2.5'>
                  <CustomAvatar src='/images/avatars/1.png' size={32} />
                  <div className='flex flex-col flex-wrap'>
                    <Typography variant='h5'>Shammus Tuttle</Typography>
                    <Typography>Custumer ID: #1224</Typography>
                  </div>
                </div>
                <br />

                <div className='flex items-center gap-2.5'>
                  <CustomAvatar variant='circular' skin={'light'} size={32} color={'success'}>
                    <i className={classnames('tabler-shopping-cart', `text-[$30px]`)}></i>
                  </CustomAvatar>
                  <div className='flex flex-col flex-wrap'>
                    <Typography className='font-medium' color='text.primary'>
                      12 Orders
                    </Typography>
                  </div>
                </div>
                <br />
                <div>
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.ContactInfo}
                    </Typography>
                    <Typography variant='caption' color='blue'>
                      <Link href={'#'}>{TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit}</Link>
                    </Typography>
                  </div>
                  <Typography>{TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Email} </Typography>
                  <Typography>{TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Movil}</Typography>
                </div>
              </CardContent>
            </Card>
            <br />
            <Card style={{ height: '240px' }}>
              <CardContent>
                <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                  <Typography variant='h5' color='text.primary'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.DireccionEnvio}
                  </Typography>
                  <Typography variant='caption' color='blue'>
                    <Link href={'#'}>{TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit}</Link>
                  </Typography>
                </div>
                <br />
                <div style={{ marginTop: '20px' }}>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    45 Roker Terracer
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    Latheronwheel
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    KW5 8NW, London
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    UK
                  </Typography>
                </div>
              </CardContent>
            </Card>
            <br />
            <Card style={{ height: '340px' }}>
              <CardContent>
                <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                  <Typography variant='h5' color='text.primary'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.DireccionFacturacion}
                  </Typography>
                  <Typography variant='caption' color='blue'>
                    <Link href={'#'}>{TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit}</Link>
                  </Typography>
                </div>
                <div style={{ marginTop: '30px' }}>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    45 Roker Terracer
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    Latheronwheel
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    KW5 8NW, London
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {' '}
                    UK
                  </Typography>
                </div>

                <div style={{ marginTop: '40px' }}>
                  <Typography variant='h5' color='text.primary'>
                    {' '}
                    MasterCard
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    Card Number: *******4219
                  </Typography>
                </div>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </div>
  )
}
