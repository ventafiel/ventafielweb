'use client'
import { Box, Button, Card, CardContent, CardHeader, Grid, Typography } from '@mui/material'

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
import { GetOrdenesDetalles, GetOrders, CountOrdersByClient } from '@/libs/ShoppingApi/OrdenesRequest'
import { useEffect, useState } from 'react'
import type { OrdenType, productosType,ActivityOption } from '@/types/apps/Shopping/Ordenes'
import { useRouter } from 'next/navigation'

export default function OrdenesDetail() {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const search = useSearchParams()

  const orden = search.get('orden')
  const [data, setData] = useState<productosType>()
  const [dataActivityOrden, setdataActivityOrden] = useState<any>([])
  const [dataClient, setDataClient] = useState<OrdenType>()
  const [dataCountOrders, setDataCountOrders] = useState<number>(0)
  const router = useRouter()

  const subtotal = data?.Monto || 0
  const impuesto = data?.ITBS || 0
  const tarifaenvio = data?.TarifaEnvio || 0
  const total = data?.Total || 0
  const cliente = dataClient?.Cliente || ''
  const clienteid = dataClient?.ClienteID || 0
  const dirEnvio = dataClient?.DireccionEntrega || 'No tiene direccion de envio'
  const ttlOrdersclient = dataCountOrders || 0
  // const tarjeta = dataClient?.Tarjeta
  const correo = dataClient?.Correo

  useEffect(() => {
    GetOrdenesDetalles(orden)
      .then(result => {
        setData(result.order_details[0])
        setdataActivityOrden(result.orden_Activity)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
      
  }, [orden])

  useEffect(() => {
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
  }, [valor.empresaId])

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    CountOrdersByClient(params)
      .then(result => {
        setDataCountOrders(result[0].Total_Ordenes_Cliente)
        console.log(result[0].Total_Ordenes_Cliente)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [valor.empresaId])

  return (
    <div style={{ display: 'flex' }}>
      <Box sx={{ flexGrow: 1 }}>
      <Grid item xs={4}>
  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
    <Button variant='contained' color='error' sx={{ justifyContent: 'space-between' }} onClick={()=>{
        router.push('/Shopping/Ordenes')

      // window.location.reload()
    }}>
      <i className={classnames('tabler-logout')} />
    </Button>
  </Box>
</Grid>
<br/>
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

                <div style={{ float: 'right', width: '400px' }}> {/* Ajusta el ancho según sea necesario */}
  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
    <Typography variant='h5'>
      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Subtotal}
    </Typography>
    <Typography variant='h5'>
      {`$${subtotal}`}
    </Typography>
  </div>

  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
    <Typography variant='h5'>
      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.TarifaEnvio}
    </Typography>
    <Typography variant='h5'>
      {`$${tarifaenvio}`}
    </Typography>
  </div>

  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
    <Typography variant='h5'>
      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Impuesto}
    </Typography>
    <Typography variant='h5'>
      {`$${impuesto}`}
    </Typography>
  </div>

  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
    <Typography variant='h5'>
      {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Total}
    </Typography>
    <Typography variant='h5'>
      {`$${total}`}
    </Typography>
  </div>
</div>

              </CardContent>
            </Card>
            <br />
            <Card >
              <CardHeader></CardHeader>
              <CardContent>
                <Typography variant='h4'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Actividadenvio}
                </Typography>
                <div style={{ marginLeft: '-650px' }}>
                  <br />
                  <Timeline>

                  {dataActivityOrden?.length > 0 ? (
        dataActivityOrden.map((option:ActivityOption) => (
          <TimelineItem key={option.ID}> {/* Asegúrate de usar una clave única */}
            <TimelineSeparator>
              <TimelineDot color={option?.Done === 1 ?  'primary' : 'secondary'} />
              <TimelineConnector />
            </TimelineSeparator>
            <TimelineContent>
              <div className='flex flex-wrap items-center justify-between gap-x-1 mbe-2.5'>
                <Typography className='font-medium' color= 'text.primary'>
                  {option.Nombre }
                </Typography>
              </div>
              <Typography className='mbe-2'>
                {option.Descripcion}
              </Typography>
            </TimelineContent>
          </TimelineItem>
        ))
      ) : (
        <Typography variant='body1'>No hay actividad disponible para esta orden.</Typography>
      )}
                    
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
                    <Typography variant='h5'>{`${cliente}`}</Typography>
                    <Typography>Custumer ID: {`#${clienteid}`}</Typography>
                  </div>
                </div>
                <br />

                <div className='flex items-center gap-2.5'>
                  <CustomAvatar variant='circular' skin={'light'} size={32} color={'success'}>
                    <i className={classnames('tabler-shopping-cart', `text-[$30px]`)}></i>
                  </CustomAvatar>
                  <div className='flex flex-col flex-wrap'>
                    <Typography className='font-medium' color='text.primary'>
                      {`${ttlOrdersclient} Orders`}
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
                    {`${correo}`}{' '}
                  </Typography>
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
                </div>
                <br />
                <div style={{ marginTop: '20px' }}>
                  <Typography className='font-medium' color='text.primary'>
                    {`${dirEnvio}`}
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
                </div>
                <div style={{ marginTop: '30px' }}>
                  <Typography className='font-medium' color='text.primary'>
                    {`${dirEnvio}`}
                  </Typography>
                </div>

                <div style={{ marginTop: '40px' }}>
                  <Typography variant='h5' color='text.primary'>
                    Metodo de Pago 
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {dataClient?.Pago}
                    {/* {`XXXX-XXXX-XXXX-${tarjeta?.toString().slice(-4)}`} */}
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
