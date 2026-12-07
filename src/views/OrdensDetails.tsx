'use client'
import { Box, Button, Card, CardContent, CardHeader, Grid, styled, Typography } from '@mui/material'

//import { useSearchParams } from 'next/navigation'

import OrdenesDetailTable from '@/components/E-Commerce/OrdensDetail'
import CustomAvatar from '@core/components/mui/Avatar'
import classnames from 'classnames'

import MuiTimeline from '@mui/lab/Timeline'
import type { TimelineProps } from '@mui/lab/Timeline'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { GetOrdenesDetalles, GetOrders, CountOrdersByClient } from '@/libs/ShoppingApi/OrdenesRequest'
import { GetAllDireccionUsuario } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { useEffect, useState } from 'react'
import type { OrdenType, productosType, OrderMountsType } from '@/types/apps/Shopping/Ordenes'

const getOrderCurrencyCode = (...sources: any[]) => {
  const rawCurrency = sources.reduce<string | undefined>((currency, source) => {
    return currency ?? source?.currency ?? source?.Currency ?? source?.moneda ?? source?.Moneda ?? source?.divisa ?? source?.Divisa
  }, undefined)

  const currencyCode = String(rawCurrency ?? 'DOP').toUpperCase()

  return currencyCode === 'USD' || currencyCode === 'DOP' ? currencyCode : 'DOP'
}

const formatOrderCurrency = (value: number, currencyCode: string) => {
  return new Intl.NumberFormat(currencyCode === 'USD' ? 'en-US' : 'es-DO', {
    style: 'currency',
    currency: currencyCode
  }).format(Number(value) || 0)
}


export default function OrdenesDetail() {
  const params = useParams()


  const search = useSearchParams()

  const orden = search.get('ordenId')

  const ordenId = orden ? Number(orden) : null

  const [data, setData] = useState<productosType[]>([])
  const [orderMounts, setOrderMounts] = useState<OrderMountsType | null>(null)


  const [dataCliente, setDataCliente] = useState<any>([
    {
      empresaId: 0,
      nombre: " ",
      Correo: "",
      Telefono: "",
      Imageurl: null,
      cantidadesordenes: 0
    }
  ])

  const [dataActivity, setDataActivity] = useState<any>([
    {
      ID: 15,
      Nombre: "Nuevo Pedido",
      Descripcion: "",
      IsEnable: false,
      id: 0,
      ordenid: 0,
      StatusID: 0,
      Fecha: "",
      Usuario: 0,
      Done: 0
    },
    {
      ID: 16,
      Nombre: "Recogida",
      Descripcion: "",
      IsEnable: false,
      id: 0,
      ordenid: 0,
      StatusID: 0,
      Fecha: "",
      Usuario: 0,
      Done: 0
    },
    {
      ID: 17,
      Nombre: "Preparando",
      Descripcion: "",
      IsEnable: false,
      id: 0,
      ordenid: 0,
      StatusID: 0,
      Fecha: "",
      Usuario: 0,
      Done: 0
    },
    {
      ID: 18,
      Nombre: "Despachado para entrega",
      Descripcion: "",
      IsEnable: false,
      id: 0,
      ordenid: 0,
      StatusID: 0,
      Fecha: "",
      Usuario: 0,
      Done: 0
    },
    {
      ID: 21,
      Nombre: "Entregado",
      Descripcion: "",
      IsEnable: false,
      id: 0,
      ordenid: 0,
      StatusID: 0,
      Fecha: "",
      Usuario: 0,
      Done: 0
    }
  ]
  )

  // const [dataActivityOrden, setdataActivityOrden] = useState<any>([])
  const [dataClient, setDataClient] = useState<OrdenType>()
  const [, setDataCountOrders] = useState<number>(0)
  const [valor, setValor] = useState<any>(null)
  const router = useRouter()

  const getItemEffectiveQty = (it: productosType) => {
    const uom = it.UOM ? String(it.UOM).trim().toUpperCase() : ''

    if (uom && uom !== 'UND' && it.QTYDecimal !== null && it.QTYDecimal !== undefined) {
      return Number(it.QTYDecimal) || 0
    }

    return Number(it.QTY ?? 1)
  }

  const subtotal = orderMounts?.Subtotal ?? data.reduce((acc, it) => acc + ((Number(it.Monto) || 0) * getItemEffectiveQty(it)), 0)
  const tarifaenvio = orderMounts?.TarifaEnvio ?? (data?.[0]?.TarifaEnvio ?? 0)
  const impuesto = orderMounts?.TotalITBIS ?? (data?.[0]?.ITBS ?? 0)
  const total = orderMounts?.Total ?? (data?.[0]?.Total ?? (Number(subtotal) + Number(tarifaenvio) + Number(impuesto)))
  const currencyCode = getOrderCurrencyCode(orderMounts, dataClient, data?.[0])

  // const cliente = dataClient?.Cliente || ''
  // const clienteid = dataClient?.ClienteID || 0
  const dirEnvio = dataClient?.DireccionEntrega || 'No tiene direccion de envio'

  // const ttlOrdersclient = dataCountOrders || 0
  // const tarjeta = dataClient?.Tarjeta
  // const correo = dataClient?.Correo

  const Timeline = styled(MuiTimeline)<TimelineProps>({
    paddingLeft: 0,
    paddingRight: 0,
    '& .MuiTimelineItem-root': {
      width: '100%',
      '&:before': {
        display: 'none'
      }
    }
  })

  const [direccionEnvio, setDireccionEnvio] = useState<string>('No tiene direccion de envio')

  useEffect(() => {
    try {
      const raw = localStorage.getItem('Values');

      setValor(raw ? JSON.parse(raw) : null)
    } catch {
      setValor(null)
    }
  }, [])

  useEffect(() => {
    if (!ordenId) return;

    GetOrdenesDetalles(ordenId)
      .then(result => {
        setData(result.order_details ?? [])
        setDataActivity(result.orden_Activity ?? [])
        setDataCliente(result.clientInfo ?? [])
        setOrderMounts(result.orderMounts?.[0] ?? null)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })

  }, [ordenId])

  useEffect(() => {
    if (!valor?.empresaId) return

    const params = {
      empresaid: valor.empresaId
    }

    GetOrders(params)
      .then(result => {
        setDataClient(result[0])
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [valor?.empresaId])

  useEffect(() => {
    if (!valor?.empresaId) return

    const params = {
      empresaid: valor.empresaId
    }

    CountOrdersByClient(params)
      .then(result => {
        setDataCountOrders(result?.[0]?.Total_Ordenes_Cliente ?? 0)
        console.log(result?.[0]?.Total_Ordenes_Cliente ?? 0)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [valor?.empresaId])

  useEffect(() => {
    const usuarioId = dataCliente?.[0]?.usuarioId ?? valor?.usuarioid

    if (!usuarioId) return

    GetAllDireccionUsuario(usuarioId)
      .then(result => {
        setDireccionEnvio(result?.[0]?.direccion ?? 'No tiene dirección de envío')
      })
      .catch(() => setDireccionEnvio('No tiene dirección de envío'))
  }, [dataCliente, valor?.usuarioid])

  function getTimeElapsed(startTimeString: any) {
    if (!startTimeString) {
      return "";
    }

    const startTime = new Date(startTimeString);
    const currentTime = new Date();

    if (isNaN(startTime.getTime())) {
      return "";
    }

    const timeDifference = currentTime.getTime() - startTime.getTime();
    const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

    if (days >= 365 * 50) {
      return "";
    }

    const hours = Math.floor((timeDifference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((timeDifference / (1000 * 60)) % 60);

    if (days >= 1) {
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours >= 1) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (minutes >= 0) {
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    }

    return "";
  }



  return (
    <div>
      <Grid item xs={4}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant='contained' color='error' sx={{ justifyContent: 'space-between' }}
            onClick={() => {
              router.push('/Shopping/Ordenes')
            }}>
            <i className={classnames('tabler-logout')} />
          </Button>
        </Box>
      </Grid>
      <br />
      <Grid container spacing={5}>
        <Grid item xs={8}>
          <Card style={{ display: 'flex', flexDirection: 'column', height: 'auto' }}>
            <CardContent style={{ flex: 1, overflowY: 'auto' }}>
              <Typography variant='h4'>
                {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.OrderDetails}
              </Typography>
              <br />
              <OrdenesDetailTable dataTable={data} currencyCode={currencyCode} />
            </CardContent>
            <CardContent style={{ paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}> {/* Ajusta el ancho según sea necesario */}
                <div style={{ width: '400px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Typography variant='h5'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Subtotal}
                    </Typography>
                    <Typography variant='h5'>
                      {formatOrderCurrency(subtotal, currencyCode)}
                    </Typography>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Typography variant='h5'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.TarifaEnvio}
                    </Typography>
                    <Typography variant='h5'>
                      {formatOrderCurrency(tarifaenvio, currencyCode)}
                    </Typography>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Typography variant='h5'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Impuesto}
                    </Typography>
                    <Typography variant='h5'>
                      {formatOrderCurrency(impuesto, currencyCode)}
                    </Typography>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Typography variant='h5'>
                      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Total}
                    </Typography>
                    <Typography variant='h5'>
                      {formatOrderCurrency(total, currencyCode)}
                    </Typography>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <br />
          <Card>
            <CardHeader
              title={TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Actividadenvio}
              titleTypographyProps={{ variant: 'h5' }}
              sx={{ '& .MuiCardHeader-avatar': { mr: 3 } }}
            />
            <CardContent>
              <Timeline>
                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot color={'error'} />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                      <Typography className='font-medium' color='text.primary'>
                        Orden fue Tomada (ID del pedido: #{orden})
                      </Typography>
                      <Typography className='caption'>
                        {dataActivity[0].Fecha}
                      </Typography>
                    </div>
                  </TimelineContent>
                </TimelineItem>

                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot color={dataActivity[1].Done === 1 ? 'info' : 'grey'} />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                      <Typography className='font-medium' color='text.primary'>
                        Orden Confirmada
                      </Typography>
                      <Typography className='caption'>
                        {getTimeElapsed(dataActivity[1].Fecha)}
                      </Typography>
                    </div>
                  </TimelineContent>
                </TimelineItem>
                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot color={dataActivity[2].Done === 1 ? 'info' : 'grey'} />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                      <Typography className='font-medium' color='text.primary'>
                        Listo para Recoger
                      </Typography>
                      <Typography className='caption'>
                        {getTimeElapsed(dataActivity[2].Fecha)}
                      </Typography>
                    </div>
                  </TimelineContent>
                </TimelineItem>

                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot color={dataActivity[4].Done === 1 ? 'success' : 'grey'} />
                  </TimelineSeparator>
                  <TimelineContent>
                    <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                      <Typography className='font-medium' color='text.primary'>
                        Entregado
                      </Typography>
                      <Typography className='caption'>
                        {getTimeElapsed(dataActivity[4].Fecha)}

                      </Typography>
                    </div>
                  </TimelineContent>
                </TimelineItem>

              </Timeline>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={4}>
          <Card style={{ height: '340px' }}>
            <CardContent>
              <Typography variant='h4'>
                Detalles del cliente
              </Typography>
              <br />

              <div className='flex items-center gap-2.5'>
                <CustomAvatar src='/images/avatars/1.png' size={32} />
                <div className='flex flex-col flex-wrap'>
                  <Typography variant='h5'>{`${dataCliente[0].nombre}`}</Typography>
                  <Typography>Customer</Typography>
                </div>
              </div>
              <br />

              <div className='flex items-center gap-2.5'>
                <CustomAvatar variant='circular' skin={'light'} size={32} color={'success'}>
                  <i className={classnames('tabler-shopping-cart', `text-[$30px]`)}></i>
                </CustomAvatar>
                <div className='flex flex-col flex-wrap'>
                  <Typography className='font-medium' color='text.primary'>
                    {`${dataCliente[0].cantidadesordenes} Orders`}
                  </Typography>
                </div>
              </div>
              <br />
              <div>
                <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                  <Typography className='font-medium' color='text.primary'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.ContactInfo}
                  </Typography>
                </div>
                <Typography>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Email}
                  {':  '}

                  {dataCliente[0].Correo}


                </Typography>
                <Typography>{TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Movil}
                  {':  '}
                  {dataCliente[0].Telefono}

                </Typography>
              </div>
            </CardContent>
          </Card>
          <br />
          <Card style={{ height: '400px' }}>
            <CardContent>
              <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                <Typography variant='h5' color='text.primary'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.DireccionEnvio}
                </Typography>
              </div>
              <div>
                <Typography className='font-medium' color='text.secundary' width={150}>
                  {direccionEnvio}
                </Typography>
              </div>
              <br />
              <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                <Typography variant='h5' color='text.primary'>
                  Delivery
                </Typography>
              </div>
              <div>
                <Typography className='font-medium' color='text.secundary' width={150}>
                  {dataCliente[0].DeliveryName === '' ? 'No tiene Delivery Asignado' : dataCliente[0].DeliveryName}
                </Typography>
              </div>
              <br />
              <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                <Typography variant='h5' color='text.primary'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.DireccionFacturacion}
                </Typography>
              </div>
              <div>
                <Typography className='font-medium' color='text.secundary' width={150}>
                  {`${dirEnvio}`}
                </Typography>

              </div>
              <br />
              <div>
                <Typography variant='h5' color='text.primary'>
                  Master Card
                </Typography>
                <Typography className='font-medium' color='text.secundary'>
                  Numero de Tarjeta: ****####
                  {/* {`XXXX-XXXX-XXXX-${tarjeta?.toString().slice(-4)}`} */}
                </Typography>
              </div>
            </CardContent>
          </Card>
          <br />
        </Grid>
      </Grid>
    </div>
  )
}
