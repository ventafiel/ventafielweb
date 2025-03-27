import Typography from '@mui/material/Typography'
import { Grid, MenuItem } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState, useEffect } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { UltimaSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import Alert from '@mui/material/Alert'
import type { NewRecargaAutomatica } from '@/types/apps/LineaDeCredito/Cliente/Recargas'
import { CrearRecargaAutomatica, EditarRecargaAutomatica, GetRecargaAutomaticaSingle, ReporteGrupo, ReporteSubGrupo } from '@/libs/CreditcLine/Cliente/Recarga'

type Prop = {
    open: boolean
    onClose: () => void
    isEdit: boolean
    recargaId: number
}

type DatosPais = {
    pais: string
    estado: string
    ciudad: string
}

type MiObjeto = {
    id: number[]
    datospais: DatosPais[]
}

type Grupo = {
    clienteid: number
    grupoid: number
    nombre: string
}
type SubGrupo = {
    subareaid: number
    nombre: string
}

const DialogNewRecargaAutomatica = ({ open, onClose, isEdit, recargaId }: Prop) => {
    const Values = JSON.parse(localStorage.getItem('Values')!)
    const [grupos, setGrupos] = useState<Grupo[]>([])
    const [subGrupos, setSubGrupos] = useState<SubGrupo[]>([])

    let ultimoId: MiObjeto | undefined

    const response = UseFidelizacionRequestApi(UltimaSucursal, Values.rnc)
    const data2 = response.data

    if (data2) {
        ultimoId = data2 as unknown as MiObjeto
        console.log(ultimoId)
    } else {
        console.error('Data is undefined or null')
    }

    const id = Number(ultimoId?.id) + 1
    const idsucursal = id + Values.rnc
    const params = useParams()

    const handleClose = () => {
        onClose()
    }

    useEffect(() => {
        setData(prevData => ({
            ...prevData,
            nombreEmpresa: String(idsucursal),
            pais: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].pais : '',
            estado: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].estado : '',
            ciudad: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].ciudad : ''
        }))
    }, [idsucursal, Values.rnc])

    const [data, setData] = useState<NewRecargaAutomatica>({
        recargaid: recargaId,
        clienteid: Values.clienteId,
        empresaid: Values.empresaId,
        dia: 1,
        accion: 'A',
        tipo: 'A',
        monto: 0,
        status: 1,
        grupoid: 1,
        subgrupoid: 1
    })

    const handleInputChange = (field: keyof NewRecargaAutomatica, value: string | number) => {
        setData(prevData => ({
            ...prevData,
            [field]: value
        }))
    }

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)

    const getGrupos = async () => {
        const response = await ReporteGrupo({ clienteid: Values.clienteId })

        setGrupos(response)
    }

    const getSubGrupos = async () => {
        const response = await ReporteSubGrupo({ clienteid: Values.clienteId, areaid: (data.grupoid) ? data.grupoid : 1 })

        setSubGrupos(response.subgrupo)
    }

    const InsertarData = () => {
        (isEdit) ?
            EditarRecargaAutomatica({ ...data, usuarioid: Values.usuarioid })
                .then(resp => {
                    (resp == "Recarga automatica editada correctamente") ?
                        setAlert({ message: resp, severity: 'success' })
                        :
                        setAlert({ message: resp, severity: 'warning' })

                })
                .catch(error => {
                    setAlert({ message: error, severity: 'error' })
                })
                .finally(() => {
                    handleClose()
                })
            :
            CrearRecargaAutomatica(data)
                .then(resp => {
                    setAlert({ message: resp, severity: 'success' })
                })
                .catch(error => {
                    setAlert({ message: error, severity: 'error' })
                })
                .finally(() => {
                    handleClose()
                })
    }

    const getRecargaSingle = async () => {
        try {
            const res = await GetRecargaAutomaticaSingle({
                clienteid: Values.clienteId,
                empresaid: Values.empresaId,
                recargaid: recargaId
            })

            setData({
                ...(res.recargaAutomatica as NewRecargaAutomatica),
                tipo: (res.recargaAutomatica.tipo == 'Asignacion') ? 'A' : 'M'
            })

        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        if (open) {
            getGrupos()
            getSubGrupos()

            if (isEdit) {
                getRecargaSingle()
            }
        }
    }, [open, isEdit, recargaId])

    useEffect(() => {
        if (open) {
            getSubGrupos()
        }
    }, [data.grupoid])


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
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle
                    id='customized-dialog-title'
                    sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
                >
                    <Typography variant='h3' component='span'>
                        {isEdit ? TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.editarRecargaAutomatica : TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.crearRecargaAutomatica}
                    </Typography>

                    <DialogCloseButton
                        onClick={handleClose}
                        disableRipple
                        sx={{ position: 'absolute', top: '8px', right: '8px' }}
                    >
                        <i className='tabler-x' />
                    </DialogCloseButton>
                </DialogTitle>

                <DialogContent>
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
                        <Grid container spacing={{ xs: 2, md: 5 }}>
                            {isEdit && (
                                <Grid item xs={12} sm={2} md={6} lg={15}>
                                    <CustomTextField
                                        disabled
                                        label={"ID"}
                                        fullWidth
                                        value={recargaId}
                                    />
                                </Grid>
                            )}

                            <Grid item xs={12} sm={2} md={6} lg={6}>
                                <CustomTextField
                                    select
                                    label={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.dia}
                                    fullWidth
                                    value={data.dia}
                                    onChange={e => handleInputChange('dia', Number(e.target.value))}
                                >
                                    {Array.from({ length: 31 }, (_, i) => (
                                        <MenuItem key={i} value={i + 1}>{i + 1}</MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>

                            <Grid item xs={12} sm={2} md={6} lg={6}>
                                <CustomTextField
                                    select
                                    label={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.accion.accion}
                                    fullWidth
                                    value={data.accion}
                                    onChange={e => handleInputChange('accion', e.target.value)}
                                >
                                    <MenuItem value="A">{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.accion.Aumentar}</MenuItem>
                                    <MenuItem value="C">{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.accion.Completar}</MenuItem>
                                    <MenuItem value="R">{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.accion.Reemplazar}</MenuItem>
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} sm={2} md={6} lg={6}>
                                <CustomTextField
                                    select
                                    label={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.grupo}
                                    fullWidth
                                    value={data.grupoid}
                                    onChange={e => handleInputChange('grupoid', Number(e.target.value))}
                                >
                                    {grupos?.map(grupo => (
                                        <MenuItem key={grupo.grupoid} value={grupo.grupoid}>
                                            {grupo.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} sm={2} md={6} lg={6}>
                                <CustomTextField
                                    select
                                    label={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.subgrupo}
                                    fullWidth
                                    value={data.subgrupoid}
                                    onChange={e => handleInputChange('subgrupoid', Number(e.target.value))}
                                >
                                    {subGrupos?.map(subGrupo => (
                                        <MenuItem key={subGrupo.subareaid} value={subGrupo.subareaid}>
                                            {subGrupo.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} sm={2} md={6} lg={6}>
                                <CustomTextField
                                    select
                                    label={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.tipo.tipo}
                                    fullWidth
                                    value={data.tipo}
                                    onChange={e => handleInputChange('tipo', e.target.value)}
                                >
                                    <MenuItem value="M">{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.tipo.monto}</MenuItem>
                                    <MenuItem value="A">{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.tipo.asignacionFija}</MenuItem>
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} sm={2} md={6} lg={6}>
                                <CustomTextField
                                    label={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.monto}
                                    fullWidth
                                    value={data.monto}
                                    onChange={e => handleInputChange('monto', e.target.value)}
                                    inputProps={{ min: 1, minLength: 1 }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={2} md={6} lg={6}>
                                <CustomTextField
                                    select
                                    label={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.status.status}
                                    fullWidth
                                    value={data.status}
                                    onChange={e => handleInputChange('status', e.target.value)}
                                >
                                    <MenuItem value="1">{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.status.activo}</MenuItem>
                                    <MenuItem value="2">{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.status.inactivo}</MenuItem>
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                                <Button onClick={handleClose} variant='tonal' color='secondary'>
                                    {TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Salir}
                                </Button>
                                <Button onClick={InsertarData} variant='tonal'>
                                    {isEdit ? TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Editar : TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Guardar}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default DialogNewRecargaAutomatica
