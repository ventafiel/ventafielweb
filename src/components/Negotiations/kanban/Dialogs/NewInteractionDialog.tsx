import Typography from '@mui/material/Typography'
import { Grid } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import Alert from '@mui/material/Alert'


type Prop = {
    open: boolean
    onClose: () => void
}

const NewInteractionDialog = ({ open, onClose }: Prop) => {
    // const Values = JSON.parse(localStorage.getItem('Values')!)

    const [data,] = useState<any>({})


    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)

    return (
        <>
            {alert && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 9999,
                        padding: '10px',
                        display: 'flex',
                        justifyContent: 'center',
                        pointerEvents: 'none'
                    }}
                >
                    <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
                        {alert.message}
                    </Alert>
                </div>
            )}

            <Dialog
                onClose={onClose}
                aria-labelledby='customized-dialog-title'
                open={open}
                maxWidth='md'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        maxHeight: 'calc(100% - 64px)'
                    }
                }}
            >
                <DialogTitle
                    id='customized-dialog-title'
                    sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
                >
                    <Typography variant='h3' component='span'>
                        New Interaction
                    </Typography>

                    <DialogCloseButton
                        onClick={onClose}
                        disableRipple
                        sx={{ position: 'absolute', top: '8px', right: '8px' }}
                    >
                        <i className='tabler-x' />
                    </DialogCloseButton>
                </DialogTitle>

                <DialogContent >
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
                        <Grid container spacing={6} >
                            <Grid item xs={4} sm={4} md={4} lg={4}>
                                <CustomTextField
                                    label={''}
                                    fullWidth
                                    required
                                    type='number'
                                    inputProps={{ min: 1 }}
                                    value={data.monto}
                                    onChange={() => { }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={12} md={12} lg={12}>
                                <CustomTextField
                                    label={'Concept'}
                                    fullWidth
                                    className='h-56'
                                    multiline
                                    rows={4}
                                    onChange={() => { }}
                                />
                            </Grid>
                        </Grid>

                    </CardContent>
                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                        <Button onClick={onClose} variant='tonal' color='secondary'>
                            Close
                        </Button>
                        <Button onClick={() => { }} variant='tonal'>
                            Save
                        </Button>
                    </Grid>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default NewInteractionDialog;
