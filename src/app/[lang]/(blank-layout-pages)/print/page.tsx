'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// MUI Imports
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'

// Helper Imports
import { DatosPdfGeneracionTickets } from '@/libs/Tickets/TicketsMain'

const PrintTickets = () => {
  const Values = JSON.parse(localStorage.getItem('Values')!)
  
  const [datos, setDatos] = useState<any>({})
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    DatosPdfGeneracionTickets(Values.empresaId)
      .then(respuesta => {
        console.log(respuesta)
        setDatos(respuesta)
        setLoading(false)
       
      })
      .catch(error => {
        console.error('Error fetching data:', error)
        setLoading(false)
      })
  }, [])

  // const Token = params.get('Token')

  // Refs
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current && !loading) {
      initialized.current = true
      setTimeout(() => {
        window.print()
      }, 100)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading])

  // Check if datosOrdenTickets is an array and access the first item
  const datosOrdenTickets = Array.isArray(datos.datosOrdenTickets) ? datos.datosOrdenTickets[0] : {}
  const detalleOrdenTickets = Array.isArray(datos.detalleOrdenTickets) ? datos.detalleOrdenTickets : []

  if (loading) {
    return (
      <Grid container justifyContent='center' alignItems='center' style={{ height: '100vh' }}>
        <CircularProgress />
      </Grid>
    )
  }

  return (
    <Card>
      <CardContent>
        <Grid container spacing={2}>
          {/* Business Information */}
          <Grid item xs={12}>
            <Typography align='center' variant='h6'>
              {datosOrdenTickets?.empresa || 'Tennos Business (1222)'}
            </Typography>
            <Typography align='center'>{datosOrdenTickets?.direccion1}</Typography>
            <Typography align='center'>{datosOrdenTickets?.direccion2}</Typography>
            <Typography align='center'>{datosOrdenTickets?.direccion3}</Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* Title */}
          <Grid item xs={12}>
            <Typography align='center' variant='h5'>
              ENTREGA DE TICKETS PARA CONSUMO
            </Typography>
          </Grid>

          {/* Client Information */}
          <Grid item xs={12}>
            <Typography>Cliente: {datosOrdenTickets?.cliente || 'N/A'}</Typography>
            <Typography>RNC: {datosOrdenTickets?.rncCliente || 'N/A'}</Typography>
            <Typography>OrdenID: {datosOrdenTickets?.ordenid || 'N/A'}</Typography>
            <Typography>Orden capturada: {datosOrdenTickets?.ordencapturada || 'N/A'}</Typography>
            <Typography>Factura: {datosOrdenTickets?.factura || 'N/A'}</Typography>
            <Typography>Referencia: {datosOrdenTickets?.referencia || 'N/A'}</Typography>
            <Typography>Fecha: {new Date(datosOrdenTickets?.fecha).toLocaleString()}</Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* Ticket Details */}
          <Grid item xs={12}>
            <table width='100%' style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ border: '1px solid black', padding: '8px' }}>VALOR DEL TICKET</th>
                  <th style={{ border: '1px solid black', padding: '8px' }}>DESDE</th>
                  <th style={{ border: '1px solid black', padding: '8px' }}>HASTA</th>
                  <th style={{ border: '1px solid black', padding: '8px' }}>CANTIDAD ENTREGADA</th>
                  <th style={{ border: '1px solid black', padding: '8px' }}>VALOR TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {detalleOrdenTickets.map((item: any, index: number) => (
                  <tr key={index}>
                    <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>${item.valor}</td>
                    <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{item.desde}</td>
                    <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{item.hasta}</td>
                    <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>{item.cantidad}</td>
                    <td style={{ border: '1px solid black', padding: '8px', textAlign: 'center' }}>${item.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* Signatures */}
          <Grid item xs={12}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography>Entregados por:</Typography>
                <Typography>______________________________________</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>Cédula No: _______________________________</Typography>
                <Typography>Firma: __________________________________</Typography>
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12}>
            <Typography>Cédula No: _______________________________</Typography>
            <Typography>Firma: __________________________________</Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* Footer Information */}
          <Grid item xs={12}>
            <Typography variant='body2'>
              Tennos Business (1222) No se hace responsable del manejo de estos tickets de consumo. Desde el momento que
              son entregados, ** RNC NO EXISTE ** libera a Tennos Business (1222) de cualquier responsabilidad de robo,
              pérdida o mal trato de los tickets al momento de ser recibidos por el mismo.
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default PrintTickets
