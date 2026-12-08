'use client'

// Piezas visuales compartidas por AgendarPresentacionDialog y PresentacionEventDialog.

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { ContentState, EditorState, convertToRaw } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import Swal from 'sweetalert2'

import { Avatar, Box, Chip, InputAdornment, MenuItem, Rating, Stack, Typography } from '@mui/material'

import CustomTextField from '@core/components/mui/TextField'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { DURACIONES, NIVELES_INTERES } from '@/components/Negotiations/kanban/Dialogs/activityOptions'

export type StatusOption<T extends string> = { value: T; label: string; icon: string; color: string }

export const iconBox = (size: number, radius = '10px') => ({
  width: size,
  height: size,
  borderRadius: radius,
  backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
  color: 'var(--mui-palette-primary-main)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0
})

export const panelStyle = {
  borderRadius: '12px',
  border: '1px solid var(--mui-palette-divider)',
  backgroundColor: 'var(--mui-palette-background-paper)'
}

export const softPanel = { ...panelStyle, backgroundColor: 'var(--mui-palette-action-hover)' }

/** SweetAlert por encima de los diálogos de MUI. */
export const swalOnTop = { didOpen: () => Swal.getContainer()?.style.setProperty('z-index', '20000') }

export const fieldLabel = (text: string, required = false) => (
  <>
    {text}
    {required && (
      <Box component='span' sx={{ color: 'error.main', ml: 0.5 }}>
        *
      </Box>
    )}
  </>
)

export const startIcon = (icon: string) => ({
  startAdornment: (
    <InputAdornment position='start'>
      <i className={`${icon} text-xl`} style={{ color: 'var(--mui-palette-primary-main)' }} />
    </InputAdornment>
  )
})

export const selectPlaceholder = (text: string) => (
  <Typography component='span' color='text.disabled'>
    {text}
  </Typography>
)

// ---------- Fechas ----------

const pad = (n: number) => String(n).padStart(2, '0')

export const toDateInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const toTimeInput = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/** Fecha local en formato YYYY-MM-DDTHH:mm (el que espera el API de presentaciones). */
export const toLocalDateTime = (d: Date) => `${toDateInput(d)}T${toTimeInput(d)}`

export const formatDisplayDate = (d: Date) =>
  `${d.toLocaleDateString('es-DO', { day: '2-digit', month: '2-digit', year: 'numeric' })} · ${d.toLocaleTimeString(
    'es-DO',
    { hour: '2-digit', minute: '2-digit', hour12: true }
  )}`

/** Combina fecha y hora del formulario; devuelve null si no son válidas. */
export const combineDateTime = (date: string, time: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null
  const value = new Date(`${date}T${time}:00`)

  return Number.isNaN(value.getTime()) ? null : value
}

export const hasRealDate = (s?: string | null) => {
  if (!s) return false
  const d = new Date(s)

  return !Number.isNaN(d.getTime()) && d.getFullYear() > 1900
}

// ---------- Componentes ----------

/** Encabezado: ícono, título, subtítulo, etiqueta de estado opcional y botón de cerrar. */
export const DialogHeader = ({
  icon,
  title,
  subtitle,
  badge,
  onClose,
  disabled
}: {
  icon: string
  title: string
  subtitle: string
  badge?: { label: string; color: 'error' | 'warning' | 'success' | 'info' | 'primary'; icon?: string; note?: string }
  onClose: () => void
  disabled?: boolean
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 2,
      px: { xs: 3, md: 4 },
      pt: 3.5,
      pb: 2.5
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
      <Box sx={iconBox(56, '14px')}>
        <i className={`${icon} text-[28px]`} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography component='h2' variant='h4' sx={{ fontWeight: 700, lineHeight: 1.3 }}>
          {title}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {subtitle}
        </Typography>
      </Box>
    </Box>
    <Stack direction='row' alignItems='flex-start' spacing={1.5}>
      {badge && (
        <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
          <Chip
            color={badge.color}
            variant='tonal'
            icon={badge.icon ? <i className={`${badge.icon} text-base`} /> : undefined}
            label={badge.label}
            sx={{ fontWeight: 600 }}
          />
          {badge.note && (
            <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.5 }}>
              {badge.note}
            </Typography>
          )}
        </Box>
      )}
      <Box
        component='button'
        type='button'
        aria-label='Cerrar'
        disabled={disabled}
        onClick={onClose}
        sx={{
          border: 0,
          background: 'transparent',
          cursor: disabled ? 'default' : 'pointer',
          color: 'text.secondary',
          p: 0.5,
          borderRadius: 1,
          '&:hover': { backgroundColor: 'action.hover' }
        }}
      >
        <i className='tabler-x text-2xl' />
      </Box>
    </Stack>
  </Box>
)

export type InfoItem = {
  icon?: string
  avatar?: string
  label: string
  value: string
}

/** Franja de resumen con los datos de la presentación y el estado actual. */
export const InfoStrip = ({
  items,
  status
}: {
  items: InfoItem[]
  status: { label: string; color: 'warning' | 'success' | 'error' | 'info' | 'secondary'; icon: string }
}) => (
  <Box
    sx={{
      ...softPanel,
      backgroundColor: 'var(--mui-palette-primary-lighterOpacity)',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: `repeat(${items.length}, minmax(0, 1fr)) auto` },
      mb: 3
    }}
  >
    {items.map((item, index) => (
      <Box
        key={item.label}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2.5,
          py: 2,
          minWidth: 0,
          borderLeft: { xs: 'none', md: index > 0 ? '1px solid var(--mui-palette-divider)' : 'none' }
        }}
      >
        {item.avatar ? (
          <Avatar src={item.avatar} sx={{ width: 40, height: 40 }} />
        ) : (
          <Box sx={iconBox(40)}>
            <i className={`${item.icon} text-[22px]`} />
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant='caption' color='text.secondary'>
            {item.label}
          </Typography>
          <Typography variant='subtitle2' sx={{ fontWeight: 700 }} noWrap title={item.value}>
            {item.value}
          </Typography>
        </Box>
      </Box>
    ))}
    <Box
      sx={{
        px: 2.5,
        py: 2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 0.5,
        borderLeft: { xs: 'none', md: '1px solid var(--mui-palette-divider)' }
      }}
    >
      <Typography variant='caption' color='text.secondary'>
        Estado actual
      </Typography>
      <Chip
        size='small'
        color={status.color}
        variant='tonal'
        icon={<i className={`${status.icon} text-base`} />}
        label={status.label}
        sx={{ fontWeight: 600, alignSelf: 'flex-start' }}
      />
    </Box>
  </Box>
)

/** Columna izquierda: paso 1 con las opciones de estado y los pasos siguientes como guía. */
export function StatusStepper<T extends string>({
  title,
  options,
  value,
  onChange,
  steps,
  disabled,
  children
}: {
  title: string
  options: StatusOption<T>[]
  value: T
  onChange: (value: T) => void
  steps: string[]
  disabled?: boolean
  children?: ReactNode
}) {
  const stepCircle = (n: number, active: boolean) => (
    <Box
      sx={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.75rem',
        fontWeight: 700,
        border: '1px solid',
        borderColor: active ? 'primary.main' : 'divider',
        backgroundColor: active ? 'primary.main' : 'transparent',
        color: active ? 'common.white' : 'text.secondary'
      }}
    >
      {n}
    </Box>
  )

  return (
    <Box sx={{ ...panelStyle, overflow: 'hidden' }}>
      <Box sx={{ p: 1.5, backgroundColor: 'var(--mui-palette-primary-lighterOpacity)' }}>
        <Stack direction='row' spacing={1.5} alignItems='center' sx={{ px: 1, py: 1 }}>
          {stepCircle(1, true)}
          <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
        </Stack>
        <Stack spacing={0.5} role='radiogroup' aria-label={title} sx={{ mt: 0.5 }}>
          {options.map(option => {
            const selected = value === option.value
            const select = () => !disabled && onChange(option.value)

            return (
              <Box
                key={option.value}
                role='radio'
                aria-checked={selected}
                tabIndex={0}
                onClick={select}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    select()
                  }
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  px: 1.5,
                  py: 1.1,
                  borderRadius: '10px',
                  cursor: disabled ? 'default' : 'pointer',
                  border: '1px solid',
                  borderColor: selected ? 'primary.main' : 'transparent',
                  backgroundColor: selected ? 'var(--mui-palette-background-paper)' : 'transparent',
                  transition: 'all .15s ease',
                  '&:hover': { backgroundColor: 'var(--mui-palette-background-paper)' }
                }}
              >
                <i
                  className={`${selected ? 'tabler-circle-dot-filled' : 'tabler-circle'} text-xl`}
                  style={{ color: selected ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-text-disabled)' }}
                />
                <i className={`${option.icon} text-xl`} style={{ color: option.color }} />
                <Typography variant='body2' sx={{ fontWeight: selected ? 600 : 500 }}>
                  {option.label}
                </Typography>
              </Box>
            )
          })}
        </Stack>
      </Box>
      <Stack spacing={0.5} sx={{ p: 1.5 }}>
        {steps.map((step, index) => (
          <Stack key={step} direction='row' spacing={1.5} alignItems='center' sx={{ px: 1, py: 1.25 }}>
            {stepCircle(index + 2, false)}
            <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500 }}>
              {step}
            </Typography>
          </Stack>
        ))}
      </Stack>
      {children && <Box sx={{ px: 2, pb: 2 }}>{children}</Box>}
    </Box>
  )
}

/** Tarjeta numerada del panel derecho ("1. Detalle de la presentación", etc.). */
export const SectionCard = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box sx={{ ...panelStyle, overflow: 'hidden' }}>
    <Box
      sx={{
        px: 2.5,
        py: 1.5,
        backgroundColor: 'var(--mui-palette-primary-lighterOpacity)',
        borderBottom: '1px solid var(--mui-palette-divider)'
      }}
    >
      <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
    </Box>
    <Box sx={{ p: 2.5 }}>{children}</Box>
  </Box>
)

/** Selector de duración en minutos. */
export const DurationField = ({
  value,
  onChange,
  disabled
}: {
  value: number
  onChange: (minutes: number) => void
  disabled?: boolean
}) => (
  <CustomTextField
    select
    fullWidth
    label='Duración'
    value={value}
    disabled={disabled}
    onChange={e => onChange(Number(e.target.value))}
    InputProps={startIcon('tabler-stopwatch')}
  >
    {DURACIONES.map(minutes => (
      <MenuItem key={minutes} value={minutes}>
        {minutes < 60 ? `${minutes} min` : `${minutes / 60} h`}
      </MenuItem>
    ))}
  </CustomTextField>
)

/** Nivel de interés con estrellas, en verde cuando tiene valor. */
export const InterestField = ({
  value,
  onChange,
  disabled
}: {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}) => (
  <Box>
    <Typography variant='body2' sx={{ mb: 1, fontSize: '13px' }}>
      Nivel de interés
    </Typography>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
        px: 1.5,
        height: 38,
        borderRadius: '8px',
        backgroundColor: value ? 'var(--mui-palette-success-lightOpacity)' : 'var(--mui-palette-action-hover)'
      }}
    >
      <Rating
        value={value}
        disabled={disabled}
        onChange={(_, v) => onChange(v ?? 0)}
        sx={{ '& .MuiRating-iconFilled': { color: 'success.main' } }}
      />
      <Typography
        variant='body2'
        sx={{ fontWeight: 700, color: value ? 'success.main' : 'text.disabled', pr: 1 }}
      >
        {NIVELES_INTERES[value] || 'Sin calificar'}
      </Typography>
    </Box>
  </Box>
)

/**
 * Editor de texto con formato (negrita, cursiva, subrayado, listas y enlaces).
 * Recibe y devuelve HTML; el texto simple anterior también se carga correctamente.
 */
export const RichTextField = ({
  label,
  initialValue,
  onChange,
  placeholder,
  readOnly
}: {
  label: ReactNode
  initialValue: string
  onChange: (html: string) => void
  placeholder?: string
  readOnly?: boolean
}) => {
  const [editorState, setEditorState] = useState(() =>
    EditorState.createWithContent(ContentState.createFromText(initialValue.replace(/<[^>]+>/g, ' ')))
  )

  // Recupera el formato cuando el valor inicial es HTML.
  useEffect(() => {
    let cancelled = false

    if (/<\/?[a-z][^>]*>/i.test(initialValue)) {
      void import('html-to-draftjs').then(({ default: htmlToDraft }) => {
        if (cancelled) return
        const { contentBlocks, entityMap } = htmlToDraft(initialValue)

        setEditorState(EditorState.createWithContent(ContentState.createFromBlockArray(contentBlocks, entityMap)))
      })
    }

    return () => {
      cancelled = true
    }

    // Solo al montar: el editor es el dueño del contenido a partir de ahí.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleChange = (next: EditorState) => {
    const content = next.getCurrentContent()

    if (content !== editorState.getCurrentContent()) {
      onChange(content.hasText() ? draftToHtml(convertToRaw(content)) : '')
    }

    setEditorState(next)
  }

  return (
    <Box>
      <Typography variant='body2' sx={{ mb: 1, fontSize: '13px' }}>
        {label}
      </Typography>
      <AppReactDraftWysiwyg
        editorState={editorState}
        readOnly={readOnly}
        localization={{ locale: 'es' }}
        placeholder={placeholder}
        onEditorStateChange={handleChange}
        toolbar={{
          options: ['inline', 'list', 'link'],
          inline: { options: ['bold', 'italic', 'underline'] },
          list: { options: ['unordered', 'ordered'] },
          link: { options: ['link'], defaultTargetOption: '_blank', showOpenOptionOnHover: false }
        }}
        boxProps={{
          sx: {
            '& .rdw-editor-wrapper': { borderRadius: 2, borderColor: 'divider' },
            '& .rdw-editor-wrapper .rdw-editor-toolbar': {
              borderRadius: '8px 8px 0 0',
              px: 2,
              py: 1,
              gap: 1,
              pointerEvents: readOnly ? 'none' : 'auto',
              opacity: readOnly ? 0.5 : 1
            },
            '& .rdw-inline-wrapper, & .rdw-list-wrapper, & .rdw-link-wrapper': { mb: 0 },
            '& .rdw-list-wrapper, & .rdw-link-wrapper': { borderLeft: 1, borderColor: 'divider', pl: 2 },
            '& .rdw-editor-wrapper .rdw-editor-toolbar .rdw-option-wrapper': {
              border: 0,
              background: 'transparent',
              minWidth: 28,
              height: 28,
              m: 0
            },
            '& .rdw-option-active': { bgcolor: 'primary.lightOpacity', boxShadow: 'none' },
            '& .rdw-editor-wrapper .rdw-editor-main': {
              minHeight: 84,
              px: 3,
              py: 1,
              fontSize: '0.875rem',
              overflowWrap: 'anywhere'
            },
            '& .public-DraftStyleDefault-block': { my: 1 },
            '& .rdw-link-modal': { zIndex: 2, left: { xs: -110, sm: 0 } }
          }
        }}
      />
    </Box>
  )
}

/** Lista de datos de solo lectura (fecha de creación, cantidad, monto, etc.). */
export const DetailList = ({ items }: { items: { label: string; value: ReactNode }[] }) => (
  <Stack spacing={1.25}>
    {items.map(item => (
      <Box key={item.label}>
        <Typography variant='caption' color='text.secondary'>
          {item.label}
        </Typography>
        <Typography variant='body2' sx={{ fontWeight: 600, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
          {item.value}
        </Typography>
      </Box>
    ))}
  </Stack>
)
