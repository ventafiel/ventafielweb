import { Box, Button, Card, CardContent, CardHeader, Link, Typography } from '@mui/material';
import { useState } from 'react';
import DialogUrl from './DialogUrl';

interface SubirImagenProps {
    onImageUrl: (url: string | null) => void;
    onImageUploaded: (files: File[]) => void;
    readOnly?: boolean;
}

const SubirImagen = ({ onImageUrl, onImageUploaded, readOnly = false }: SubirImagenProps) => {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [open, setOpenCreate] = useState(false);

    const handleBrowseImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (readOnly) return;
        const file = event.target.files?.[0];

        if (file) {
            const reader = new FileReader();

            reader.onload = () => {
                const result = reader.result as string;

                setImagePreview(result);
            };

            reader.readAsDataURL(file);
            onImageUploaded([file]);
        }
    };

    const dropImage = (event: React.DragEvent<HTMLDivElement>) => {
        if (readOnly) return;
        event.preventDefault();
        const file = event.dataTransfer.files?.[0];

        if (file) {
            const reader = new FileReader();

            reader.onload = () => {
                const result = reader.result as string;
                
                setImagePreview(result);
            };

            reader.readAsDataURL(file);
            onImageUploaded([file]);
        }
    };

    const handleOpen = () => {
        if (readOnly) return;
        setOpenCreate(true);
    };

    const handleClose = (url: string) => {
        setImagePreview(url);
        onImageUrl(url);
        onImageUploaded([]);
        setOpenCreate(false);
    };

    // Nueva función para quitar la imagen
    const handleRemoveImage = () => {
        if (readOnly) return;
        setImagePreview(null);
        onImageUploaded([]); // Limpiar imageFiles
        onImageUrl(null); // Limpiar imageUrl
    };

    return (
        <>
            <DialogUrl
                open={open}
                onClose={() => setOpenCreate(false)}
                onImageSubmit={(url) => {
                    setImagePreview(url);
                    handleClose(url);
                }}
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
                        cursor: readOnly ? 'not-allowed' : 'pointer',
                    }}
                    onDragOver={readOnly ? undefined : (e) => e.preventDefault()}
                    onDrop={readOnly ? undefined : dropImage}
                >
                    {imagePreview ? (
                        <Box sx={{ margin: '1rem', textAlign: 'center' }}>
                            <img src={imagePreview} alt='Preview' style={{ maxWidth: '100%', maxHeight: '200px' }} />
                            {!readOnly && (
                                <Button
                                    variant='outlined'
                                    color='secondary'
                                    onClick={handleRemoveImage}
                                    sx={{ marginTop: '1rem' }}
                                >
                                    Quitar imagen
                                </Button>
                            )}
                        </Box>
                    ) : (
                        !readOnly && <>
                            <Box sx={{ margin: '1rem', width: '40px', height: '40px', backgroundColor: '#f5f5f5', display: 'inline-flex', justifyContent: 'center', alignItems: 'center', borderRadius: '0.5rem' }}>
                                <i className='tabler-upload' style={{ fontSize: '22px', color: 'secondary' }} />
                            </Box>
                            <Typography variant='body1'>
                                Drag and drop your image here
                            </Typography>
                            <Typography variant='body2' color='secondary' sx={{ margin: '0.5rem 0' }}>
                                or
                            </Typography>
                            <Button variant='tonal' component='label' color='primary'>
                                Browse Image
                                <input
                                    type='file'
                                    accept='image/*'
                                    hidden
                                    onChange={handleBrowseImage}
                                />
                            </Button>
                        </>
                    )}
                </CardContent>
            </Card>
        </>
    );
};

export default SubirImagen;