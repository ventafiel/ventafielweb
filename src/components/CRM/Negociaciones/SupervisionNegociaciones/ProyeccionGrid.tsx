'use client'

import { useEffect, useMemo, useState } from 'react'

import { Card, CardContent, Typography, Grid, Box, CircularProgress } from '@mui/material'
import { styled } from '@mui/material/styles'
import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'

import { GetSupervisionNegociaciones } from '@/libs/CRMApi/NegotiationsRequests'
import {
  GetAllPresentacionesForYear,
  type PresentacionCalendarDTO
} from '@/libs/CRMApi/PresentacionesCalendarApi'
import {
  GetAllLlamadasAgendadasForYear,
  type LlamadaAgendadaDTO
} from '@/libs/CRMApi/LlamadasAgendadasCalendarApi'
import type { SupervidorNegociacionDTO } from './SupervisionNegociacionesTable'
import PresentacionesProyeccionDialog from './PresentacionesProyeccionDialog'
import CierresProyeccionDialog from './CierresProyeccionDialog'
import LlamadasAgendadasProyeccionDialog from './LlamadasAgendadasProyeccionDialog'

dayjs.extend(isoWeek)

const StyledCard = styled(Card)(({ theme }) => ({
  height: '100%',
  borderRadius: '8px',
  border: `1px solid ${theme.palette.divider}`,
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: theme.shadows[4]
  }
}))

type Rango = { id: string; titulo: string; start: Date; end: Date }

const buildRangos = (today: Date): Rango[] => {
  const base = dayjs(today)
  const lunesActual = base.isoWeekday(1).startOf('day')

  const semana = (offset: number, titulo: string, id: string): Rango => ({
    id,
    titulo,
    start: lunesActual.add(offset, 'week').toDate(),
    end: lunesActual.add(offset, 'week').add(6, 'day').endOf('day').toDate()
  })

  const mes = (offset: number, titulo: string, id: string): Rango => ({
    id,
    titulo,
    start: base.add(offset, 'month').startOf('month').toDate(),
    end: base.add(offset, 'month').endOf('month').toDate()
  })

  return [
    semana(0, 'Semana Actual', 'actual'),
    semana(1, 'S +1', 's1'),
    semana(2, 'S +2', 's2'),
    mes(0, 'Mes Actual', 'mes_actual'),
    mes(1, 'M +1', 'm1'),
    mes(2, 'M +2', 'm2')
  ]
}

const toYMD = (value: string | Date): string => {
  if (typeof value === 'string') return value.slice(0, 10)

  const y = value.getFullYear()
  const m = String(value.getMonth() + 1).padStart(2, '0')
  const d = String(value.getDate()).padStart(2, '0')

  return `${y}-${m}-${d}`
}

const filtrarCierres = (
  deals: SupervidorNegociacionDTO[],
  start: Date,
  end: Date
): SupervidorNegociacionDTO[] => {
  const startYMD = toYMD(start)
  const endYMD = toYMD(end)

  return deals.filter(d => {
    if (!d.closeDate) return false

    const ymd = toYMD(d.closeDate)

    return ymd >= startYMD && ymd <= endYMD
  })
}

const contarEnRango = (deals: SupervidorNegociacionDTO[], start: Date, end: Date) => {
  const matched = filtrarCierres(deals, start, end)
  const monto = matched.reduce((acc, d) => acc + Number(d.amount ?? 0), 0)

  return { cierres: matched.length, monto }
}

const filtrarPresentaciones = (
  presentaciones: PresentacionCalendarDTO[],
  start: Date,
  end: Date
): PresentacionCalendarDTO[] => {
  const startYMD = toYMD(start)
  const endYMD = toYMD(end)

  return presentaciones.filter(p => {
    if (!p.CreatedAt) return false

    const ymd = toYMD(p.CreatedAt)

    return ymd >= startYMD && ymd <= endYMD
  })
}

const contarPresentaciones = (
  presentaciones: PresentacionCalendarDTO[],
  start: Date,
  end: Date
): number => filtrarPresentaciones(presentaciones, start, end).length

const filtrarLlamadas = (
  llamadas: LlamadaAgendadaDTO[],
  start: Date,
  end: Date
): LlamadaAgendadaDTO[] => {
  const startYMD = toYMD(start)
  const endYMD = toYMD(end)

  return llamadas.filter(l => {
    if (!l.StarDate) return false

    const ymd = toYMD(l.StarDate)

    return ymd >= startYMD && ymd <= endYMD
  })
}

const contarLlamadas = (
  llamadas: LlamadaAgendadaDTO[],
  start: Date,
  end: Date
): number => filtrarLlamadas(llamadas, start, end).length

const formatUSD = (value: number) =>
  `USD ${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

type Props = {
  selectedEtapa: string | number
  selectedProducto: string
  selectedSellerId: number
  selectedOpenOrClosed: number
  buildDealActions?: (deal: SupervidorNegociacionDTO) => any[]
}

const ProyeccionGrid = ({
  selectedEtapa,
  selectedProducto,
  selectedSellerId,
  selectedOpenOrClosed,
  buildDealActions
}: Props) => {
  const [deals, setDeals] = useState<SupervidorNegociacionDTO[]>([])
  const [presentaciones, setPresentaciones] = useState<PresentacionCalendarDTO[]>([])
  const [llamadas, setLlamadas] = useState<LlamadaAgendadaDTO[]>([])
  const [loading, setLoading] = useState(true)

  // Meta acumulativa de llamadas al día de hoy: 10 por día (lun=1 … vie=5). Fin de semana se topa en 5.
  const diaSemana = Math.min(dayjs().isoWeekday(), 5)
  const metaLlamadas = diaSemana * 10

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTitulo, setSelectedTitulo] = useState<string>('')
  const [selectedPresentaciones, setSelectedPresentaciones] = useState<PresentacionCalendarDTO[]>([])

  const [cierresDialogOpen, setCierresDialogOpen] = useState(false)
  const [selectedCierresTitulo, setSelectedCierresTitulo] = useState<string>('')
  const [selectedCierres, setSelectedCierres] = useState<SupervidorNegociacionDTO[]>([])

  const [llamadasDialogOpen, setLlamadasDialogOpen] = useState(false)
  const [selectedLlamadasTitulo, setSelectedLlamadasTitulo] = useState<string>('')
  const [selectedLlamadas, setSelectedLlamadas] = useState<LlamadaAgendadaDTO[]>([])

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true)

        const rangos = buildRangos(new Date())
        const yearsSet = new Set<number>()

        rangos.forEach(r => {
          yearsSet.add(r.start.getFullYear())
          yearsSet.add(r.end.getFullYear())
        })

        const years = Array.from(yearsSet)
        const userValues = JSON.parse(localStorage.getItem('Values') || '{}')
        const currentUserId = Number(userValues.usuarioid ?? 1335)

        const phaseIDParam = selectedEtapa && Number(selectedEtapa) !== 0 ? Number(selectedEtapa) : null

        // year=0 fijo: el grid ancla a hoy, ignora el filtro de Año de la tabla
        const [dealsResp, presentacionesByYear, llamadasByYear] = await Promise.all([
          GetSupervisionNegociaciones(1, 5000, 0, selectedSellerId, selectedOpenOrClosed, phaseIDParam),
          Promise.all(
            years.map(y =>
              GetAllPresentacionesForYear(y, selectedSellerId, currentUserId).catch(() => [] as PresentacionCalendarDTO[])
            )
          ),
          Promise.all(
            years.map(y =>
              GetAllLlamadasAgendadasForYear(y, selectedSellerId, currentUserId).catch(() => [] as LlamadaAgendadaDTO[])
            )
          )
        ])

        if (Array.isArray(dealsResp)) setDeals(dealsResp)
        setPresentaciones(presentacionesByYear.flat())
        setLlamadas(llamadasByYear.flat())
      } catch (err) {
        console.error('Error cargando datos para ProyeccionGrid:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [selectedSellerId, selectedEtapa, selectedOpenOrClosed])

  const filteredDeals = useMemo(() => {
    if (!selectedProducto) return deals

    return deals.filter(d => d.product === selectedProducto)
  }, [deals, selectedProducto])

  const periodos = useMemo(() => {
    const rangos = buildRangos(new Date())

    return rangos.map(r => ({
      ...r,
      ...contarEnRango(filteredDeals, r.start, r.end),
      presentaciones: contarPresentaciones(presentaciones, r.start, r.end),
      llamadas: contarLlamadas(llamadas, r.start, r.end),
      llamadasRealizadas: r.id === 'actual'
        ? filteredDeals.reduce((acc, d) => acc + Number(d.callings ?? 0), 0)
        : 0
    }))
  }, [filteredDeals, presentaciones, llamadas])

  const handlePresentacionesClick = (p: typeof periodos[number]) => {
    if (p.presentaciones === 0) return

    const lista = filtrarPresentaciones(presentaciones, p.start, p.end)

    setSelectedTitulo(p.titulo)
    setSelectedPresentaciones(lista)
    setDialogOpen(true)
  }

  const handleCierresClick = (p: typeof periodos[number]) => {
    if (p.cierres === 0) return

    const lista = filtrarCierres(filteredDeals, p.start, p.end)

    setSelectedCierresTitulo(p.titulo)
    setSelectedCierres(lista)
    setCierresDialogOpen(true)
  }

  const handleLlamadasClick = (p: typeof periodos[number]) => {
    if (p.llamadas === 0) return

    const lista = filtrarLlamadas(llamadas, p.start, p.end)

    setSelectedLlamadasTitulo(p.titulo)
    setSelectedLlamadas(lista)
    setLlamadasDialogOpen(true)
  }

  if (loading) {
    return (
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Grid container spacing={2}>
        {periodos.map(p => (
          <Grid item xs={6} sm={4} md={2} key={p.id}>
            <StyledCard>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 2 }}>
                <Typography variant='subtitle2' fontWeight={700} color='text.primary' align='center'>
                  {p.titulo}
                </Typography>

                <div className='flex items-center justify-between'>
                  <Typography variant='caption' color='text.secondary'>
                    Presentaciones
                  </Typography>
                  <Typography
                    variant='body2'
                    fontWeight={600}
                    color={p.presentaciones > 0 ? 'primary' : 'text.primary'}
                    sx={p.presentaciones > 0
                      ? {
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          '&:hover': { opacity: 0.8 }
                        }
                      : {}}
                    onClick={() => handlePresentacionesClick(p)}
                  >
                    {p.presentaciones}
                  </Typography>
                </div>

                <div className='flex items-center justify-between'>
                  <Typography variant='caption' color='text.secondary'>
                    Cierres
                  </Typography>
                  <Typography
                    variant='body2'
                    fontWeight={600}
                    color={p.cierres > 0 ? 'primary' : 'text.primary'}
                    sx={p.cierres > 0
                      ? {
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          '&:hover': { opacity: 0.8 }
                        }
                      : {}}
                    onClick={() => handleCierresClick(p)}
                  >
                    {p.cierres}
                  </Typography>
                </div>

                <div className='flex items-center justify-between'>
                  <Typography variant='caption' color='text.secondary'>
                    Llamadas Agendadas
                  </Typography>
                  <Typography
                    variant='body2'
                    fontWeight={600}
                    color={p.llamadas > 0 ? 'primary' : 'text.primary'}
                    sx={p.llamadas > 0
                      ? {
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          '&:hover': { opacity: 0.8 }
                        }
                      : {}}
                    onClick={() => handleLlamadasClick(p)}
                  >
                    {p.llamadas}
                  </Typography>
                </div>

                {p.id === 'actual' && (
                  <div className='flex items-center justify-between'>
                    <Typography variant='caption' color='text.secondary'>
                      Llamadas realizadas
                    </Typography>
                    <Typography
                      variant='body2'
                      fontWeight={600}
                      color={p.llamadasRealizadas >= metaLlamadas ? 'info.main' : 'error.main'}
                    >
                      {p.llamadasRealizadas} / Meta: {metaLlamadas}
                    </Typography>
                  </div>
                )}

                {p.monto > 0 && (
                  <Typography variant='caption' color='success.main' align='right' fontWeight={600}>
                    ({formatUSD(p.monto)})
                  </Typography>
                )}
              </CardContent>
            </StyledCard>
          </Grid>
        ))}
      </Grid>

      <PresentacionesProyeccionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        titulo={selectedTitulo}
        presentaciones={selectedPresentaciones}
        deals={deals}
      />

      <CierresProyeccionDialog
        open={cierresDialogOpen}
        onClose={() => setCierresDialogOpen(false)}
        titulo={selectedCierresTitulo}
        cierres={selectedCierres}
        buildDealActions={buildDealActions}
      />

      <LlamadasAgendadasProyeccionDialog
        open={llamadasDialogOpen}
        onClose={() => setLlamadasDialogOpen(false)}
        titulo={selectedLlamadasTitulo}
        llamadas={selectedLlamadas}
      />
    </Box>
  )
}

export default ProyeccionGrid
