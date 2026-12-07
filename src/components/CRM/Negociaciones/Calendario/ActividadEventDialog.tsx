'use client'

import { useEffect, useState } from 'react'
import { ContentState, EditorState } from 'draft-js'
import type { EntityInstance } from 'draft-js'

import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { limpiarHtml } from "@/components/CRM/Funciones/Funciones"

import { ACTIVITY_TYPES, isActivityOverdue, parseCalendarDate } from './calendarActivities'
import type { CalendarActivity } from './calendarActivities'
import LlamadaEventDialog from './LlamadaEventDialog'

// Reutilizamos el editor en modo lectura para mostrar las notas de actividades y citas.
// CitaEventDialog también utiliza este componente; el formato se mantiene en una sola implementación.
export const ActivityNotesContent = ({ value }: { value: string }) => {
  const [editorState, setEditorState] = useState(() =>
    EditorState.createWithContent(ContentState.createFromText(value))
  )

  useEffect(() => {
    let cancelled = false

    setEditorState(EditorState.createWithContent(ContentState.createFromText(value)))

    // Conservamos las notas antiguas en texto simple y recuperamos el formato de las nuevas.
    if (/<\/?[a-z][^>]*>/i.test(value)) {
      void import('html-to-draftjs').then(({ default: htmlToDraft }) => {
        if (cancelled) return
        const { contentBlocks, entityMap } = htmlToDraft(value)
        let content = ContentState.createFromBlockArray(contentBlocks, entityMap)

        // Los enlaces solo pueden abrir páginas web o direcciones de correo.
        entityMap?.forEach((entity: EntityInstance, key: string) => {
          if (entity.getType() === 'LINK' && !/^(https?:\/\/|mailto:)/i.test(entity.getData().url || '')) {
            content = content.mergeEntityData(key, { url: '' })
          }
        })
        setEditorState(EditorState.createWithContent(content))
      })
    }

    return () => {
      cancelled = true
    }
  }, [value])

  return (
    <AppReactDraftWysiwyg
      editorState={editorState}
      readOnly
      toolbarHidden
      ariaLabel='Notas de la actividad'
      boxProps={{
        sx: {
          '& .rdw-editor-wrapper': { border: 0 },
          '& .rdw-editor-wrapper .rdw-editor-main': { minHeight: 0, p: 0, overflowWrap: 'anywhere' },
          '& .public-DraftStyleDefault-block': { my: 1 }
        }
      }}
    />
  )
}

const Field = ({ label, value, richText = false }: { label: string; value?: string; richText?: boolean }) =>
  value ? (
    <Grid item xs={12} sm={6}>
      <Typography variant='caption' color='text.secondary'>
        {label}
      </Typography>
      {richText ? (
        <ActivityNotesContent value={value} />
      ) : (
        <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{value}</Typography>
      )}
    </Grid>
  ) : null

const formatDate = (value?: string) => (value ? parseCalendarDate(value).toLocaleString('es-DO') : '')

const ActividadEventDialog = ({
  activity,
  onClose,
  onUpdated
}: {
  activity: CalendarActivity | null
  onClose: () => void

  /** Se llama después de editar o eliminar una llamada para refrescar el calendario. */
  onUpdated?: () => void
}) => {
  if (!activity) return null
  const overdue = isActivityOverdue(activity)
  const status = activity.cancelled
    ? 'Cancelada'
    : activity.completed
      ? 'Realizada'
      : overdue
        ? 'Vencida'
        : activity.kind === 'solicitud' && !activity.status
          ? 'Registrada'
          : 'Pendiente'

  // Las llamadas usan el diseño de registro de resultado; el resto de actividades conserva el detalle simple.
  if (activity.kind === 'llamada-agendada' || activity.kind === 'llamada-realizada') {
    return (
      <LlamadaEventDialog
        key={activity.id}
        activity={activity}
        overdue={overdue}
        status={status}
        onClose={onClose}
        onUpdated={onUpdated}
      />
    )
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth='sm'>
      <DialogTitle className='flex items-center gap-2'>
        <i className={ACTIVITY_TYPES[activity.kind].icon} aria-hidden />
        {ACTIVITY_TYPES[activity.kind].label}
        <Chip size='small' label={status} color={overdue ? 'error' : activity.completed ? 'success' : 'warning'} />
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={4}>
          <Field label='Titulo' value={activity.title} />
          <Field label='Negociación' value={activity.dealId ? `#${activity.dealId}` : undefined} />
          <Field label='Inicio' value={formatDate(activity.start)} />
          <Field label='Fin / Fecha límite' value={formatDate(activity.end || activity.dueAt)} />
          <Field label='Vendedor' value={activity.sellerName} />
          <Field label='Responsable / Creador' value={activity.responsibleName} />
          <Field label='Objetivo / Asunto' value={activity.subject} />
          <Field label='Estado registrado' value={activity.status} />
          <Field label='Descripción' value={limpiarHtml(activity.description ?? "") ?? ""} richText />
          <Field label='Conclusión' value={activity.conclusion} />
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default ActividadEventDialog
