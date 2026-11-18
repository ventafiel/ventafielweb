'use client'

import { useState } from 'react'

import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import AgendarCita from '@/components/Negotiations/kanban/Dialogs/AgendarCita'
import NewInteractionDialog from '@/components/Negotiations/kanban/Dialogs/NewInteractionDialog'
import NewTaskDialog from '@/components/Negotiations/kanban/Dialogs/NewTaskDialog'
import InternalServiceRequestsTable from '../InternalServiceRequests/InternalServiceRequestsTable'
import type { SupervidorNegociacionDTO } from '../SupervisionNegociaciones/SupervisionNegociacionesTable'

export type CreateActivityAction =
  | 'llamada'
  | 'visita'
  | 'llamada-realizada'
  | 'visita-realizada'
  | 'tarea'
  | 'solicitud'

export const CREATE_ACTIVITY_LABELS: Record<CreateActivityAction, string> = {
  llamada: 'Agendar llamada',
  visita: 'Agendar cita / visita',
  'llamada-realizada': 'Registrar llamada realizada',
  'visita-realizada': 'Registrar visita realizada',
  tarea: 'Añadir tarea',
  solicitud: 'Añadir solicitud'
}

const AgendarActividadDialog = ({
  action,
  deals,
  onClose,
  onCreated
}: {
  action: CreateActivityAction
  deals: SupervidorNegociacionDTO[]
  onClose: () => void
  onCreated: () => void
}) => {
  const [deal, setDeal] = useState<SupervidorNegociacionDTO | null>(null)
  const [confirmed, setConfirmed] = useState(false)

  if (confirmed && deal) {
    // Ambas acciones usan el mismo formulario y guardado; cambia el tipo inicial de agenda.
    if (action === 'llamada' || action === 'visita') {
      return (
        <AgendarCita
          open
          onClose={onClose}
          onCreated={onCreated}
          type={action === 'llamada' ? 3 : 1}
          dealId={deal.number}
          title={deal.clientProspectName}
          description={deal.description}
          sellerId={deal.sellerId}
          negotiation={deal}
        />
      )
    }

    if (action === 'llamada-realizada' || action === 'visita-realizada') {
      return (
        <NewInteractionDialog
          open
          onClose={onClose}
          iteractionCreated={onCreated}
          dealId={deal.number}
          type={action === 'llamada-realizada' ? 'LLAMADA' : 'VISITA'}
        />
      )
    }

    if (action === 'tarea') {
      return <NewTaskDialog open onClose={onClose} onTaskCreated={onCreated} negotiationId={deal.number} />
    }

    return (
      <InternalServiceRequestsTable
        internalRequestDialogOpen
        dealId={deal.number}
        sellerId={deal.sellerId}
        setInternalServiceRequestsDialogOpen={open => {
          if (!open) onClose()
        }}
        serviceRequestCreated={onCreated}
      />
    )
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth='sm'>
      <DialogTitle>{CREATE_ACTIVITY_LABELS[action]}</DialogTitle>
      <DialogContent>
        <Typography color='text.secondary' sx={{ mb: 4 }}>
          Selecciona la negociación a la que pertenece la actividad.
        </Typography>
        <Autocomplete
          options={deals}
          value={deal}
          onChange={(_, value) => setDeal(value)}
          getOptionLabel={option => `#${option.number} · ${option.clientProspectName}`}
          isOptionEqualToValue={(option, value) => option.number === value.number}
          noOptionsText='No hay negociaciones abiertas para este vendedor'
          renderInput={params => (
            <CustomTextField {...params} label='Negociación' placeholder='Buscar cliente o número' />
          )}
        />
      </DialogContent>
      <DialogActions>
        <Button color='secondary' onClick={onClose}>
          Cancelar
        </Button>
        <Button variant='contained' disabled={!deal} onClick={() => setConfirmed(true)}>
          Continuar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AgendarActividadDialog
