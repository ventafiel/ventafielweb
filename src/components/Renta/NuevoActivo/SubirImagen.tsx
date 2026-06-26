import { Box, Button, Card, CardContent, CardHeader, Link, Typography } from '@mui/material'
import { useEffect, useRef, useState } from 'react'

import DialogUrl from './DialogUrl'

interface SubirImagenProps {
    onImageUrl: (url: string | null) => void
    onImageUploaded: (files: File[]) => void
    initialImageUrl?: string
    readOnly?: boolean
}

const getValidImageUrl = (url: string): string => {
    const trimmedUrl = url.trim()
    const normalizedUrl = trimmedUrl.startsWith('www.') ? `https://${trimmedUrl}` : trimmedUrl

    try {
        const parsedUrl = new URL(normalizedUrl)

        return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:' ? parsedUrl.toString() : ''
    } catch {
        return ''
    }
}

const SubirImagen = ({
    onImageUrl,
    onImageUploaded,
    initialImageUrl = '',
    readOnly = false
}: SubirImagenProps) => {
    const [imagePreview, setImagePreview] = useState<string | null>(initialImageUrl || null)
    const [imageError, setImageError] = useState(false)
    const [open, setOpenCreate] = useState(false)
    const syncedImageRef = useRef<string | null>(null)

    // Este componente maneja una sola imagen para guardarla en imagenUrl y evitar relaciones extra con SaveImage.
    useEffect(() => {
        const nextImage = initialImageUrl || null

        if (syncedImageRef.current === nextImage) return

        setImagePreview(nextImage)
        setImageError(false)
        onImageUploaded([])
        syncedImageRef.current = nextImage
    }, [initialImageUrl, onImageUploaded])

    const notifyImage = (url: string | null, files: File[]) => {
        syncedImageRef.current = url
        onImageUrl(url)
        onImageUploaded(files)
    }

    const readFile = (file: File) => {
        const reader = new FileReader()

        reader.onload = () => {
            const preview = reader.result as string

            setImagePreview(preview)
            setImageError(false)
            notifyImage(null, [file])
        }

        reader.readAsDataURL(file)
    }

    const handleBrowseImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (readOnly) return

        const file = event.target.files?.[0]

        if (file) readFile(file)
    }

    const dropImage = (event: React.DragEvent<HTMLDivElement>) => {
        if (readOnly) return
        event.preventDefault()

        const file = event.dataTransfer.files?.[0]

        if (file) readFile(file)
    }

    const handleOpen = () => {
        if (readOnly) return
        setOpenCreate(true)
    }

    const handleClose = (url: string) => {
        const validUrl = getValidImageUrl(url)

        // Evita guardar rutas sin host, que rompen la app al renderizar la imagen.
        if (!validUrl) return

        setImagePreview(validUrl)
        setImageError(false)
        notifyImage(validUrl, [])
        setOpenCreate(false)
    }

    const handleRemoveImage = () => {
        if (readOnly) return

        setImagePreview(null)
        setImageError(false)
        notifyImage(null, [])
    }

    return (
        <>
            <DialogUrl
                open={open}
                onClose={() => setOpenCreate(false)}
                onImageSubmit={handleClose}
            />
            <Card>
                <CardHeader
                    title='Imagen de Producto'
                    titleTypographyProps={{ fontSize: 16 }}
                    action={
                        !readOnly && (
                            <Link href='#' underline='hover' fontSize={14} onClick={handleOpen}>
                                Add media from URL
                            </Link>
                        )
                    }
                />
                <CardContent
                    className='mx-6 mb-6 py-6'
                    sx={{
                        border: '2px dashed #ccc',
                        borderRadius: '8px',
                        textAlign: 'center',
                        cursor: readOnly ? 'not-allowed' : 'pointer'
                    }}
                    onDragOver={readOnly ? undefined : e => e.preventDefault()}
                    onDrop={readOnly ? undefined : dropImage}
                >
                    {imagePreview ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, m: 2 }}>
                            {imageError ? (
                                <>
                                    <Typography variant='body2' color='text.secondary'>
                                        No se pudo previsualizar la imagen.
                                    </Typography>
                                    <Link href={imagePreview} target='_blank' rel='noopener noreferrer'>
                                        Ver imagen
                                    </Link>
                                </>
                            ) : (
                                <img
                                    src={imagePreview}
                                    alt='Preview'
                                    style={{ width: '100%', maxWidth: 260, height: 160, objectFit: 'cover', borderRadius: 8 }}
                                    onError={() => setImageError(true)}
                                />
                            )}
                            {!readOnly && (
                                <Button variant='outlined' color='secondary' onClick={handleRemoveImage}>
                                    Quitar imagen
                                </Button>
                            )}
                        </Box>
                    ) : readOnly ? (
                        <Typography variant='body2' color='text.secondary'>
                            Sin imagen
                        </Typography>
                    ) : (
                        <>
                            <Box sx={{ margin: '1rem', width: 40, height: 40, backgroundColor: '#f5f5f5', display: 'inline-flex', justifyContent: 'center', alignItems: 'center', borderRadius: '0.5rem' }}>
                                <i className='tabler-upload' style={{ fontSize: 22, color: 'secondary' }} />
                            </Box>
                            <Typography variant='body1'>
                                Drag and drop your image here
                            </Typography>
                            <Typography variant='body2' color='secondary' sx={{ margin: '0.5rem 0' }}>
                                or
                            </Typography>
                            <Button variant='tonal' component='label' color='primary'>
                                Browse Image
                                <input type='file' accept='image/*' hidden onChange={handleBrowseImage} />
                            </Button>
                        </>
                    )}
                </CardContent>
            </Card>
        </>
    )
}

export default SubirImagen
