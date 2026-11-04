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
import { validateOnboardingImage } from '@/utils/imageValidation'
import { getScheduleDates, toLocalDateTime } from '@/utils/onboardingSchedule'
import type { OnboardingContent, OnboardingPromotion } from '@/types/apps/Shopping/OnboardingTypes'

type Props = {
  promotion: OnboardingPromotion | null
  empresaId: number
  onClose: () => void
  onSaved: () => void
}

const blank: OnboardingContent = {
  isEnable: true,
  etiqueta: '',
  titulo: '',
  textoDestacado: '',
  descripcion: '',
  imagenUrl: '',
  fechaDesde: null,
  fechaHasta: null
}

export default function OnboardingEditor({ promotion, empresaId, onClose, onSaved }: Props) {
  const [form, setForm] = useState<OnboardingContent>(promotion ? { ...promotion } : { ...blank })
  const [file, setFile] = useState<File | null>(null)
  const [localImage, setLocalImage] = useState('')
  const [saving, setSaving] = useState(false)
  const [checkingImage, setCheckingImage] = useState(false)
  const [temporary, setTemporary] = useState(Boolean(promotion?.fechaDesde || promotion?.fechaHasta))
  const [fromDate, setFromDate] = useState(toLocalDateTime(promotion?.fechaDesde))
  const [toDate, setToDate] = useState(toLocalDateTime(promotion?.fechaHasta))
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!file) {
      setLocalImage('')

      return
    }

    const url = URL.createObjectURL(file)

    setLocalImage(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  const image = localImage || form.imagenUrl || ''
  const change = (key: keyof OnboardingContent, value: string | boolean) =>
    setForm(previous => ({ ...previous, [key]: value }))

  const selectImage = async (selected?: File) => {
    if (!selected) return
    setError('')

    setCheckingImage(true)

    try {
      await validateOnboardingImage(selected)
      setFile(selected)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo leer la imagen.')
    } finally {
      setCheckingImage(false)
    }
  }

  const save = async () => {
    if (checkingImage || saving) return
    setError('')
    setSaving(true)

    try {
      const schedule = getScheduleDates(temporary, fromDate, toDate)
      let imagenUrl = form.imagenUrl?.trim() || null

      if (file) {
        imagenUrl = await uploadOnboardingImage(file)
        setForm(previous => ({ ...previous, imagenUrl }))
        setFile(null)
      }

      if (imagenUrl && (!/^https?:\/\//i.test(imagenUrl) || imagenUrl.length > 2048)) {
        throw new Error('La dirección de la imagen debe ser HTTP o HTTPS y tener hasta 2048 caracteres.')
      }

      const content: OnboardingContent = {
        isEnable: form.isEnable,
        etiqueta: form.etiqueta?.trim() || null,
        titulo: form.titulo?.trim() || null,
        textoDestacado: form.textoDestacado?.trim() || null,
        descripcion: form.descripcion?.trim() || null,
        imagenUrl,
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
        if (!saving && !checkingImage) onClose()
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
            disabled={saving || checkingImage}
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
              <Stack
                spacing={5}
                component='fieldset'
                disabled={saving || checkingImage}
                sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}
              >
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
                    Sube tu Imagen aquí
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    PNG transparente · 766 × 264 px máximo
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
                    aria-label='Seleccionar imagen PNG'
                    accept='image/png'
                    onChange={event => {
                      void selectImage(event.target.files?.[0])
                      event.target.value = ''
                    }}
                  />
                </Box>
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
                {temporary && (
                  <Typography variant='caption' color='text.secondary'>
                    Hora local de tu dispositivo ({Intl.DateTimeFormat().resolvedOptions().timeZone}).
                  </Typography>
                )}
              </Stack>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5, height: '100%', minHeight: 440 }}>
                <Typography
                  variant='overline'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 3, textAlign: 'center' }}
                >
                  Vista previa
                </Typography>
                <Box
                  sx={{
                    maxWidth: 280,
                    mx: 'auto',
                    bgcolor: '#fff',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 20px rgb(0 0 0 / 8%)'
                  }}
                >
                  <Box sx={{ height: 170, bgcolor: '#f1f2f5', display: 'grid', placeItems: 'center' }}>
                    {image ? (
                      <Box
                        component='img'
                        src={image}
                        alt='Vista previa de la promoción'
                        sx={{ width: '100%', height: 170, objectFit: 'contain' }}
                      />
                    ) : (
                      <i className='tabler-photo text-4xl text-gray-400' />
                    )}
                  </Box>
                  <Box sx={{ px: 4, pt: 4, pb: 7, textAlign: 'center', minHeight: 200, overflowWrap: 'anywhere' }}>
                    {form.etiqueta && (
                      <Box
                        sx={{
                          bgcolor: '#eaf5e8',
                          color: '#2e6d24',
                          borderRadius: 1,
                          px: 2,
                          py: 1,
                          mb: 5,
                          fontSize: 12
                        }}
                      >
                        {form.etiqueta}
                      </Box>
                    )}
                    <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1.15, color: '#222' }}>
                      {form.titulo || 'Título de tu promoción'}
                    </Typography>
                    {form.textoDestacado && (
                      <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1.15, color: 'primary.main' }}>
                        {form.textoDestacado}
                      </Typography>
                    )}
                    <Typography sx={{ fontSize: 12, color: '#888', mt: 3 }}>
                      {form.descripcion || 'La descripción aparecerá aquí.'}
                    </Typography>
                  </Box>
                </Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', textAlign: 'center', mt: 3 }}
                >
                  Vista orientativa del contenido.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 4, gap: 2 }}>
          <Button color='secondary' variant='outlined' disabled={saving || checkingImage} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={saving || checkingImage || !empresaId}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='tabler-check' />}
          >
            {saving ? 'Guardando…' : 'Guardar onboarding'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
