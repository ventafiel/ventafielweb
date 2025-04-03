import { Box, Button, Card, CardContent, CardHeader, Link, Typography } from '@mui/material';

const SubirImagen = () => {
    return (
        <Card>
            <CardHeader
                title='Imagen de Producto'
                titleTypographyProps={{ fontSize: 16 }}
                action={
                    <Link href='#' underline='hover' fontSize={14}>
                        Add media from URL
                    </Link>
                }
            />
            <CardContent
                className='mx-6 mb-6 py-6'
                sx={{
                    border: '2px dashed #ccc',
                    borderRadius: '8px',
                    textAlign: 'center',
                    cursor: 'pointer',
                }}
            >
                <Box sx={{ margin: '1rem', width: '40px', height: '40px', backgroundColor: '#f5f5f5', display: 'inline-flex', justifyContent: 'center', alignItems: 'center', borderRadius: '0.5rem' }}>
                    <i className='tabler-upload' style={{ fontSize: '22px', color: 'secondary' }} />
                </Box>
                <Typography variant='body1'>
                    Drag and drop your image here
                </Typography>
                <Typography variant='body2' color='secondary' sx={{ margin: '0.5rem 0' }}>
                    or
                </Typography>
                <Button variant='tonal' component='label' color='primary' onClick={() => { }}>
                    Browse Image
                </Button>
            </CardContent>
        </Card>
    );
};

export default SubirImagen;
