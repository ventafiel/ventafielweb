'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Checkbox from '@mui/material/Checkbox'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'

import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'

import {
    GetAccesosTarjeta,
    GetAccesosActivosTarjeta,
    InsertarAccesoTarjetas,
    EliminarAccesoTarjetas,
    GetGrupos,
    GetSubgrupos
} from '@/libs/CreditcLine/Cliente/Tarjeta'
import type { TarjetaInfo } from '@/types/apps/LineaDeCredito/Cliente/Tarjeta'
import type { Usuario } from '@/types/apps/MiEmpresa/UsuariosTypes'

type Props = {
    open: boolean
    onClose: () => void
    usuario?: Partial<Usuario> | null
}

type TarjetaAcceso = TarjetaInfo & {
    acceso?: boolean
    tieneAcceso?: boolean
    asignado?: boolean
}

const formatDate = (value?: string | null) => {
    if (!value) {
        return '-'
    }

    const parsed = new Date(value)

    if (Number.isNaN(parsed.getTime())) {
        return value
    }

    return parsed.toLocaleDateString('es-DO')
}

const AccesoTarjetasDialog = ({ open, onClose, usuario }: Props) => {
    const values = useMemo(() => {
        if (typeof window === 'undefined') {
            return {}
        }

        try {
            return JSON.parse(localStorage.getItem('Values') || '{}')
        } catch (error) {
            console.error('AccesoTarjetasDialog: error al leer Values', error)

            return {}
        }
    }, [])

    const clienteId = values?.clienteId || 0

    const clienteNombre =
        (usuario && 'cliente' in usuario ? (usuario as Record<string, any>).cliente : undefined) ??
        values?.cliente ??
        values?.clienteNombre ??
        ''

    const [tarjetas, setTarjetas] = useState<TarjetaAcceso[]>([])
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [selected, setSelected] = useState<Record<string, boolean>>({})
    const [initialSelected, setInitialSelected] = useState<Record<string, boolean>>({})
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

    const [grupo, setGrupo] = useState('')
    const [subgrupo, setSubgrupo] = useState('')

    const [grupos, setGrupos] = useState<{ areaid: number; nombre: string }[]>([])
    const [subgrupos, setSubgrupos] = useState<{ subareaid: number; nombre: string }[]>([])

    useEffect(() => {
        if (!open || !clienteId) {
            return
        }

        const loadGrupos = async () => {
            try {
                const response = await GetGrupos(clienteId)

                setGrupos(response || [])
            } catch (error) {
                console.error('AccesoTarjetasDialog: error al cargar grupos', error)
                setGrupos([])
            }
        }

        loadGrupos()
    }, [open, clienteId])

    useEffect(() => {
        if (!open || !grupo) {
            setSubgrupos([])
            setSubgrupo('')

            return
        }

        const loadSubgrupos = async () => {
            try {
                const response = await GetSubgrupos({
                    clienteid: clienteId,
                    areaid: grupo
                })

                setSubgrupos(response || [])
            } catch (error) {
                console.error('AccesoTarjetasDialog: error al cargar subgrupos', error)
                setSubgrupos([])
            }
        }

        loadSubgrupos()
    }, [open, grupo, clienteId])

    const fetchTarjetas = useCallback(async () => {
        if (!open || !usuario?.usuarioid || !clienteId) {
            return
        }

        setLoading(true)
        setFeedback(null)

        try {
            const [listaResponse, activosResponse] = await Promise.all([
                GetAccesosTarjeta({ clienteid: clienteId }),
                GetAccesosActivosTarjeta({ clienteid: clienteId, usuarioid: usuario.usuarioid })
            ])

            const lista: TarjetaAcceso[] = Array.isArray(listaResponse)
                ? listaResponse
                : listaResponse?.tarjetas || []

            const activos: TarjetaAcceso[] = Array.isArray(activosResponse)
                ? activosResponse
                : activosResponse?.tarjetas || []

            const initialSelection: Record<string, boolean> = {}

            activos.forEach(card => {
                if (card?.tarjetaid) {
                    initialSelection[card.tarjetaid] = true
                }
            })

            setTarjetas(lista)
            setInitialSelected(initialSelection)
            setSelected(initialSelection)
            setPage(0)
        } catch (error) {
            console.error('AccesoTarjetasDialog: error al obtener tarjetas', error)
            setTarjetas([])
            setInitialSelected({})
            setSelected({})
            setFeedback({ type: 'error', message: 'No se pudo obtener el listado de tarjetas.' })
        } finally {
            setLoading(false)
        }
    }, [open, usuario?.usuarioid, clienteId])

    useEffect(() => {
        fetchTarjetas()
    }, [fetchTarjetas])

    useEffect(() => {
        if (!open) {
            setTarjetas([])
            setSelected({})
            setInitialSelected({})
            setPage(0)
            setGrupo('')
            setSubgrupo('')
            setFeedback(null)
        }
    }, [open])

    useEffect(() => {
        setPage(0)
    }, [grupo, subgrupo])

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setRowsPerPage(Number(event.target.value))
        setPage(0)
    }

    const selectedGrupoNombre = useMemo(
        () => grupos.find(item => String(item.areaid) === grupo)?.nombre || '',
        [grupos, grupo]
    )

    const selectedSubgrupoNombre = useMemo(
        () => subgrupos.find(item => String(item.subareaid) === subgrupo)?.nombre || '',
        [subgrupos, subgrupo]
    )

    const filteredTarjetas = useMemo(() => {
        return tarjetas.filter(card => {
            const matchGrupo = !selectedGrupoNombre || card.grupo === selectedGrupoNombre
            const matchSubgrupo = !selectedSubgrupoNombre || card.subgrupo === selectedSubgrupoNombre

            return matchGrupo && matchSubgrupo
        })
    }, [tarjetas, selectedGrupoNombre, selectedSubgrupoNombre])

    const visibleTarjetas = useMemo(() => {
        const start = page * rowsPerPage

        return filteredTarjetas.slice(start, start + rowsPerPage)
    }, [filteredTarjetas, page, rowsPerPage])

    const handleSelectAllVisible = (checked: boolean) => {
        setSelected(prev => {
            const next = { ...prev }

            visibleTarjetas.forEach(card => {
                if (!card.tarjetaid) {
                    return
                }

                if (checked) {
                    next[card.tarjetaid] = true
                } else {
                    delete next[card.tarjetaid]
                }
            })

            return next
        })
    }

    const toggleRow = (id?: string) => {
        if (!id) {
            return
        }

        setSelected(prev => {
            const next = { ...prev }

            if (next[id]) {
                delete next[id]
            } else {
                next[id] = true
            }

            return next
        })
    }

    const selectedCount = useMemo(() => Object.keys(selected).length, [selected])

    const visibleSelectionState = useMemo(() => {
        if (visibleTarjetas.length === 0) {
            return { all: false, some: false }
        }

        const selectedVisible = visibleTarjetas.filter(card => card.tarjetaid && selected[card.tarjetaid])

        return {
            all: selectedVisible.length === visibleTarjetas.length,
            some: selectedVisible.length > 0 && selectedVisible.length < visibleTarjetas.length
        }
    }, [visibleTarjetas, selected])

    const handleSave = async () => {
        if (!usuario?.usuarioid || !clienteId) {
            return
        }

        const actuales = Object.keys(selected)
        const originales = Object.keys(initialSelected)

        const nuevas = actuales.filter(id => !initialSelected[id])
        const eliminadas = originales.filter(id => !selected[id])

        if (nuevas.length === 0 && eliminadas.length === 0) {
            onClose()

            return
        }

        setSaving(true)
        setFeedback(null)

        try {
            await Promise.all([
                ...nuevas.map(tarjetaid =>
                    InsertarAccesoTarjetas({
                        clienteid: clienteId,
                        usuarioid: usuario.usuarioid,
                        tarjetaid
                    })
                ),
                ...eliminadas.map(tarjetaid =>
                    EliminarAccesoTarjetas({
                        clienteid: clienteId,
                        usuarioid: usuario.usuarioid,
                        tarjetaid
                    })
                )
            ])

            await fetchTarjetas()

            setInitialSelected(() => {
                const next: Record<string, boolean> = {}

                Object.keys(selected).forEach(id => {
                    next[id] = true
                })

                return next
            })
            setFeedback({ type: 'success', message: 'Accesos actualizados correctamente.' })
        } catch (error) {
            console.error('AccesoTarjetasDialog: error al actualizar accesos', error)
            setFeedback({ type: 'error', message: 'No se pudieron guardar los cambios.' })
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth='lg'>
            <DialogTitle>
                <Typography variant='h5' component='span'>
                    Acceso tarjetas
                </Typography>
            </DialogTitle>
            <DialogContent dividers>
                <Typography variant='body2' color='text.secondary' mb={4}>
                    Selecciona las tarjetas a las que tendrá acceso el usuario.
                </Typography>
                <Card variant='outlined' sx={{ mb: 4 }}>
                    <CardContent>
                        <Grid container spacing={4}>
                            <Grid item xs={12} md={4}>
                                <CustomTextField label='Código' value={usuario?.usuarioid ?? ''} disabled fullWidth />
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <CustomTextField label='Nombre de usuario' value={usuario?.nombre ?? ''} disabled fullWidth />
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <CustomTextField label='Cliente' value={clienteNombre} disabled fullWidth />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <CustomTextField
                                    select
                                    label='Grupo'
                                    value={grupo}
                                    onChange={event => {
                                        setGrupo(event.target.value)
                                        setSubgrupo('')
                                    }}
                                    fullWidth
                                >
                                    <MenuItem value=''>Todos</MenuItem>
                                    {grupos.map(item => (
                                        <MenuItem key={item.areaid} value={String(item.areaid)}>
                                            {item.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <CustomTextField
                                    select
                                    label='Subgrupo'
                                    value={subgrupo}
                                    onChange={event => setSubgrupo(event.target.value)}
                                    disabled={!grupo}
                                    fullWidth
                                >
                                    <MenuItem value=''>Todos</MenuItem>
                                    {subgrupos.map(item => (
                                        <MenuItem key={item.subareaid} value={String(item.subareaid)}>
                                            {item.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
                {feedback && (
                    <Box mb={2}>
                        <Alert severity={feedback.type}>{feedback.message}</Alert>
                    </Box>
                )}
                <div className='overflow-x-auto'>
                    <table className={tableStyles.table}>
                        <thead>
                            <tr>
                                <th>
                                    <Checkbox
                                        indeterminate={visibleSelectionState.some}
                                        checked={visibleSelectionState.all && visibleTarjetas.length > 0}
                                        onChange={event => handleSelectAllVisible(event.target.checked)}
                                    />
                                </th>
                                <th>Tarjeta</th>
                                <th>Nombre</th>
                                <th>Identificación</th>
                                <th>Correo</th>
                                <th>Celular</th>
                                <th>Vehículo</th>
                                <th>Placa</th>
                                <th>Kilometraje</th>
                                <th>Status</th>
                                <th>Emisión</th>
                                <th>Vence</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={11}>
                                        <Box py={6} display='flex' justifyContent='center'>
                                            <CircularProgress size={28} />
                                        </Box>
                                    </td>
                                </tr>
                            ) : filteredTarjetas.length === 0 ? (
                                <tr>
                                    <td colSpan={11}>
                                        <Box py={6} textAlign='center'>
                                            <Typography variant='body2' color='text.secondary'>
                                                No se encontraron tarjetas para este usuario.
                                            </Typography>
                                        </Box>
                                    </td>
                                </tr>
                            ) : (
                                visibleTarjetas.map(card => (
                                    <tr key={card.tarjetaid}>
                                        <td>
                                            <Checkbox checked={!!selected[card.tarjetaid]} onChange={() => toggleRow(card.tarjetaid)} />
                                        </td>
                                        <td>{card.tarjetaid}</td>
                                        <td>{card.nombre ?? '-'}</td>
                                        <td>{card.identificacion ?? '-'}</td>
                                        <td>{card.correo ?? '-'}</td>
                                        <td>{card.celular ?? '-'}</td>
                                        <td>{card.vehiculo ?? '-'}</td>
                                        <td>{card.placa ?? '-'}</td>
                                        <td>{card.kilometraje ?? '-'}</td>
                                        <td>{card.status ?? '-'}</td>
                                        <td>{formatDate(card.fecha_emision)}</td>
                                        <td>{formatDate(card.fecha_vence)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className='flex justify-between items-center flex-wrap pli-6 border-bs bs-auto plb-[12.5px] gap-2'>
                    <Typography color='text.disabled'>
                        {`Showing ${filteredTarjetas.length === 0
                            ? 0
                            : page * rowsPerPage + 1
                            } to ${Math.min(
                                (page + 1) * rowsPerPage,
                                filteredTarjetas.length
                            )} of ${filteredTarjetas.length} entries`}
                    </Typography>
                    <Pagination
                        shape='rounded'
                        color='primary'
                        variant='tonal'
                        count={Math.ceil(filteredTarjetas.length / rowsPerPage)}
                        page={page + 1}
                        onChange={(_, newPage) => {
                            setPage(newPage - 1)
                        }}
                        showFirstButton
                        showLastButton
                    />
                </div>
                <div className='flex justify-between items-center flex-wrap pli-6 plb-[12.5px] gap-2'>
                    <CustomTextField
                        select
                        value={rowsPerPage}
                        onChange={handleChangeRowsPerPage}
                        className='is-[70px]'
                    >
                        <MenuItem value={10}>10</MenuItem>
                        <MenuItem value={25}>25</MenuItem>
                        <MenuItem value={50}>50</MenuItem>
                    </CustomTextField>
                </div>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={saving}>
                    Cerrar
                </Button>
                <Button variant='contained' disabled={saving || (!selectedCount && Object.keys(initialSelected).length === 0)} onClick={handleSave}>
                    Guardar cambios
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default AccesoTarjetasDialog

