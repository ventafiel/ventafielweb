import { Box, Button, Card, CardContent, CardHeader, Link, Typography } from '@mui/material'
import { useEffect, useRef, useState } from 'react'

import DialogUrl from './DialogUrl'

interface SubirImagenProps {
    onImageUrl: (url: string | null) => void
    onImageUploaded: (files: File[]) => void
    initialImageUrl?: string
    initialImageUrls?: string[]
    onImageUrlsChange?: (urls: string[]) => void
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

const getFileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}:${file.type}`

const SubirImagen = ({
    onImageUrl,
    onImageUploaded,
    initialImageUrl = '',
    initialImageUrls = [],
    onImageUrlsChange,
    readOnly = false
}: SubirImagenProps) => {
    const initialUrls = Array.from(new Set([initialImageUrl, ...initialImageUrls].filter(Boolean)))
    const initialImagesKey = JSON.stringify(initialUrls)
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])
    const [imagePreviews, setImagePreviews] = useState<string[]>(initialUrls)
    const [imageErrors, setImageErrors] = useState<Set<number>>(new Set())
    const [open, setOpenCreate] = useState(false)
    const syncedImageRef = useRef<string | null>(null)
    const onImageUploadedRef = useRef(onImageUploaded)

    useEffect(() => {
        onImageUploadedRef.current = onImageUploaded
    }, [onImageUploaded])

    useEffect(() => {
        if (syncedImageRef.current === initialImagesKey) return

        setSelectedFiles([])
        setImagePreviews(JSON.parse(initialImagesKey))
        setImageErrors(new Set())
        onImageUploadedRef.current([])
        syncedImageRef.current = initialImagesKey
    }, [initialImagesKey])

    const notifyImage = (url: string | null, files: File[], urls: string[]) => {
        syncedImageRef.current = url
        onImageUrl(url)
        onImageUploaded(files)
        onImageUrlsChange?.(urls)
    }

    const addFiles = (incomingFiles: File[]) => {
        const imageFiles = incomingFiles.filter(file => file.type.startsWith('image/'))
        const existingKeys = new Set(selectedFiles.map(getFileKey))

        const uniqueFiles = imageFiles.filter(file => {
            const key = getFileKey(file)

            if (existingKeys.has(key)) return false

            existingKeys.add(key)

            return true
        })

        if (uniqueFiles.length === 0) return

        const nextFiles = [...selectedFiles, ...uniqueFiles]
        const remoteImageCount = imagePreviews.length - selectedFiles.length
        const remoteUrls = imagePreviews.slice(0, remoteImageCount)
        const nextPreviews = [...imagePreviews, ...uniqueFiles.map(file => URL.createObjectURL(file))]

        setSelectedFiles(nextFiles)
        setImagePreviews(nextPreviews)
        setImageErrors(new Set())
        notifyImage(remoteUrls[0] ?? null, nextFiles, remoteUrls)
    }

    const handleBrowseImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (readOnly) return

        addFiles(Array.from(event.target.files ?? []))

        event.target.value = ''
    }

    const dropImage = (event: React.DragEvent<HTMLDivElement>) => {
        if (readOnly) return
        event.preventDefault()

        addFiles(Array.from(event.dataTransfer.files ?? []))
    }

    const handleOpen = () => {
        if (readOnly) return
        setOpenCreate(true)
    }

    const handleClose = (url: string) => {
        const validUrl = getValidImageUrl(url)

        // Evita guardar rutas sin host, que rompen la app al renderizar la imagen.
        if (!validUrl) return

        setSelectedFiles([])
        setImagePreviews([validUrl])
        setImageErrors(new Set())
        notifyImage(validUrl, [], [validUrl])
        setOpenCreate(false)
    }

    const handleRemoveImage = (index: number) => {
        if (readOnly) return

        const remoteImageCount = imagePreviews.length - selectedFiles.length
        const nextPreviews = imagePreviews.filter((_, previewIndex) => previewIndex !== index)

        const nextFiles = index < remoteImageCount
            ? selectedFiles
            : selectedFiles.filter((_, fileIndex) => fileIndex !== index - remoteImageCount)

        const nextRemoteUrls = nextPreviews.slice(0, nextPreviews.length - nextFiles.length)

        setImagePreviews(nextPreviews)
        setSelectedFiles(nextFiles)
        setImageErrors(new Set())
        notifyImage(nextRemoteUrls[0] ?? null, nextFiles, nextRemoteUrls)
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
                    {imagePreviews.length > 0 ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, m: 2 }}>
                            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 2 }}>
                                {imagePreviews.map((preview, index) => (
                                    <Box key={`${preview}-${index}`} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                        {imageErrors.has(index) ? (
                                            <Link href={preview} target='_blank' rel='noopener noreferrer'>
                                                Ver imagen
                                            </Link>
                                        ) : (
                                            <img
                                                src={preview}
                                                alt={`Vista previa ${index + 1}`}
                                                style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8 }}
                                                onError={() => setImageErrors(previous => new Set(previous).add(index))}
                                            />
                                        )}
                                        {!readOnly && (
                                            <Button variant='outlined' color='secondary' onClick={() => handleRemoveImage(index)}>
                                                Quitar
                                            </Button>
                                        )}
                                    </Box>
                                ))}
                            </Box>
                            {!readOnly && (
                                <Button variant='tonal' component='label' color='primary' sx={{ alignSelf: 'center' }}>
                                    Agregar más imágenes
                                    <input type='file' accept='image/*' multiple hidden onChange={handleBrowseImage} />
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
                                <input type='file' accept='image/*' multiple hidden onChange={handleBrowseImage} />
                            </Button>
                        </>
                    )}
                </CardContent>
            </Card>
        </>
    )
}

export default SubirImagen
