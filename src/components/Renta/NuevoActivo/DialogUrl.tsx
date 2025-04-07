import { Grid } from '@mui/material'
import { useState } from 'react'

import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'

import CustomTextField from '@/@core/components/mui/TextField'

type Prop = {
    open: boolean
    onClose: () => void
    onImageSubmit: (url: string) => void;
}

const DialogUrl = ({ open, onClose, onImageSubmit }: Prop) => {
    const [imageUrl, setImageUrl] = useState('')

    const handleClose = () => {
        onClose()
    }

    const handleSubmit = () => {
        onImageSubmit(imageUrl);
        setImageUrl('');
        handleClose();
    }

    return (
        <Dialog
            onClose={handleClose}
            open={open}
            maxWidth='xs'
            fullWidth
            sx={{
                '& .MuiDialog-paper': {
                    padding: '16px',
                    textAlign: 'center',
                },
            }}
        >
            <CustomTextField
                fullWidth
                placeholder='Add Image From Url'
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                sx={{ marginBottom: '16px', marginTop: '16px' }}
            />
            <Grid container spacing={2} justifyContent='center'>
                <Grid item>
                    <Button onClick={handleClose} variant='tonal' color='secondary'>
                        Cancel
                    </Button>
                </Grid>
                <Grid item>
                    <Button onClick={handleSubmit} variant='tonal' color='primary'>
                        Submit
                    </Button>
                </Grid>
            </Grid>
        </Dialog>
    )
}

export default DialogUrl;
