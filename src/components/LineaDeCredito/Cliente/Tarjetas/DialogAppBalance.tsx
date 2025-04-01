import Typography from '@mui/material/Typography'
import { Grid } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'

import { TraduccionPages } from '@/utils/TraduccionPages'

import { useParams } from 'next/navigation'
import { ActivarAppBalance } from '@/libs/CreditcLine/Cliente/Tarjeta'

type Prop = {
    open: boolean
    onClose: () => void
    tarjetaId: string
}

const DialogAppBalance = ({ open, onClose, tarjetaId }: Prop) => {
    const Values = JSON.parse(localStorage.getItem('Values')!)
    const [codigo, setCodigo] = useState('')

    const params = useParams()

    const handleClose = () => {
        onClose()
    }

    const getCodigo = async () => {
        await ActivarAppBalance({
            tarjetaid: String(tarjetaId),
            usuarioid: Values.usuarioid
        }).then((resp) => {
            setCodigo(resp)
        })
    }

    useEffect(() => {
        getCodigo()
    }, [])

    return (
        <>
            <Dialog
                onClose={handleClose}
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
                        {TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.codigoActivacion}
                    </Typography>

                    <DialogCloseButton
                        onClick={handleClose}
                        disableRipple
                        sx={{ position: 'absolute', top: '8px', right: '8px' }}
                    >
                        <i className='tabler-x' />
                    </DialogCloseButton>
                </DialogTitle>

                <DialogContent >
                    <CardContent className='flex justify-center flex-col '>
                        <Typography variant='h5' component='span'>
                            {TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.codigoActivacion}
                        </Typography>
                        <Typography variant='h5' component='span' className='mt-4'>
                            {codigo}
                        </Typography>
                    </CardContent>
                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                        <Button onClick={handleClose} variant='tonal' color='primary'>
                            {TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.cerrar}
                        </Button>
                    </Grid>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default DialogAppBalance;
