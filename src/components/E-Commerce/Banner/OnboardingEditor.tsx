'use client'

import { useEffect, useRef, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import { saveOnboardingPromotion, uploadOnboardingImage } from '@/libs/ShoppingApi/OnboardingRequest'
import {
  ONBOARDING_IMAGE_SIZE,
  ONBOARDING_FULLSCREEN_WIDTH,
  ONBOARDING_FULLSCREEN_HEIGHT,
  ONBOARDING_IMAGE_MAX_MB,
  ONBOARDING_IMAGE_TYPES,
  validateOnboardingImage
} from '@/utils/imageValidation'
import { getScheduleDates, toLocalDateTime } from '@/utils/onboardingSchedule'
import type {
  OnboardingContent,
  OnboardingPresentation,
  OnboardingPromotion
} from '@/types/apps/Shopping/OnboardingTypes'
import { DEFAULT_ONBOARDING_PRESENTATION } from '@/utils/onboardingPresentation'

import OnboardingPreview from './OnboardingPreview'
import OnboardingPresentationSelector from './OnboardingPresentationSelector'

type Props = {
  promotion: OnboardingPromotion | null
  empresaId: number
  onClose: () => void
  onSaved: () => void
}

// Valores iniciales para crear una promocion.
const blank: OnboardingContent = {
  isEnable: true,
  etiqueta: '',
  titulo: '',
  textoDestacado: '',
  descripcion: '',
  imagenUrl: '',
  fechaDesde: null,
  fechaHasta: null,
  tipoPresentacion: DEFAULT_ONBOARDING_PRESENTATION
}

export default function OnboardingEditor({ promotion, empresaId, onClose, onSaved }: Props) {
  const [form, setForm] = useState<OnboardingContent>({ ...blank, ...promotion })
  const [file, setFile] = useState<File | null>(null)
  const [localImage, setLocalImage] = useState('')
  const [saving, setSaving] = useState(false)
  const [checkingImage, setCheckingImage] = useState(false)
  const [temporary, setTemporary] = useState(Boolean(promotion?.fechaDesde || promotion?.fechaHasta))
  const [fromDate, setFromDate] = useState(toLocalDateTime(promotion?.fechaDesde))
  const [toDate, setToDate] = useState(toLocalDateTime(promotion?.fechaHasta))
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  // Crea una vista previa local y libera su URL al cambiar de imagen.
  useEffect(() => {
    if (!file) {
      setLocalImage('')

      return
    }

    const url = URL.createObjectURL(file)

    setLocalImage(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  const busy = saving || checkingImage
  const fullScreen = form.tipoPresentacion === 'PantallaCompleta'
  const image = localImage || form.imagenUrl || ''
  const change = <Key extends keyof OnboardingContent>(key: Key, value: OnboardingContent[Key]) =>
    setForm(previous => ({ ...previous, [key]: value }))

  // Cada presentacion requiere una imagen compatible; conserva los textos al cambiar.
  const changePresentation = (tipoPresentacion: OnboardingPresentation) => {
    if (tipoPresentacion === form.tipoPresentacion) return
    setFile(null)
    setError('')
    setForm(previous => ({ ...previous, tipoPresentacion, imagenUrl: '' }))
  }

  // Valida la imagen seleccionada; todavia no la sube.
  const selectImage = async (selected?: File) => {
    if (!selected) return
    setError('')

    setCheckingImage(true)

    try {
      await validateOnboardingImage(selected, form.tipoPresentacion)
      setFile(selected)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo leer la imagen.')
    } finally {
      setCheckingImage(false)
    }
  }

  // Valida las fechas, sube la imagen y guarda el contenido en el backend.
  const save = async () => {
    if (busy) return
    setError('')
    setSaving(true)

    try {
      const schedule = getScheduleDates(temporary, fromDate, toDate)
      let imagenUrl = form.imagenUrl?.trim() || null

      if (fullScreen && !file && !imagenUrl) throw new Error('Sube una imagen vertical para pantalla completa.')

      if (file) {
        imagenUrl = await uploadOnboardingImage(file)

        // Conserva la URL si falla el guardado, para no volver a subir el mismo archivo.
        setForm(previous => ({ ...previous, imagenUrl }))
        setFile(null)
      }

      if (imagenUrl && (!/^https?:\/\//i.test(imagenUrl) || imagenUrl.length > 2048)) {
        throw new Error('La dirección de la imagen debe ser HTTP o HTTPS y tener hasta 2048 caracteres.')
      }

      // Conserva tambien la etiqueta y el texto destacado de las promociones existentes.
      const content: OnboardingContent = {
        isEnable: form.isEnable,
        etiqueta: form.etiqueta?.trim() || null,
        titulo: form.titulo?.trim() || null,
        textoDestacado: form.textoDestacado?.trim() || null,
        descripcion: form.descripcion?.trim() || null,
        imagenUrl,
        tipoPresentacion: form.tipoPresentacion,
        ...schedule
      }

      await saveOnboardingPromotion(empresaId, content, promotion?.id)
      onSaved()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar el onboarding.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      fullWidth
      maxWidth='md'
      onClose={() => {
        if (!busy) onClose()
      }}
      aria-labelledby='onboarding-editor-title'
    >
      <Box
        component='form'
        onSubmit={event => {
          event.preventDefault()
          void save()
        }}
      >
        <DialogTitle
          id='onboarding-editor-title'
          sx={{ position: 'relative', textAlign: 'center', fontSize: 24, py: 5, px: 12 }}
        >
          {promotion ? 'Editar Onboarding' : 'Crear Onboarding'}
          <IconButton
            aria-label='Cerrar'
            disabled={busy}
            onClick={onClose}
            sx={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }}
          >
            <i className='tabler-x' />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity='error' sx={{ mb: 4 }}>
              {error}
            </Alert>
          )}
          <Grid container spacing={6}>
            <Grid item xs={12} md={7}>
              <Stack spacing={5} component='fieldset' disabled={busy} sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
                <OnboardingPresentationSelector
                  value={form.tipoPresentacion}
                  disabled={busy}
                  onChange={changePresentation}
                />
                <Box
                  sx={{
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: 1,
                    px: 4,
                    py: 5,
                    textAlign: 'center'
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      mx: 'auto',
                      mb: 3,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'action.hover',
                      borderRadius: 1
                    }}
                  >
                    {checkingImage ? <CircularProgress size={22} /> : <i className='tabler-upload text-2xl' />}
                  </Box>
                  <Typography variant='h5' sx={{ fontSize: { xs: 20, sm: 23 }, mb: 2 }}>
                    {fullScreen ? 'Sube tu imagen vertical' : 'Sube tu Imagen aquí'}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    PNG o JPG ·{' '}
                    {fullScreen
                      ? `${ONBOARDING_FULLSCREEN_WIDTH} × ${ONBOARDING_FULLSCREEN_HEIGHT} px exactos`
                      : `${ONBOARDING_IMAGE_SIZE} × ${ONBOARDING_IMAGE_SIZE} px exactos`}{' '}
                    · Hasta {ONBOARDING_IMAGE_MAX_MB} MB
                  </Typography>
                  <Stack direction='row' justifyContent='center' spacing={2} sx={{ mt: 3 }}>
                    <Button
                      size='small'
                      variant='tonal'
                      disabled={checkingImage}
                      onClick={() => fileInput.current?.click()}
                    >
                      {checkingImage ? 'Verificando…' : image ? 'Cambiar Imagen' : 'Buscar Imagen'}
                    </Button>
                    {image && (
                      <Button
                        size='small'
                        color='secondary'
                        onClick={() => {
                          setFile(null)
                          change('imagenUrl', '')
                        }}
                      >
                        Quitar
                      </Button>
                    )}
                  </Stack>
                  {file && (
                    <Typography variant='caption' sx={{ display: 'block', mt: 2, overflowWrap: 'anywhere' }}>
                      {file.name}
                    </Typography>
                  )}
                  <input
                    hidden
                    ref={fileInput}
                    type='file'
                    aria-label='Seleccionar imagen PNG o JPG'
                    accept={ONBOARDING_IMAGE_TYPES.join(',')}
                    onChange={event => {
                      void selectImage(event.target.files?.[0])
                      event.target.value = ''
                    }}
                  />
                </Box>
                {!fullScreen && (
                  <>
                    <CustomTextField
                      label='Título de onboarding'
                      fullWidth
                      value={form.titulo || ''}
                      inputProps={{ maxLength: 250 }}
                      onChange={event => change('titulo', event.target.value)}
                    />
                    <CustomTextField
                      label='Subtítulo de onboarding'
                      fullWidth
                      value={form.descripcion || ''}
                      inputProps={{ maxLength: 1000 }}
                      onChange={event => change('descripcion', event.target.value)}
                    />
                  </>
                )}
                <FormControlLabel
                  sx={{ m: 0, alignSelf: 'flex-start' }}
                  label='Onboarding temporal'
                  control={<Switch size='small' checked={temporary} onChange={(_, checked) => setTemporary(checked)} />}
                />
                {temporary && (
                  <Grid container spacing={3} sx={{ width: '100% !important', ml: '0 !important' }}>
                    <Grid item xs={12} sm={6} sx={{ pl: '0 !important' }}>
                      <CustomTextField
                        label='Desde'
                        type='datetime-local'
                        fullWidth
                        required
                        value={fromDate}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ max: toDate || '9999-12-31T23:59', step: 60 }}
                        onChange={event => setFromDate(event.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} sx={{ pl: { xs: '0 !important', sm: '12px !important' } }}>
                      <CustomTextField
                        label='Hasta'
                        type='datetime-local'
                        fullWidth
                        required
                        value={toDate}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ min: fromDate || undefined, max: '9999-12-31T23:59', step: 60 }}
                        error={Boolean(fromDate && toDate && toDate <= fromDate)}
                        helperText={
                          fromDate && toDate && toDate <= fromDate
                            ? 'La fecha y hora final deben ser posteriores al inicio.'
                            : undefined
                        }
                        onChange={event => setToDate(event.target.value)}
                      />
                    </Grid>
                  </Grid>
                )}
              </Stack>
            </Grid>
            <Grid item xs={12} md={5}>
              <OnboardingPreview content={form} image={image} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 4, gap: 2 }}>
          <Button color='secondary' variant='outlined' disabled={busy} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={busy || !empresaId}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='tabler-check' />}
          >
            {saving ? 'Guardando…' : 'Guardar onboarding'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
