'use client'

import { useEffect, useMemo, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Pagination from '@mui/material/Pagination'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import OptionMenu from '@core/components/option-menu'
import tableStyles from '@core/styles/table.module.css'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'
import { getOnboardingPromotions, saveOnboardingPromotion } from '@/libs/ShoppingApi/OnboardingRequest'
import type { OnboardingPromotion } from '@/types/apps/Shopping/OnboardingTypes'
import { formatScheduleDate, getOnboardingStatus } from '@/utils/onboardingSchedule'
import { DEFAULT_ONBOARDING_PRESENTATION } from '@/utils/onboardingPresentation'
import OnboardingEditor from './OnboardingEditor'

const statusColors = { Activo: 'success', Inactivo: 'error', Programado: 'info', Finalizado: 'default' } as const

function formatDate(value: string | null) {
  if (!value) return ''

  // Las fechas sin zona de SQL Server se guardan en UTC.
  const date = new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`)

  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(date)
}

export default function OnboardingTable() {
  const [empresaId, setEmpresaId] = useState<number | null>(null)
  const [rows, setRows] = useState<OnboardingPromotion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const [editor, setEditor] = useState<{ promotion: OnboardingPromotion | null } | null>(null)
  const [statusTarget, setStatusTarget] = useState<OnboardingPromotion | null>(null)
  const [updating, setUpdating] = useState(false)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    try {
      const values = JSON.parse(localStorage.getItem('Values') || '{}')

      setEmpresaId(Number(values.empresaId) || 0)
    } catch {
      setEmpresaId(0)
    }
  }, [])

  useEffect(() => {
    if (empresaId === null) return
    if (!empresaId) {
      setLoading(false)
      setError('No se encontró la empresa de tu sesión. Vuelve a iniciar sesión.')

      return
    }

    const controller = new AbortController()

    setLoading(true)
    setError('')
    getOnboardingPromotions(empresaId, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setRows(data)
      })
      .catch(cause => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar el onboarding.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [empresaId, refresh])

  // Filtra primero y pagina los resultados encontrados.
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return rows.filter(row =>
      [row.titulo, row.etiqueta, row.descripcion, row.textoDestacado, getOnboardingStatus(row, now)].some(value =>
        value?.toLocaleLowerCase().includes(query)
      )
    )
  }, [rows, search, now])
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * pageSize
  const visibleRows = filtered.slice(start, start + pageSize)

  // Cambia el estado sin perder textos, imagen ni fechas de la promocion.
  const toggleStatus = async () => {
    if (!statusTarget || !empresaId) return
    setUpdating(true)
    setError('')

    try {
      const { id, isEnable, etiqueta, titulo, textoDestacado, descripcion, imagenUrl } = statusTarget

      await saveOnboardingPromotion(
        empresaId,
        {
          isEnable: !isEnable,
          etiqueta,
          titulo,
          textoDestacado,
          descripcion,
          imagenUrl,
          fechaDesde: statusTarget.fechaDesde ?? null,
          fechaHasta: statusTarget.fechaHasta ?? null,
          tipoPresentacion: statusTarget.tipoPresentacion ?? DEFAULT_ONBOARDING_PRESENTATION
        },
        id
      )
      setRows(previous => previous.map(row => (row.id === id ? { ...row, isEnable: !isEnable } : row)))
      setSuccess(isEnable ? 'Onboarding desactivado.' : 'Onboarding activado.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo cambiar el estado.')
    } finally {
      setStatusTarget(null)
      setUpdating(false)
    }
  }

  return (
    <>
      {success && (
        <Alert severity='success' onClose={() => setSuccess('')} sx={{ mb: 4 }}>
          {success}
        </Alert>
      )}
      {error && (
        <Alert
          severity='error'
          sx={{ mb: 4 }}
          action={
            empresaId ? (
              <Button color='inherit' size='small' onClick={() => setRefresh(value => value + 1)}>
                Reintentar
              </Button>
            ) : undefined
          }
        >
          {error}
        </Alert>
      )}
      <Card
        sx={{ overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: '0 2px 8px rgb(0 0 0 / 5%)' }}
      >
        <Box sx={{ px: { xs: 4, sm: 5 }, pt: 5, pb: 5 }}>
          <Typography variant='h6' sx={{ fontSize: 17, fontWeight: 500 }}>
            Onboarding promocionales
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ mt: 6 }} justifyContent='space-between'>
            <CustomTextField
              placeholder='Buscar onboarding'
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setPage(1)
              }}
              sx={{ width: { xs: '100%', sm: 270 } }}
              inputProps={{ 'aria-label': 'Buscar onboarding' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='tabler-search text-lg' />
                  </InputAdornment>
                )
              }}
            />
            <Stack direction='row' spacing={3}>
              <CustomTextField
                select
                value={pageSize}
                sx={{ width: 80 }}
                SelectProps={{ inputProps: { 'aria-label': 'Filas por página' } }}
                onChange={event => {
                  setPageSize(Number(event.target.value))
                  setPage(1)
                }}
              >
                {[10, 25, 50].map(size => (
                  <MenuItem key={size} value={size}>
                    {size}
                  </MenuItem>
                ))}
              </CustomTextField>
              <Button
                variant='contained'
                disabled={!empresaId || loading}
                startIcon={<i className='tabler-plus text-lg' />}
                sx={{ whiteSpace: 'nowrap', flex: { xs: 1, sm: 'initial' } }}
                onClick={() => setEditor({ promotion: null })}
              >
                Crear onboarding
              </Button>
            </Stack>
          </Stack>
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <table
            className={tableStyles.table}
            aria-label='Promociones de onboarding'
            style={{ minWidth: 790, tableLayout: 'fixed' }}
          >
            <thead>
              <tr>
                {['Acciones', 'Contenido', 'Estado', 'Programación', 'Vigencia'].map((label, index) => (
                  <th
                    key={label}
                    style={{ width: [100, 310, 130, 160, 170][index], textAlign: index === 1 ? 'left' : 'center' }}
                  >
                    <Box
                      sx={{ borderRight: index < 4 ? '1px solid' : undefined, borderColor: 'divider', fontSize: 12 }}
                    >
                      {label}
                    </Box>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 3 }, (_, index) => (
                  <tr key={index} aria-hidden='true'>
                    {[0, 1, 2, 3, 4].map(cell => (
                      <td key={cell}>
                        <Skeleton height={cell === 1 ? 62 : 28} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={5}>
                    <Typography color='text.secondary' sx={{ py: 8, textAlign: 'center' }}>
                      No se pudo cargar el listado.
                    </Typography>
                  </td>
                </tr>
              ) : visibleRows.length ? (
                visibleRows.map(row => {
                  const status = getOnboardingStatus(row, now)

                  return (
                    <tr key={row.id}>
                      <td style={{ textAlign: 'center' }}>
                        <PermisosAcciones
                          options={[
                            {
                              text: 'Editar',
                              icon: 'tabler-edit',
                              accionId: ACTION_IDS.EDITAR_BANNER,
                              menuItemProps: { onClick: () => setEditor({ promotion: row }) }
                            },
                            {
                              text: row.isEnable ? 'Desactivar' : 'Activar',
                              icon: row.isEnable ? 'tabler-eye-off' : 'tabler-eye',
                              accionId: ACTION_IDS.EDITAR_BANNER,
                              menuItemProps: { onClick: () => setStatusTarget(row) }
                            }
                          ]}
                        >
                          {options =>
                            options.length ? (
                              <OptionMenu
                                iconButtonProps={{
                                  'aria-label': `Acciones de ${row.titulo || `onboarding ${row.id}`}`
                                }}
                                options={options}
                              />
                            ) : null
                          }
                        </PermisosAcciones>
                      </td>
                      <td>
                        <Stack direction='row' spacing={3} alignItems='center' sx={{ py: 2 }}>
                          <Box
                            sx={{
                              width: 88,
                              height: 52,
                              flexShrink: 0,
                              borderRadius: 1,
                              overflow: 'hidden',
                              bgcolor: 'action.hover',
                              display: 'grid',
                              placeItems: 'center'
                            }}
                          >
                            {row.imagenUrl ? (
                              <Box
                                component='img'
                                src={row.imagenUrl}
                                alt=''
                                loading='lazy'
                                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={event => {
                                  event.currentTarget.style.display = 'none'
                                }}
                              />
                            ) : (
                              <i className='tabler-photo text-2xl' />
                            )}
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant='body2'
                              title={row.titulo || ''}
                              noWrap
                              sx={{ fontWeight: 500, color: 'text.primary', maxWidth: 175 }}
                            >
                              {(row.tipoPresentacion !== 'PantallaCompleta' && row.titulo) || `Onboarding #${row.id}`}
                            </Typography>
                            {(row.etiqueta || row.tipoPresentacion === 'PantallaCompleta') && (
                              <Typography
                                variant='caption'
                                color='text.secondary'
                                noWrap
                                sx={{ display: 'block', maxWidth: 175 }}
                              >
                                {row.tipoPresentacion === 'PantallaCompleta' ? 'Pantalla completa' : row.etiqueta}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <Chip
                          size='small'
                          variant='tonal'
                          color={statusColors[status]}
                          label={status}
                          sx={{ borderRadius: 1, fontSize: 12, height: 25 }}
                        />
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <Typography variant='body2'>{row.fechaDesde ? 'Temporal' : 'Permanente'}</Typography>
                        {row.fechaDesde && (
                          <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                            Desde: {formatScheduleDate(row.fechaDesde)}
                          </Typography>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <Typography variant='body2'>
                          {row.fechaHasta ? `Hasta: ${formatScheduleDate(row.fechaHasta)}` : 'Sin vencimiento'}
                        </Typography>
                        {row.createdAt && (
                          <Typography variant='caption' color='text.secondary'>
                            Creado: {formatDate(row.createdAt)}
                          </Typography>
                        )}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5}>
                    <Stack alignItems='center' spacing={2} sx={{ py: 10, whiteSpace: 'normal', textAlign: 'center' }}>
                      <Box
                        sx={{
                          width: 52,
                          height: 52,
                          borderRadius: '50%',
                          bgcolor: 'action.hover',
                          display: 'grid',
                          placeItems: 'center'
                        }}
                      >
                        <i className='tabler-photo-plus text-2xl' />
                      </Box>
                      <Typography variant='subtitle2'>
                        {search ? 'No hay coincidencias' : 'Aún no hay onboarding'}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {search
                          ? 'Prueba con otro título o etiqueta.'
                          : 'Crea una promoción con su imagen y textos para la app.'}
                      </Typography>
                    </Stack>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Box>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems='center'
          justifyContent='space-between'
          gap={3}
          sx={{ px: 5, py: 3, borderTop: '1px solid', borderColor: 'divider' }}
        >
          <Typography variant='caption' color='text.secondary' aria-live='polite'>
            {loading
              ? 'Cargando…'
              : error
                ? 'Listado no disponible'
                : `Mostrando ${filtered.length ? start + 1 : 0}–${Math.min(start + pageSize, filtered.length)} de ${filtered.length}`}
          </Typography>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_, value) => setPage(value)}
            shape='rounded'
            color='primary'
            size='small'
            showFirstButton
            showLastButton
            disabled={loading || Boolean(error) || !filtered.length}
            sx={{ '& .MuiPaginationItem-root': { bgcolor: 'action.hover' } }}
          />
        </Stack>
      </Card>
      {editor && empresaId ? (
        <OnboardingEditor
          promotion={editor.promotion}
          empresaId={empresaId}
          onClose={() => setEditor(null)}
          onSaved={() => {
            setEditor(null)
            setSuccess('Onboarding guardado correctamente.')
            setRefresh(value => value + 1)
          }}
        />
      ) : null}
      <Dialog
        open={Boolean(statusTarget)}
        onClose={() => {
          if (!updating) setStatusTarget(null)
        }}
        fullWidth
        maxWidth='xs'
        aria-labelledby='onboarding-status-title'
      >
        <DialogTitle id='onboarding-status-title'>
          {statusTarget?.isEnable ? 'Desactivar onboarding' : 'Activar onboarding'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {statusTarget?.isEnable
              ? 'La promoción dejará de mostrarse en la app.'
              : 'La promoción estará disponible en la app durante su período de vigencia.'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 5, pb: 4 }}>
          <Button color='secondary' disabled={updating} onClick={() => setStatusTarget(null)}>
            Cancelar
          </Button>
          <Button variant='contained' disabled={updating} onClick={() => void toggleStatus()}>
            {updating ? 'Guardando…' : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
