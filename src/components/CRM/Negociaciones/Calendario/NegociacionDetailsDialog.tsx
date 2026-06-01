'use client'

import { useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'

import CustomAvatar from '@/@core/components/mui/Avatar'
import {
  getPhaseHexColor,
  type SupervidorNegociacionDTO
} from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import {
  GetCitasForDealMatch,
  type CitaCalendarioDTO
} from '@/libs/CRMApi/CalendarNegociacionesApi'
import { GetEmployeeBySellerId } from '@/libs/CRMApi/NegotiationsRequests'
import CitaDetailsDialog from './CitaDetailsDialog'

type Props = {
  open: boolean
  onClose: () => void
  deal: SupervidorNegociacionDTO | null
  sellersByName: Map<string, number>
}

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <Typography variant='caption' color='text.secondary'>
      {label}
    </Typography>
    <Typography className='font-medium' color='text.primary'>
      {value}
    </Typography>
  </div>
)

const NegociacionDetailsDialog = ({ open, onClose, deal, sellersByName }: Props) => {
  const [citas, setCitas] = useState<CitaCalendarioDTO[]>([])
  const [citasLoading, setCitasLoading] = useState(false)
  const [citaDialogOpen, setCitaDialogOpen] = useState(false)

  useEffect(() => {
    if (!deal?.sellerName) {
      setCitas([])

      return
    }

    const load = async () => {
      try {
        setCitasLoading(true)

        // sellerName -> sellerId (lookup en sellers list)
        const sellerKey = deal.sellerName.toLowerCase().trim()
        const sellerId = sellersByName.get(sellerKey)

        if (!sellerId) {
          setCitas([])

          return
        }

        // sellerId -> IdEmployee (vía GetEmployeeBySellerId)
        const empResp: any = await GetEmployeeBySellerId(sellerId)

        const idEmployee = Number(
          empResp?.IDEmployee ?? empResp?.IdEmployee ?? empResp?.id ?? empResp?.ID ?? empResp
        )

        if (!idEmployee) {
          setCitas([])

          return
        }

        const userValues = JSON.parse(localStorage.getItem('Values') || '{}')
        const departmentId = Number(userValues.deparmentId ?? userValues.departmentId ?? 32)
        const currentUserId = Number(userValues.usuarioid ?? 1335)
        const companySelected = String(userValues.companycode ?? 'TB')

        // Año del closeDate si existe, sino el año actual
        const year = deal.closeDate && !isNaN(new Date(deal.closeDate).getTime())
          ? new Date(deal.closeDate).getFullYear()
          : new Date().getFullYear()

        const matched = await GetCitasForDealMatch(
          {
            year,
            departmentId,
            idEmployee,
            currentUserId,
            companySelected
          },
          deal.clientProspectName ?? ''
        )

        setCitas(matched)
      } catch (err) {
        console.error('Error cargando citas:', err)
        setCitas([])
      } finally {
        setCitasLoading(false)
      }
    }

    load()
  }, [deal, sellersByName])

  if (!deal) return null

  const closeDate = deal.closeDate && !isNaN(new Date(deal.closeDate).getTime())
    ? new Date(deal.closeDate).toLocaleString('es')
    : 'Sin fecha de cierre'

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
        <DialogTitle>Negociación #{deal.number}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Field label='Cliente / Prospecto' value={deal.clientProspectName} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field
                label='Tipo'
                value={
                  <Chip
                    label={deal.tipo === 'C' ? 'Cliente' : 'Prospecto'}
                    color={deal.tipo === 'C' ? 'primary' : 'secondary'}
                    size='small'
                    variant='tonal'
                  />
                }
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Field
                label='Etapa'
                value={
                  <Chip
                    label={deal.phase}
                    size='small'
                    style={{
                      backgroundColor: getPhaseHexColor(deal.phase),
                      color: '#fff',
                      fontWeight: 500
                    }}
                  />
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label='Monto' value={`$${deal.amount.toLocaleString()}`} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Field label='Producto' value={deal.product} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Field label='Fecha de cierre' value={closeDate} />
            </Grid>

            <Grid item xs={12}>
              <Typography variant='caption' color='text.secondary'>
                Responsable
              </Typography>
              <div className='flex items-center gap-2 mt-1'>
                <CustomAvatar src={deal.sellerPhoto} size={34} />
                <Typography className='font-medium' color='text.primary'>
                  {deal.sellerName}
                </Typography>
              </div>
            </Grid>

            <Grid item xs={6} sm={3}>
              <Field label='Tareas' value={deal.tasks} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <Field label='Solicitudes' value={deal.requests} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <Field label='Llamadas' value={deal.callings} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <Field label='Visitas' value={deal.visits} />
            </Grid>

            <Grid item xs={12}>
              <Typography variant='caption' color='text.secondary'>
                Citas
              </Typography>
              {citasLoading ? (
                <div className='mt-1'>
                  <CircularProgress size={18} />
                </div>
              ) : citas.length === 0 ? (
                <Typography color='text.secondary' className='text-sm mt-1'>
                  Sin citas agendadas
                </Typography>
              ) : (
                <div className='flex flex-wrap gap-2 mt-1'>
                  {citas.map(c => (
                    <Chip
                      key={c.AppoimentId}
                      label={`#${c.AppoimentId} — ${c.AppoimentTitle}`}
                      color='primary'
                      variant='tonal'
                      clickable
                      onClick={() => setCitaDialogOpen(true)}
                    />
                  ))}
                </div>
              )}
            </Grid>

            {deal.description && (
              <Grid item xs={12}>
                <Field label='Descripción' value={deal.description} />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <CitaDetailsDialog
        open={citaDialogOpen}
        onClose={() => setCitaDialogOpen(false)}
        deal={deal}
        citas={citas}
      />
    </>
  )
}

export default NegociacionDetailsDialog
