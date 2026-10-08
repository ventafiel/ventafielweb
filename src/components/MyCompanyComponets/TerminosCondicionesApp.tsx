'use client'

import { useEffect, useState } from 'react'

import { Alert, Box, Button, Card, CardContent, CircularProgress, Divider, Snackbar, Typography } from '@mui/material'
import { useParams } from 'next/navigation'

import CustomTextField from '@/@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import {
  GetTerminosCondicionesApp,
  InsertTerminosCondicionesApp,
  UpdateTerminosCondicionesApp
} from '@/libs/MiEmpresaApi/TerminosCondicionesApp'

type AlertState = {
  open: boolean
  message: string
  severity: 'success' | 'error'
}

type TermsState = {
  id: number | string | null
  text: string
  exists: boolean
}

const termsFields = [
  'terminosCondicionesApp',
  'terminoscondicionesapp',
  'terminosCondiciones',
  'terminoscondiciones',
  'terminos',
  'texto',
  'contenido'
]

const getTermsRecord = (response: any) => {
  // El backend puede responder directo, dentro de result/data, o como lista.
  if (Array.isArray(response)) return response[0] ?? null
  if (Array.isArray(response?.result)) return response.result[0] ?? null
  if (response?.result && typeof response.result === 'object') return response.result
  if (response?.data && typeof response.data === 'object') return response.data

  return response
}

const isTermsNotFoundMessage = (value: string) => value.toLowerCase().includes('no se encontraron')

const getTermsText = (record: any): string => {
  // Mantiene compatibilidad con los nombres de campos que han llegado desde la API.
  if (!record) return ''
  if (typeof record === 'string') return record

  const field = termsFields.find(fieldName => record[fieldName] !== undefined && record[fieldName] !== null)

  return field ? String(record[field]) : ''
}

const getRecordId = (record: any) => {
  if (!record || typeof record === 'string') return null

  return record.id ?? record.terminosCondicionesAppId ?? record.terminoscondicionesappid ?? null
}

const hasTermsField = (record: any) => {
  if (!record || typeof record === 'string') return false

  return termsFields.some(field => Object.prototype.hasOwnProperty.call(record, field))
}

const hasExistingTermsRecord = (record: any, termsText: string) => {
  // Si no existe registro, el guardado debe hacer POST; si existe, debe hacer PUT.
  if (!record) return false
  if (typeof record === 'string') return Boolean(record.trim()) && !isTermsNotFoundMessage(record)

  return Boolean(getRecordId(record) || hasTermsField(record) || (termsText.trim() && !isTermsNotFoundMessage(termsText)))
}

const normalizeTermsResponse = (response: any): TermsState => {
  // Convierte cualquier respuesta del endpoint en un estado simple para la pantalla.
  const record = getTermsRecord(response)
  const text = getTermsText(record)

  return {
    id: getRecordId(record),
    text,
    exists: hasExistingTermsRecord(record, text)
  }
}

const getInitialTermsText = (termsText: string, fallbackText: string) => {
  return termsText && !isTermsNotFoundMessage(termsText) ? termsText : fallbackText
}

const buildTermsPayload = ({
  empresaId,
  usuarioId,
  recordId,
  terminos
}: {
  empresaId: number | string
  usuarioId: number | string
  recordId: number | string | null
  terminos: string
}) => ({
  // Payload amplio para ajustarse al contrato actual del backend.
  empresaId,
  empresaid: empresaId,
  usuarioId,
  usuarioid: usuarioId,
  id: recordId,
  terminos,
  terminosCondiciones: terminos,
  terminosCondicionesApp: terminos,
  contenido: terminos,
  texto: terminos
})

const TerminosCondicionesApp = () => {
  const params = useParams()
  const translations = TraduccionPages(params).Empresa.TerminosCondicionesAppConfig
  const infoUser = JSON.parse(localStorage.getItem('Values') || '{}')
  const empresaId = infoUser?.empresaId
  const usuarioId = infoUser?.usuarioid

  const [terminos, setTerminos] = useState('')
  const [savedTerms, setSavedTerms] = useState('')
  const [recordId, setRecordId] = useState<number | string | null>(null)
  const [hasSavedRecord, setHasSavedRecord] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [alert, setAlert] = useState<AlertState>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showAlert = (message: string, severity: AlertState['severity']) => {
    setAlert({ open: true, message, severity })
  }

  const applyTermsState = (termsState: TermsState) => {
    const initialTerms = getInitialTermsText(termsState.text, translations.defaultTerms)

    setTerminos(initialTerms)
    setSavedTerms(initialTerms)
    setRecordId(termsState.id)
    setHasSavedRecord(termsState.exists)
  }

  useEffect(() => {
    const loadTerms = async () => {
      if (!empresaId) return

      setLoading(true)

      try {
        const response = await GetTerminosCondicionesApp(empresaId)
        const termsState = normalizeTermsResponse(response)

        applyTermsState(termsState)
      } catch (error) {
        showAlert(error instanceof Error ? error.message : translations.loadError, 'error')
        setTerminos(translations.defaultTerms)
        setSavedTerms(translations.defaultTerms)
        setHasSavedRecord(false)
      } finally {
        setLoading(false)
      }
    }

    loadTerms()
  }, [empresaId, translations.defaultTerms, translations.loadError])

  const handleSave = async () => {
    setSaving(true)

    try {
      let shouldUpdate = hasSavedRecord
      let currentRecordId = recordId

      if (!shouldUpdate && empresaId) {
        // Revalida antes de insertar para evitar duplicados si el registro fue creado.
        const response = await GetTerminosCondicionesApp(empresaId)
        const termsState = normalizeTermsResponse(response)

        currentRecordId = termsState.id
        shouldUpdate = termsState.exists
      }

      const payload = buildTermsPayload({
        empresaId,
        usuarioId,
        recordId: currentRecordId,
        terminos,
      })

      const response = shouldUpdate
        ? await UpdateTerminosCondicionesApp(payload)
        : await InsertTerminosCondicionesApp(payload)

      const savedTermsState = normalizeTermsResponse(response)

      setRecordId(savedTermsState.id ?? currentRecordId)
      setSavedTerms(terminos)
      setHasSavedRecord(true)
      showAlert(translations.success, 'success')
    } catch (error) {
      showAlert(error instanceof Error ? error.message : translations.saveError, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setTerminos(savedTerms)
  }

  return (
    <>
      <Snackbar
        open={alert.open}
        autoHideDuration={4000}
        onClose={() => setAlert(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setAlert(prev => ({ ...prev, open: false }))}
          severity={alert.severity}
          variant='filled'
          sx={{ width: '100%' }}
        >
          {alert.message}
        </Alert>
      </Snackbar>

      <Card sx={{ borderRadius: 1, boxShadow: '0 2px 12px rgba(47, 43, 61, 0.12)' }}>
        <CardContent sx={{ p: { xs: 4, sm: 6 } }}>
          <Box sx={{ mb: 4 }}>
            <Typography variant='h6' sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {translations.title}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {translations.subtitle}
            </Typography>
          </Box>

          <Divider sx={{ mb: 6 }} />

          <Box
            sx={{
              bgcolor: theme => (theme.palette.mode === 'dark' ? 'background.default' : '#f8f8f9'),
              borderRadius: 5,
              p: { xs: 4, sm: 5 },
              minHeight: { xs: 420, md: 620 }
            }}
          >
            <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 2 }}>
              {loading ? translations.loading : translations.currentText}
            </Typography>

            <CustomTextField
              fullWidth
              multiline
              minRows={22}
              value={terminos}
              disabled={loading || saving}
              onChange={event => setTerminos(event.target.value)}
              sx={{
                '& .MuiInputBase-root': {
                  bgcolor: 'transparent',
                  alignItems: 'flex-start',
                  p: 0,
                  fontSize: 13,
                  lineHeight: 1.65,
                  boxShadow: 'none'
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  border: '0 !important'
                },
                '& textarea': {
                  fontWeight: 500
                }
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
            <Button variant='outlined' color='secondary' onClick={handleCancel} disabled={loading || saving}>
              {translations.cancel}
            </Button>
            <Button
              variant='contained'
              onClick={handleSave}
              disabled={loading || saving || !terminos.trim()}
              startIcon={saving ? <CircularProgress size={18} color='inherit' /> : null}
            >
              {saving ? translations.saving : translations.saveChanges}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </>
  )
}

export default TerminosCondicionesApp
