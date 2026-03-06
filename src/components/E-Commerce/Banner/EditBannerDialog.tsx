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
import { useParams } from 'next/navigation'

import CustomTextField from '@core/components/mui/TextField'

type BannerStatus = 'Activo' | 'Programado' | 'Inactivo'

type BannerForEdit = {
  id: number
  titulo: string
  descripcion: string
  imageUrl: string
  estado: BannerStatus
}

type BannerEditForm = {
  titulo: string
  estado: BannerStatus
  producto: string
  sucursal: string
  notificar: boolean
  desdeFecha: string
  hastaFecha: string
  dias: string[]
  horaInicio: string
  horaFin: string
  descripcion: string
}

type EditBannerDialogProps = {
  open: boolean
  onClose: () => void
  banner: BannerForEdit | null
}

const allDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

const initialForm: BannerEditForm = {
  titulo: '',
  estado: 'Activo',
  producto: 'Ninguno',
  sucursal: 'Naco',
  notificar: false,
  desdeFecha: '2024-06-17',
  hastaFecha: '2024-06-20',
  dias: [],
  horaInicio: '09:00',
  horaFin: '18:00',
  descripcion: ''
}

const EditBannerDialog = ({ open, onClose, banner }: EditBannerDialogProps) => {
  const params = useParams()
  const lang = Array.isArray(params?.lang) ? params.lang[0] : params?.lang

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
          uploadHint: 'PNG transparente 766 x 264 px máximo',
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
          uploadHint: 'Transparent PNG 766 x 264 px maximum',
          browseImage: 'Browse Image',
          discard: 'Discard',
          publish: 'Publish Banner'
        }

  const [bannerImage, setBannerImage] = useState<string>('')
  const imageInputRef = useRef<HTMLInputElement>(null)
  const [editForm, setEditForm] = useState<BannerEditForm>(initialForm)

  useEffect(() => {
    if (!open) {
      return
    }

    if (banner) {
      setBannerImage(banner.imageUrl)
      setEditForm({
        ...initialForm,
        titulo: banner.titulo,
        estado: banner.estado,
        descripcion: banner.descripcion
      })

      return
    }

    setBannerImage('')
    setEditForm(initialForm)
  }, [open, banner])

  const handleToggleDay = (day: string) => {
    setEditForm(previous => ({
      ...previous,
      dias: previous.dias.includes(day) ? previous.dias.filter(selectedDay => selectedDay !== day) : [...previous.dias, day]
    }))
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const localPreview = URL.createObjectURL(file)

    setBannerImage(localPreview)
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
              label={uiText.selectProductLabel}
              value={editForm.producto}
              onChange={event => setEditForm(previous => ({ ...previous, producto: event.target.value }))}
              fullWidth
            >
              <MenuItem value='Ninguno'>{uiText.noneOption}</MenuItem>
            </CustomTextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              select
              label={uiText.branchLabel}
              value={editForm.sucursal}
              onChange={event => setEditForm(previous => ({ ...previous, sucursal: event.target.value }))}
              fullWidth
            >
              <MenuItem value='Naco'>Naco</MenuItem>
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

          <Grid item xs={12} sm={6}>
            <CustomTextField
              type='date'
              label={uiText.fromDateLabel}
              value={editForm.desdeFecha}
              onChange={event => setEditForm(previous => ({ ...previous, desdeFecha: event.target.value }))}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              type='date'
              label={uiText.toDateLabel}
              value={editForm.hastaFecha}
              onChange={event => setEditForm(previous => ({ ...previous, hastaFecha: event.target.value }))}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Grid>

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
              {bannerImage ? (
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

              <Button variant='tonal' size='small' onClick={() => imageInputRef.current?.click()}>
                {uiText.browseImage}
              </Button>

              <input
                ref={imageInputRef}
                hidden
                type='file'
                accept='image/png,image/jpeg,image/jpg'
                onChange={handleImageChange}
              />
            </Box>
          </Grid>

          <Grid item xs={12} className='flex justify-center gap-3'>
            <Button variant='outlined' color='secondary' onClick={onClose}>
              {uiText.discard}
            </Button>
            <Button variant='contained' onClick={onClose}>
              {uiText.publish}
            </Button>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  )
}

export default EditBannerDialog
