'use client'

import CardPrincipalGeneracion from '@/components/Tickets/CardPrincipalGeneracion'
import FiltrosGeneracionTickets from '@/components/Tickets/FiltrosGeneracionTickets'
import DatosClienteTickets from '@/components/Tickets/DatosClienteTickets'
import TableTicketsGenerar from '@/components/Tickets/TableTicketsGenerar'
import TicketDatosGenerador from '@/components/Tickets/TicketDatosGenerador'
import { Grid, Button, CircularProgress, Box } from '@mui/material'
import { useEffect, useState } from 'react'
import { GenerarTicketsAPi, GetTicketsCards } from '@/libs/Tickets/TicketsMain'
import Alert from '@mui/material/Alert'
import type { ThemeColor } from '@core/types'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'

const initialState = {
  ticketsACrear: [{ monto: 0, cantidad: 0, total: 0 }],
  empresaid: 0,
  clienteid: 0,
  fechaVence: '',
  activo: 0,
  ordenCapturada: '',
  factura: '',
  referencia: '',
  usuarioid: 0
}

type DataType = {
  icon: string
  stats: string
  title: string
  color: ThemeColor
}
type TicketData = {
  total: number
  count: number
}
type TicketVendidoPorMes = {
  months: string
  total: number
}
type TicketsResponse = {
  activeTicketsThisYear: TicketData
  inactiveTicketsThisYear: TicketData
  consumedTicketsThisYear: TicketData
  ticketsThisYear: TicketData
  clientesTickets: TicketData
  newClient: number
  ticketVendidosPorMes: TicketVendidoPorMes[]
  activeTicketsPorcentage: number
  inactiveTicketsPorcentage: number
  consumedTicketsPorcentage: number
}

export default function GenerarTickets() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(11)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const params = useParams()

  const [parametrosPost, setparametrosPost] = useState(initialState)
  const [loading, setLoading] = useState(false)

  const initialTicketsResponse: TicketsResponse = {
    activeTicketsThisYear: {
      total: 0,
      count: 0
    },
    inactiveTicketsThisYear: {
      total: 0,
      count: 0
    },
    ticketsThisYear: {
      total: 0,
      count: 0
    },
    consumedTicketsThisYear: {
      total: 0,
      count: 0
    },

    clientesTickets: {
      total: 0,
      count: 0
    },
    newClient: 0,
    ticketVendidosPorMes: [],
    activeTicketsPorcentage: 0,
    inactiveTicketsPorcentage: 0,
    consumedTicketsPorcentage: 0
  }

  const [ticketsCardsRequest, setticketsCardsRequest] = useState<TicketsResponse>(initialTicketsResponse)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [validateAmountsFn, setValidateAmountsFn] = useState<(() => boolean) | null>(null)

  const handleValueChangeCantidad = (index: any, newValue: any, valor: any) => {
    setparametrosPost(prevState => {
      const updatedTickets = [...prevState.ticketsACrear]
      const updatedTicket = { ...updatedTickets[index] }

      updatedTicket.total = valor * newValue
      updatedTicket.cantidad = newValue
      updatedTicket.monto = valor
      updatedTickets[index] = updatedTicket

      return {
        ...prevState,
        ticketsACrear: updatedTickets
      }
    })
  }

  handleValueChangeCantidad.validateAmounts = (validateFn: () => boolean) => {
    setValidateAmountsFn(() => validateFn)
  }

  const FiltroChange = (key: any, value: any) => {
    setparametrosPost(prevState => ({
      ...prevState,
      [key]: value
    }))
  }

  useEffect(() => {
    console.log(parametrosPost, 'estado del formulario')
  }, [parametrosPost])

  const handleOnclick = () => {
    // Validacion antes de enviar
    if (!validateAmountsFn || !validateAmountsFn()) {
      setAlert({
        message: 'Debe ingresar cantidades y calcular los montos antes de generar los tickets',
        severity: 'warning'
      })
      setTimeout(() => {
        setAlert(null)
      }, 5000)

      return
    }

    setLoading(true)
    GenerarTicketsAPi(parametrosPost)
      .then(respuesta => {
        console.log(respuesta)
        setAlert({ message: 'Tickets Creados Correctamente', severity: 'success' })
        setTimeout(() => {
          setAlert(null)
          window.open('/print', '_blank')
        }, 5000)
      })
      .catch(error => {
        console.error('Error generating tickets:', error)
        const errorMessage = error?.message || error?.toString() || 'Error desconocido al generar tickets'

        setAlert({ message: errorMessage, severity: 'error' })
        setTimeout(() => {
          setAlert(null)
        }, 5000)
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const fetchCardsData = async () => {
    try {
      const response = await GetTicketsCards(valor.empresaId)

      setticketsCardsRequest(response)
    } catch (error) {
      console.error('Error fetching tickets cards data:', error)
    }
  }

  useEffect(() => {
    fetchCardsData()
  }, [])

  // const response = as any

  const data: DataType[] = [
    {
      stats: String(
        ticketsCardsRequest.activeTicketsThisYear.count +
        ticketsCardsRequest.inactiveTicketsThisYear.count +
        ticketsCardsRequest.consumedTicketsThisYear.count
      ),
      title: TraduccionPages(params)?.Tickets.TicketsCardPrincipal.Titulo1,
      color: 'primary',
      icon: 'tabler-chart-pie-2'
    },
    {
      color: 'info',
      stats: String(ticketsCardsRequest.consumedTicketsThisYear.count),
      title: TraduccionPages(params)?.Tickets.TicketsCardPrincipal.Titulo2,
      icon: 'tabler-users'
    },
    {
      color: 'error',
      stats: String(ticketsCardsRequest.activeTicketsThisYear.count),
      title: TraduccionPages(params)?.Tickets.TicketsCardPrincipal.Titulo3,
      icon: 'tabler-shopping-cart'
    },
    {
      stats: String(ticketsCardsRequest.inactiveTicketsThisYear.count),
      color: 'success',
      title: TraduccionPages(params)?.Tickets.TicketsCardPrincipal.Titulo4,
      icon: 'tabler-currency-dollar'
    }
  ]

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Grid container spacing={2} alignItems='stretch' className='step-12'>
        {/* Left Side */}
        <Grid item xs={12} md={6} container spacing={2} direction='column'>
          <Grid item>
            <Box sx={{ width: '95%' }}>
              <CardPrincipalGeneracion data={data} />
            </Box>
          </Grid>
          <Grid item>
            <Box sx={{ width: '95%' }}>
              <TableTicketsGenerar handleValueChangeCantidad={handleValueChangeCantidad} />
            </Box>
          </Grid>
        </Grid>
        <Grid item xs={12} md={6} container spacing={2} direction='column'>
          <Grid item>
            <Box>
              <TicketDatosGenerador FiltroChange={FiltroChange} />
            </Box>
          </Grid>
          <Grid item>
            <Box>
              <FiltrosGeneracionTickets FiltroChange={FiltroChange} />
            </Box>
          </Grid>
          <Grid item>
            <Box>
              <DatosClienteTickets clienteid={parametrosPost.clienteid} empresaid={parametrosPost.empresaid} />
            </Box>
          </Grid>
          <Grid item>
            <Box sx={{ width: '30%' }}>
              <Button
                variant='contained'
                color='primary'
                fullWidth
                onClick={handleOnclick}
                disabled={loading}
                sx={{
                  pointerEvents: loading ? 'none' : 'auto',
                  opacity: loading ? 0.6 : 1
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color='inherit' />
                ) : (
                  TraduccionPages(params)?.Tickets.BotonGenerar
                )}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}
