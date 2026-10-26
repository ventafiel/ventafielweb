import Typography from '@mui/material/Typography'
import { Grid, MenuItem } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useEffect, useState } from 'react'
import { useAtom } from 'jotai'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import { useParams } from 'next/navigation'
import Alert from '@mui/material/Alert'
import type { RecargaTarjeta } from '@/types/apps/LineaDeCredito/Cliente/Tarjeta'
import { DisminuirBalance, recargarTarjeta } from '@/libs/CreditcLine/Cliente/Tarjeta'
import { misTarjetasNavigation } from './atom'


type Prop = {
    open: boolean
    onClose: () => void
    isDisminuir: boolean
    tarjetaIds: string[]
    empresaid: number
}

const DialogTarjeta = ({ open, onClose, isDisminuir, tarjetaIds, empresaid }: Prop) => {
    const Values = JSON.parse(localStorage.getItem('Values')!)

    const params = useParams()

    const handleClose = () => {
        onClose()
    }

    const [misTarjetas] = useAtom(misTarjetasNavigation)

    const [selectedEmpresa, setSelectedEmpresa] = useState<number>(empresaid || Number(misTarjetas?.empresaid) || Values.empresaId || 0)

    useEffect(() => {
        const newEmpresaId = empresaid || Number(misTarjetas?.empresaid) || Values.empresaId || 0

        setSelectedEmpresa(newEmpresaId)
    }, [empresaid, misTarjetas?.empresaid, Values.empresaId])

    const [data, setData] = useState<RecargaTarjeta>({
        tarjetaid: tarjetaIds[0] || '',
        clienteid: Values.clienteId,
        empresaid: selectedEmpresa,
        monto: 1,
        concepto: '',
        accion: 'A',
        usuarioid: Values.usuarioid
    })

    // Update data when selectedEmpresa changes
    useEffect(() => {
        setData(prevData => ({
            ...prevData,
            empresaid: selectedEmpresa
        }))
    }, [selectedEmpresa])

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)

    const InsertarData = async () => {
        let successCount = 0
        let errorCount = 0

        for (const tarjetaId of tarjetaIds) {
            try {
                await (isDisminuir ? DisminuirBalance : recargarTarjeta)({
                    ...data,
                    tarjetaid: String(tarjetaId)
                })
                successCount++
            } catch (error) {
                errorCount++
            }
        }

        if (errorCount === 0) {
            setAlert({
                message: `${successCount} tarjeta(s) ${isDisminuir ? 'disminuidas' : 'recargadas'} correctamente`,
                severity: 'success'
            })
        } else {
            setAlert({
                message: `${successCount} exitosas, ${errorCount} fallidas`,
                severity: 'warning'
            })
        }

        setTimeout(() => {
            handleClose()
        }, 2000)
    }

    useEffect(() => {
        handleInputChange('concepto', (isDisminuir ? 'Disminución' : 'Recarga'))
    }, [isDisminuir])

    const handleInputChange = (field: keyof RecargaTarjeta, value: string | number) => {
        setData(prevData => ({
            ...prevData,
            [field]: value
        }))
    }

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
                        {isDisminuir ? TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.disminuirBalance
                            : TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.recargar}
                        {tarjetaIds.length > 1 && ` (${tarjetaIds.length} tarjetas)`}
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
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
                        <Grid container spacing={6} >
                            <Grid item xs={4} sm={4} md={4} lg={4}>
                                <CustomTextField
                                    label={(isDisminuir ? TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.montoADisminuir
                                        :
                                        TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.montoArecargar)}
                                    fullWidth
                                    required
                                    type='text'
                                    value={data.monto === 0 || data.monto === null || data.monto === undefined ? '' : formatNumberInput(data.monto)}
                                    onChange={(e) => {
                                        const raw = e.target.value.trim()

                                        if (raw === '') {
                                            handleInputChange('monto', 0)

                                            return
                                        }

                                        handleInputChange('monto', parseNumberInput(e.target.value))
                                    }}
                                />
                            </Grid>

                            {!isDisminuir && (
                                <>
                                    <Grid item xs={4} sm={4} md={4} lg={4}>
                                        <CustomTextField
                                            select
                                            label={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Accion}
                                            fullWidth
                                            value={data.accion}
                                            onChange={e => handleInputChange('accion', e.target.value)}
                                        >
                                            <MenuItem value="A">{TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.A}</MenuItem>
                                            <MenuItem value="C">{TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.C}</MenuItem>
                                            <MenuItem value="R">{TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.R}</MenuItem>
                                        </CustomTextField>
                                    </Grid>
                                    <Grid item xs={4} sm={4} md={4} lg={4}>
                                        <CustomTextField
                                            select
                                            label={'Tipo de recarga'}
                                            fullWidth
                                            value={data.accion}
                                            onChange={e => handleInputChange('accion', e.target.value)}
                                        >
                                            <MenuItem value={1}>Cantidad manual</MenuItem>
                                            <MenuItem value={2}>Asignación fija</MenuItem>
                                        </CustomTextField>
                                    </Grid>
                                </>

                            )}

                            <Grid item xs={12} sm={12} md={12} lg={12}>
                                <CustomTextField
                                    label={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Concepto}
                                    fullWidth
                                    className='h-56'
                                    multiline
                                    rows={4}
                                    required
                                    value={data.concepto}
                                    placeholder={TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Concepto}
                                    onChange={e => handleInputChange('concepto', String(e.target.value))}
                                />
                            </Grid>
                        </Grid>

                    </CardContent>
                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                        <Button onClick={handleClose} variant='tonal' color='secondary'>
                            {TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Salir}
                        </Button>
                        <Button onClick={InsertarData} variant='tonal'>
                            {TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Guardar}
                        </Button>
                    </Grid>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default DialogTarjeta;
