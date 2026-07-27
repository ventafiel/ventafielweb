'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'

// MUI Imports
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

// API Imports
import { CreateRenglonTienda, UpdateRenglonTienda, UploadAppFile } from '@/libs/CRMApi/AppsRequests'

// Third-party Imports
import Swal from 'sweetalert2'

const ALLOWED_EXTENSIONS = ['png', 'jpg', 'jpeg']
const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg']
const MAX_ICON_SIZE_MB = 5
const MAX_ICON_SIZE_BYTES = MAX_ICON_SIZE_MB * 1024 * 1024

type RenglonType = {
  renglonId: number
  empresaid: number
  nombreRenglon: string
  iconoUrl?: string | null
  iconoTipo?: string | null
  tieneTiendasActivas?: boolean
  cantidadTiendasActivas?: number
}

type DialogCrearRenglonProps = {
  open: boolean
  onClose: () => void
  empresaid: number
  renglonEditando?: RenglonType | null
  onSuccess?: () => void
}

const getRealImageMime = async (file: File): Promise<string | null> => {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())

  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a

  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff

  if (isPng) return 'image/png'
  if (isJpeg) return 'image/jpeg'

  return null
}

const getUploadedFileUrl = (uploadResult: any): string | null => {
  const uploadedFile = Array.isArray(uploadResult) ? uploadResult[0] : uploadResult

  if (typeof uploadedFile === 'string') return uploadedFile

  return uploadedFile?.Url || uploadedFile?.url || null
}

const DialogCrearRenglon = ({
  open,
  onClose,
  empresaid,
  renglonEditando,
  onSuccess
}: DialogCrearRenglonProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [nombreRenglon, setNombreRenglon] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedMime, setSelectedMime] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [removeIcon, setRemoveIcon] = useState(false)
  const [fileError, setFileError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!open) return

    setNombreRenglon(renglonEditando?.nombreRenglon || '')
    setSelectedFile(null)
    setSelectedMime(null)
    setPreviewUrl(renglonEditando?.iconoUrl || null)
    setRemoveIcon(false)
    setFileError('')
    setIsDragging(false)

    if (inputRef.current) inputRef.current.value = ''
  }, [open, renglonEditando])

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const processFile = async (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase() || ''

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setFileError('El archivo debe tener extensión .png, .jpg o .jpeg.')

      return
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setFileError('El tipo de archivo no es válido. Selecciona una imagen PNG, JPG o JPEG.')

      return
    }

    if (file.size > MAX_ICON_SIZE_BYTES) {
      setFileError(`La imagen supera el límite permitido de ${MAX_ICON_SIZE_MB} MB.`)

      return
    }

    const realMime = await getRealImageMime(file)

    if (!realMime || realMime !== file.type) {
      setFileError('El contenido del archivo no corresponde a una imagen PNG o JPEG válida.')

      return
    }

    setSelectedFile(file)
    setSelectedMime(realMime)
    setPreviewUrl(URL.createObjectURL(file))
    setRemoveIcon(false)
    setFileError('')
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) await processFile(file)

    event.target.value = ''
  }

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)

    if (isLoading) return

    const file = event.dataTransfer.files?.[0]

    if (file) await processFile(file)
  }

  const handleRemoveIcon = () => {
    setSelectedFile(null)
    setSelectedMime(null)
    setPreviewUrl(null)
    setRemoveIcon(true)
    setFileError('')

    if (inputRef.current) inputRef.current.value = ''
  }

  const handleSubmit = async () => {
    if (!nombreRenglon.trim()) {
      setFileError('')
      await Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'Por favor ingresa el nombre del renglón.'
      })

      return
    }

    if (empresaid <= 0) {
      await Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo obtener el ID de la empresa.' })

      return
    }

    setIsLoading(true)

    try {
      let iconoUrl = removeIcon ? null : renglonEditando?.iconoUrl || null
      let iconoTipo = removeIcon ? null : renglonEditando?.iconoTipo || null

      if (selectedFile && selectedMime) {
        const uploadResult = await UploadAppFile(selectedFile)
        const uploadedUrl = getUploadedFileUrl(uploadResult)

        if (!uploadedUrl) throw new Error('El servicio de almacenamiento no devolvió la URL de la imagen.')

        let parsedUrl: URL

        try {
          parsedUrl = new URL(uploadedUrl)
        } catch {
          throw new Error('El servicio de almacenamiento devolvió una URL inválida.')
        }

        if (parsedUrl.protocol !== 'https:') {
          throw new Error('La URL devuelta por el almacenamiento debe usar HTTPS.')
        }

        iconoUrl = parsedUrl.toString()
        iconoTipo = selectedMime
      }

      if (renglonEditando) {
        await UpdateRenglonTienda({
          renglonId: renglonEditando.renglonId,
          empresaid,
          nombreRenglon: nombreRenglon.trim(),
          iconoUrl,
          iconoTipo
        })
      } else {
        await CreateRenglonTienda({
          empresaid,
          NombreRenglon: nombreRenglon.trim(),
          iconoUrl,
          iconoTipo
        })
      }

      await Swal.fire({
        icon: 'success',
        title: renglonEditando ? 'Renglón actualizado' : 'Renglón creado',
        text: renglonEditando
          ? 'El renglón se actualizó exitosamente.'
          : 'El renglón se creó exitosamente.',
        timer: 2000,
        showConfirmButton: false
      })

      onClose()
      onSuccess?.()
    } catch (error: any) {
      console.error('Error al procesar renglón:', error)
      await Swal.fire({
        icon: 'error',
        title: 'No se pudo guardar',
        text:
          error?.message ||
          (renglonEditando
            ? 'Ocurrió un error al actualizar el renglón.'
            : 'Ocurrió un error al crear el renglón.')
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>{renglonEditando ? 'Editar renglón' : 'Crear nuevo renglón'}</DialogTitle>
      <DialogContent>
        <Box className='flex flex-col gap-4 pt-2'>
          <TextField
            fullWidth
            required
            label='Nombre del renglón'
            placeholder='Ej. Fast Food'
            value={nombreRenglon}
            onChange={event => setNombreRenglon(event.target.value)}
            disabled={isLoading}
            autoFocus
          />

          <Box>
            <Typography variant='subtitle2' color='text.primary' className='mb-2'>
              Ícono del renglón
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-3'>
              Sube el ícono del renglón. Formatos permitidos: PNG, JPG y JPEG. Recomendamos PNG con fondo
              transparente, proporción 1:1 y resolución de 512 × 512 px. Tamaño máximo: {MAX_ICON_SIZE_MB} MB.
            </Typography>

            <Box
              role='button'
              tabIndex={0}
              onClick={() => !isLoading && inputRef.current?.click()}
              onKeyDown={event => {
                if ((event.key === 'Enter' || event.key === ' ') && !isLoading) inputRef.current?.click()
              }}
              onDragEnter={event => {
                event.preventDefault()
                if (!isLoading) setIsDragging(true)
              }}
              onDragOver={event => event.preventDefault()}
              onDragLeave={event => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setIsDragging(false)
              }}
              onDrop={handleDrop}
              sx={{
                minHeight: 230,
                border: '2px dashed',
                borderColor: isDragging ? 'primary.main' : 'divider',
                borderRadius: 1.5,
                bgcolor: isDragging ? 'action.selected' : 'background.paper',
                cursor: isLoading ? 'default' : 'pointer',
                transition: 'border-color 0.2s ease, background-color 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 3
              }}
            >
              {previewUrl ? (
                <Box className='flex flex-col items-center gap-3'>
                  <Box
                    component='img'
                    src={previewUrl}
                    alt='Vista previa del ícono'
                    sx={{
                      width: 112,
                      height: 112,
                      borderRadius: 1,
                      objectFit: 'contain',
                      bgcolor: 'action.hover'
                    }}
                  />
                  <Box className='flex flex-wrap justify-center gap-2'>
                    <Button
                      size='small'
                      variant='contained'
                      onClick={event => {
                        event.stopPropagation()
                        inputRef.current?.click()
                      }}
                      disabled={isLoading}
                    >
                      Reemplazar imagen
                    </Button>
                    <Button
                      size='small'
                      color='error'
                      onClick={event => {
                        event.stopPropagation()
                        handleRemoveIcon()
                      }}
                      disabled={isLoading}
                    >
                      Eliminar ícono
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box className='flex flex-col items-center text-center gap-2'>
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: 1,
                      bgcolor: 'action.hover',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1
                    }}
                  >
                    <i className='tabler-upload text-[22px]' />
                  </Box>
                  <Typography color='text.secondary'>Arrastra y suelta el ícono aquí</Typography>
                  <Typography variant='body2' color='text.secondary'>
                    o
                  </Typography>
                  <Button
                    variant='contained'
                    onClick={event => {
                      event.stopPropagation()
                      inputRef.current?.click()
                    }}
                    disabled={isLoading}
                  >
                    Explorar imagen
                  </Button>
                </Box>
              )}
            </Box>

            <input
              ref={inputRef}
              hidden
              type='file'
              accept='image/png,image/jpeg'
              onChange={handleFileChange}
            />
          </Box>

          {fileError && <Alert severity='error'>{fileError}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isLoading} color='secondary'>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading} variant='contained'>
          {isLoading ? <CircularProgress size={20} /> : renglonEditando ? 'Actualizar renglón' : 'Crear renglón'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearRenglon
