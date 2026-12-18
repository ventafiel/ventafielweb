'use client'

import { useEffect, useRef, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import ListItemText from '@mui/material/ListItemText'
import { useParams } from 'next/navigation'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { esES } from '@mui/x-date-pickers/locales'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import 'dayjs/locale/es'

import CustomTextField from '@core/components/mui/TextField'
import { AddBanner, UpdateBanner } from '@/libs/ShoppingApi/BannersRequest'
import { GetProducts } from '@/libs/ShoppingApi/ProductosRequest'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import type { BannerRow, BannerStatus } from '@/types/apps/Shopping/BannerTypes'
import { validateBannerImage } from '@/utils/imageValidation'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type ProductOption = { id: number; nombre: string }
type SucursalOption = { empresaid: number; nombre: string; rnc?: string }

type BannerEditForm = {
  titulo: string
  estado: BannerStatus
  producto: string
  sucursal: string
  notificar: boolean
  desdeFecha: Dayjs | null
  hastaFecha: Dayjs | null
  dias: string[]
  horaInicio: string
  horaFin: string
  descripcion: string
}

type EditBannerDialogProps = {
  open: boolean
  onClose: () => void
  banner: BannerRow | null
  empresaId: number
  rnc?: string
  empresaName?: string
  onSave?: () => void
}

/** Valores por día para calcular diasActivos (bitmask: L=1, M=2, X=4, J=8, V=16, S=32, D=64) */
const DIAS: Record<string, number> = { L: 1, M: 2, X: 4, J: 8, V: 16, S: 32, D: 64 }

const allDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

function diasActivosFromSelected(dias: string[]): number {
  return dias.reduce((sum, day) => sum + (DIAS[day] ?? 0), 0)
}

function selectedDiasFromNumber(diasActivos: number): string[] {
  return allDays.filter(day => (diasActivos & (DIAS[day] ?? 0)) !== 0)
}

const createInitialForm = (): BannerEditForm => ({
  titulo: '',
  estado: 'Activo',
  producto: '',
  sucursal: '',
  notificar: false,
  desdeFecha: dayjs().startOf('day'),
  hastaFecha: dayjs().startOf('day'),
  dias: [],
  horaInicio: '09:00',
  horaFin: '18:00',
  descripcion: ''
})

function toDateISO(dateStr: string): string {
  if (!dateStr) return new Date().toISOString()
  const d = new Date(dateStr)

  return d.toISOString()
}

function toTimeHHmmss(timeStr: string): string {
  if (!timeStr) return '00:00:00'
  const parts = timeStr.split(':')

  if (parts.length >= 3) return timeStr
  if (parts.length === 2) return `${timeStr}:00`

  return `${timeStr.padStart(2, '0')}:00:00`
}

const EditBannerDialog = ({ open, onClose, banner, empresaId, rnc, onSave }: EditBannerDialogProps) => {
  const params = useParams()
  const lang = Array.isArray(params?.lang) ? params.lang[0] : params?.lang
  const valor = typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('Values') || '{}') : {}
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))
  const [saving, setSaving] = useState(false)
  const [products, setProducts] = useState<ProductOption[]>([])
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [selectedSucursales, setSelectedSucursales] = useState<string[]>([])

  const handleSucursalesChange = (event: any) => {
    const value = event.target.value as string[]

    if (value.includes('all')) {
      if (selectedSucursales.length === sucursales.length) {
        setSelectedSucursales([])
        setEditForm(prev => ({ ...prev, producto: '' }))
      } else {
        const allIds = sucursales.map(s => String(s.empresaid))

        setSelectedSucursales(allIds)
        setEditForm(prev => ({ ...prev, producto: '' }))
      }

      return
    }

    setSelectedSucursales(value)

    if (value[0] !== selectedSucursales[0]) {
      setEditForm(prev => ({ ...prev, producto: '' }))
    }
  }

  const uiText =
    lang === 'es'
      ? {
        title: 'Crear Banner Promocional',
        bannerTitleLabel: 'Título de Banner',
        statusLabel: 'Estado',
        statusActive: 'Activo',
        statusScheduled: 'Programado',
        statusInactive: 'Inactivo',
        selectProductLabel: 'Seleccionar Producto',
        noneOption: 'Ninguno',
        branchLabel: 'Sucursal',
        notifyLabel: 'Notificar a los usuarios de app sobre esta promoción',
        fromDateLabel: 'Desde',
        toDateLabel: 'Hasta',
        fromDaysLabel: 'Desde',
        startHourLabel: 'Hora de Inicio',
        endHourLabel: 'Hora Fin',
        descriptionLabel: 'Descripción',
        uploadTitle: 'Sube tu banner aquí',
        uploadHint: '1600 × 900 px exactos · WebP, JPG o PNG',
        browseImage: 'Buscar imagen',
        discard: 'Descartar',
        publish: 'Publicar Banner'
      }
      : {
        title: 'Create Promotional Banner',
        bannerTitleLabel: 'Banner Title',
        statusLabel: 'Status',
        statusActive: 'Active',
        statusScheduled: 'Scheduled',
        statusInactive: 'Inactive',
        selectProductLabel: 'Select Product',
        noneOption: 'None',
        branchLabel: 'Branch',
        notifyLabel: 'Notify app users about this promotion',
        fromDateLabel: 'From',
        toDateLabel: 'To',
        fromDaysLabel: 'From',
        startHourLabel: 'Start Time',
        endHourLabel: 'End Time',
        descriptionLabel: 'Description',
        uploadTitle: 'Upload your banner here',
        uploadHint: 'Exactly 1600 × 900 px · WebP, JPG or PNG',
        browseImage: 'Browse Image',
        discard: 'Discard',
        publish: 'Publish Banner'
      }

  const [bannerImage, setBannerImage] = useState<string>('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageError, setImageError] = useState('')
  const imageInputRef = useRef<HTMLInputElement>(null)
  const [editForm, setEditForm] = useState<BannerEditForm>(createInitialForm)
  const [dateErrors, setDateErrors] = useState({ desdeFecha: false, hastaFecha: false })

  const validDates =
    Boolean(editForm.desdeFecha?.isValid() && editForm.hastaFecha?.isValid()) &&
    !dateErrors.desdeFecha && !dateErrors.hastaFecha

  const uploadImageToApi = async (file: File): Promise<string> => {
    const formData = new FormData()

    formData.append('file', file)

    const response = await fetch(imageUploadRoutes.Empresa, {
      method: 'POST',
      body: formData
    })

    if (!response.ok) throw new Error('Error al subir la imagen')
    const result = await response.json()

    return result?.url ?? result
  }

  useEffect(() => {
    if (!open || !empresaId) return

    setLoadingOptions(true)

    const sucursalPromise = rnc
      ? GetSucursales({ rnc, status: 'ACT' })
        .then((list: any[]) =>
          Array.isArray(list) ? list.map((s: any) => ({ empresaid: s.empresaid ?? s.id, nombre: s.nombre || '' })) : []
        )
        .catch(err => {
          console.error('Error al obtener sucursales:', err)

          return []
        })
      : Promise.resolve([])

    sucursalPromise
      .then(sucs => {
        let finalSucs = sucs

        if (isBranchLimited) {
          finalSucs = finalSucs.filter(s => Number(s.empresaid) === Number(valor.userSucursal))
        }

        setSucursales(finalSucs)
      })
      .catch(err => {
        console.error('Error al procesar sucursales:', err)
        setSucursales([])
      })
      .finally(() => setLoadingOptions(false))
  }, [open, empresaId, rnc, isBranchLimited, valor?.userSucursal])

  useEffect(() => {
    const activeSucursal = selectedSucursales[0] || ''

    if (!open || !empresaId || (empresaId === 1339 && !activeSucursal)) {
      setProducts([])

      return
    }

    setLoadingProducts(true)
    const targetSucursal = empresaId === 1339 ? Number(activeSucursal) : 0

    GetProducts({
      empresaid: empresaId,
      status: '0',
      statusCategoria: '0',
      sucursalID: targetSucursal
    })
      .catch(err => {
        console.error('Error temporal en primera consulta de productos:', err)

        if (targetSucursal !== 0) {
          return GetProducts({
            empresaid: empresaId,
            status: '0',
            statusCategoria: '0',
            sucursalID: 0
          })
        }

        throw err
      })
      .then((list: any[]) => {
        const mappedProds = Array.isArray(list)
          ? list.map((p: any) => ({ id: p.id, nombre: p.nombre || `Producto ${p.id}` }))
          : []

        setProducts(mappedProds)
      })
      .catch(err => {
        console.error('Error al obtener productos:', err)
        setProducts([])
      })
      .finally(() => setLoadingProducts(false))
  }, [open, empresaId, selectedSucursales])

  useEffect(() => {
    if (!open) {
      return
    }

    const initialForm = createInitialForm()

    setDateErrors({ desdeFecha: false, hastaFecha: false })

    if (banner?.raw) {
      const r = banner.raw

      setBannerImage(r.imagenUrl || '')
      const desde = r.fechaDesde ? dayjs(r.fechaDesde.slice(0, 10)) : initialForm.desdeFecha
      const hasta = r.fechaHasta ? dayjs(r.fechaHasta.slice(0, 10)) : initialForm.hastaFecha

      setEditForm({
        ...initialForm,
        titulo: banner.titulo,
        estado: (r.estado && ['Activo', 'Inactivo', 'Programado'].includes(r.estado) ? r.estado : r.activo ? 'Activo' : 'Inactivo') as BannerStatus,
        producto: r.productoId != null && r.productoId !== 0 ? String(r.productoId) : '',
        sucursal: r.sucursalId != null ? String(r.sucursalId) : '',
        notificar: r.notificarApp ?? false,
        desdeFecha: desde,
        hastaFecha: hasta,
        dias: selectedDiasFromNumber(r.diasActivos ?? 0),
        horaInicio: r.horaInicio?.slice(0, 5) || initialForm.horaInicio,
        horaFin: r.horaFin?.slice(0, 5) || initialForm.horaFin,
        descripcion: r.descripcion || ''
      })

      // Mapeamos las sucursales devueltas por el API relacional
      let initialSucs = r.sucursales && r.sucursales.length > 0
        ? r.sucursales.map(s => String(s.sucursalid))
        : (r.sucursalId != null && r.sucursalId !== 0 ? [String(r.sucursalId)] : [])

      if (isBranchLimited) {
        initialSucs = [String(valor.userSucursal)]
      }

      setSelectedSucursales(initialSucs)

      return
    }

    setBannerImage('')
    setEditForm(prev => ({ ...initialForm, sucursal: prev.sucursal || '' }))
    setSelectedSucursales(isBranchLimited ? [String(valor.userSucursal)] : [])
  }, [open, banner, isBranchLimited, valor?.userSucursal])

  const handleToggleDay = (day: string) => {
    setEditForm(previous => ({
      ...previous,
      dias: previous.dias.includes(day) ? previous.dias.filter(selectedDay => selectedDay !== day) : [...previous.dias, day]
    }))
  }

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return
    setUploadingImage(true)
    setImageError('')

    try {
      await validateBannerImage(file)
      const url = await uploadImageToApi(file)

      setBannerImage(url)
    } catch (e) {
      console.error(e)
      setImageError(e instanceof Error ? e.message : 'No se pudo procesar la imagen.')
    } finally {
      setUploadingImage(false)
      if (imageInputRef.current) imageInputRef.current.value = ''
    }
  }

  const handlePublish = async () => {
    if (!validDates) return

    setSaving(true)

    try {
      const productoId = editForm.producto === '' ? null : Number(editForm.producto) || null

      // La sucursalID principal (para retrocompatibilidad)
      const primarySucursalId = empresaId === 1339
        ? (Number(selectedSucursales[0]) || sucursales[0]?.empresaid || 1)
        : 0

      // Mapeamos el arreglo sucursales al formato relacional del backend
      const mappedSucursales = selectedSucursales.map(id => ({
        sucursalid: Number(id),
        bannerid: banner?.id ?? 0
      }))

      const body = {
        id: banner?.id ?? 0,
        empresaId,
        productoId: productoId ?? 0,
        sucursalId: primarySucursalId,
        notificarApp: editForm.notificar,
        fechaDesde: toDateISO(editForm.desdeFecha!.format('YYYY-MM-DD')),
        fechaHasta: toDateISO(editForm.hastaFecha!.format('YYYY-MM-DD')),
        diasActivos: diasActivosFromSelected(editForm.dias),
        horaInicio: toTimeHHmmss(editForm.horaInicio),
        horaFin: toTimeHHmmss(editForm.horaFin),
        descripcion: editForm.descripcion,
        titulo: editForm.titulo || '',
        imagenUrl: bannerImage || '',
        estado: editForm.estado,
        fechaCreacion: banner?.raw?.fechaCreacion || new Date().toISOString(),
        sucursales: mappedSucursales
      }

      if (banner?.raw) {
        await UpdateBanner(body)
      } else {
        await AddBanner(body)
      }

      onSave?.()
      onClose()
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='md' sx={{ '& .MuiDialog-paper': { p: 4 } }}>
      <DialogContent className='pt-2'>
        <Typography variant='h4' className='text-center mb-6'>
          {uiText.title}
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              label={uiText.bannerTitleLabel}
              value={editForm.titulo}
              onChange={event => setEditForm(previous => ({ ...previous, titulo: event.target.value }))}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              select
              label={uiText.statusLabel}
              value={editForm.estado}
              onChange={event =>
                setEditForm(previous => ({
                  ...previous,
                  estado: event.target.value as BannerStatus
                }))
              }
              fullWidth
            >
              <MenuItem value='Activo'>{uiText.statusActive}</MenuItem>
              <MenuItem value='Programado'>{uiText.statusScheduled}</MenuItem>
              <MenuItem value='Inactivo'>{uiText.statusInactive}</MenuItem>
            </CustomTextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              select
              label={lang === 'es' ? 'Sucursales' : 'Branches'}
              value={selectedSucursales}
              onChange={handleSucursalesChange}
              fullWidth
              disabled={loadingOptions || isBranchLimited}
              InputProps={{
                endAdornment: loadingOptions ? (
                  <InputAdornment position='end' sx={{ marginRight: 6 }}>
                    <CircularProgress size={20} />
                  </InputAdornment>
                ) : null
              }}
              SelectProps={{
                multiple: true,
                renderValue: (selected) => {
                  const selArray = selected as string[]

                  if (selArray.length === 0) return lang === 'es' ? 'Seleccionar sucursales' : 'Select branches'
                  if (selArray.length === sucursales.length) return lang === 'es' ? 'Todas las sucursales' : 'All branches'
                  
                  return selArray
                    .map(id => sucursales.find(s => String(s.empresaid) === id)?.nombre || '')
                    .filter(Boolean)
                    .join(', ')
                }
              }}
            >
              {sucursales.length > 0 && (
                <MenuItem value='all'>
                  <Checkbox checked={selectedSucursales.length === sucursales.length} indeterminate={selectedSucursales.length > 0 && selectedSucursales.length < sucursales.length} />
                  <ListItemText primary={lang === 'es' ? 'Seleccionar todas' : 'Select all'} />
                </MenuItem>
              )}
              {sucursales.map(s => (
                <MenuItem key={s.empresaid} value={String(s.empresaid)}>
                  <Checkbox checked={selectedSucursales.includes(String(s.empresaid))} />
                  <ListItemText primary={s.nombre} />
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              select
              label={uiText.selectProductLabel}
              value={editForm.producto}
              onChange={event => setEditForm(previous => ({ ...previous, producto: event.target.value }))}
              fullWidth
              disabled={loadingOptions || loadingProducts || (!selectedSucursales.length && empresaId === 1339)}
              InputProps={{
                endAdornment: loadingProducts ? (
                  <InputAdornment position='end' sx={{ marginRight: 6 }}>
                    <CircularProgress size={20} />
                  </InputAdornment>
                ) : null
              }}
              SelectProps={{ displayEmpty: true }}
            >
              {loadingProducts ? (
                <MenuItem value=''>Cargando productos...</MenuItem>
              ) : !selectedSucursales.length && empresaId === 1339 ? (
                <MenuItem value=''>{lang === 'es' ? 'Seleccione una sucursal' : 'Select a branch'}</MenuItem>
              ) : (
                <MenuItem value=''>{uiText.noneOption}</MenuItem>
              )}
              {!loadingProducts &&
                products.map(p => (
                  <MenuItem key={p.id} value={String(p.id)}>
                    {p.nombre}
                  </MenuItem>
                ))}
            </CustomTextField>
          </Grid>

          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.notificar}
                  onChange={event => setEditForm(previous => ({ ...previous, notificar: event.target.checked }))}
                />
              }
              label={uiText.notifyLabel}
            />
          </Grid>

          <LocalizationProvider
            dateAdapter={AdapterDayjs}
            adapterLocale={lang === 'es' ? 'es' : 'en'}
            localeText={lang === 'es' ? esES.components.MuiLocalizationProvider.defaultProps.localeText : undefined}
          >
            {(['desdeFecha', 'hastaFecha'] as const).map(field => (
              <Grid item xs={12} sm={6} key={field}>
                <DatePicker
                  label={field === 'desdeFecha' ? uiText.fromDateLabel : uiText.toDateLabel}
                  value={editForm[field]}
                  onChange={value => setEditForm(previous => ({ ...previous, [field]: value }))}
                  onError={error => setDateErrors(previous => ({ ...previous, [field]: Boolean(error) }))}
                  format='DD/MM/YYYY'
                  openTo='day'
                  showDaysOutsideCurrentMonth
                  fixedWeekNumber={6}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: 'small',
                      helperText: `${lang === 'es' ? 'Hoy' : 'Today'}: ${dayjs().format('DD/MM/YYYY')}`
                    },
                    toolbar: { hidden: true },
                    desktopPaper: {
                      sx: {
                        borderRadius: 2,
                        mt: 1,
                        boxShadow: '0 6px 20px rgb(0 0 0 / 14%)'
                      }
                    },
                    mobilePaper: { sx: { borderRadius: 2 } },
                    layout: {
                      sx: {
                        '& .MuiPickersCalendarHeader-root': {
                          m: 0, px: 4, minHeight: 56, borderBottom: '1px solid', borderColor: 'divider'
                        },
                        '& .MuiPickersCalendarHeader-label': { fontSize: 14, fontWeight: 600, textTransform: 'capitalize' },
                        '& .MuiDayCalendar-weekDayLabel': { fontSize: 12, color: 'text.secondary' },
                        '& .MuiPickersDay-root': { borderRadius: '50%', fontSize: 13 },
                        '& .MuiPickersDay-today:not(.Mui-selected)': { borderColor: 'primary.main', color: 'primary.main' }
                      }
                    },
                    actionBar: { actions: ['today', 'accept'] }
                  }}
                />
              </Grid>
            ))}
          </LocalizationProvider>

          <Grid item xs={12}>
            <Typography variant='body2' className='mb-2'>
              {uiText.fromDaysLabel}
            </Typography>
            <Box className='flex flex-wrap gap-2'>
              {allDays.map(day => {
                const isSelected = editForm.dias.includes(day)

                return (
                  <Button
                    key={day}
                    variant={isSelected ? 'contained' : 'outlined'}
                    size='small'
                    onClick={() => handleToggleDay(day)}
                    className='min-w-[38px]'
                  >
                    {day}
                  </Button>
                )
              })}
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              type='time'
              label={uiText.startHourLabel}
              value={editForm.horaInicio}
              onChange={event => setEditForm(previous => ({ ...previous, horaInicio: event.target.value }))}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              type='time'
              label={uiText.endHourLabel}
              value={editForm.horaFin}
              onChange={event => setEditForm(previous => ({ ...previous, horaFin: event.target.value }))}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              multiline
              minRows={3}
              label={uiText.descriptionLabel}
              value={editForm.descripcion}
              onChange={event => setEditForm(previous => ({ ...previous, descripcion: event.target.value }))}
              fullWidth
            />
          </Grid>

          <Grid item xs={12}>
            <Box className='border border-dashed rounded p-8 text-center flex flex-col items-center gap-2'>
              {uploadingImage ? (
                <>
                  <CircularProgress size={48} />
                  <Typography variant='body2' color='text.secondary'>
                    Subiendo imagen...
                  </Typography>
                </>
              ) : bannerImage ? (
                <img src={bannerImage} alt={banner?.titulo ?? 'Banner seleccionado'} className='max-h-[180px] w-auto object-contain' />
              ) : (
                <>
                  <i className='tabler-upload text-[26px] text-textSecondary' />
                  <Typography variant='h6'>{uiText.uploadTitle}</Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {uiText.uploadHint}
                  </Typography>
                </>
              )}

              <Button
                variant='tonal'
                size='small'
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingImage}
              >
                {uiText.browseImage}
              </Button>

              {imageError && <Typography variant='body2' color='error'>{imageError}</Typography>}

              <input
                ref={imageInputRef}
                hidden
                type='file'
                accept='image/webp,image/jpeg,image/png'
                onChange={handleImageChange}
              />
            </Box>
          </Grid>

          <Grid item xs={12} className='flex justify-center gap-3'>
            <Button variant='outlined' color='secondary' onClick={onClose} disabled={saving}>
              {uiText.discard}
            </Button>
            <Button variant='contained' onClick={handlePublish} disabled={saving || !validDates}>
              {saving ? '...' : uiText.publish}
            </Button>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  )
}

export default EditBannerDialog
