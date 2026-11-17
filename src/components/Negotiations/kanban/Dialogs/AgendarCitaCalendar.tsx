import { useEffect, useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Grid, FormControlLabel, Switch, TextField, Alert } from '@mui/material'

// Core Components
import DialogCloseButton from '@components/utils/DialogCloseButton'

// API utils
import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetUserIDBySeller, GetNegotiations } from '@/libs/CRMApi/NegotiationsRequests';
import { sellerListAtom } from '@/atoms/sellerAtom'
import { useAtomValue } from 'jotai'
import { MagyNetApi } from "@/libs/ApiConfi.js"

type CrearEventoCalendarioDialogProps = {
    open: boolean
    onClose: () => void
    onCreated?: () => void
    initialTitle: string
    initialDescription: string
    calendarioId: number
    dealId: number
    sellerId: string
    type: number
}

const formatOffsetIso = (date: Date) => {
    const tzOffsetMin = date.getTimezoneOffset()
    const sign = tzOffsetMin > 0 ? '-' : '+'
    const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0')
    const hours = pad(tzOffsetMin / 60)
    const mins = pad(tzOffsetMin % 60)
    const iso = new Date(date.getTime() - tzOffsetMin * 60000).toISOString().slice(0, 19)


    return `${iso}${sign}${hours}:${mins}`
}

const AgendarCitaCalendar = ({ open, onClose, onCreated, initialTitle, initialDescription, calendarioId, dealId, sellerId, type }: CrearEventoCalendarioDialogProps) => {
    const [allDay, setAllDay] = useState<boolean>(true)
    const [title, setTitle] = useState<string>(initialTitle)
    const [description, setDescription] = useState<string>(initialDescription)
    const [startDate, setStartDate] = useState<string>('')
    const [startTime, setStartTime] = useState<string>('00:00')
    const [endDate, setEndDate] = useState<string>('')
    const [endTime, setEndTime] = useState<string>('00:00')
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string>('')
    const valor = JSON.parse(localStorage.getItem('Values')!);
    const [userId, setUserId] = useState<number>(0);
    const [success, setSuccess] = useState<string>('')

    const sellerList = useAtomValue(sellerListAtom)

    useEffect(() => {
        if (!open) return

        const resolveUser = async () => {
            let resolvedSellerId = Number(sellerId) || (() => {
                try {
                    const raw = localStorage.getItem('sellerListByDeal')

                    if (raw) {
                        const list = JSON.parse(raw) as Array<{ dealId: number; sellerId: number }>
                        const found = list.find(x => Number(x.dealId) === Number(dealId))

                        if (found?.sellerId) return Number(found.sellerId)
                    }
                } catch { }


                return sellerList.find(s => s.dealId === dealId)?.sellerId || 0
            })()

            if (!resolvedSellerId && dealId) {
                try {
                    const negotiations = await GetNegotiations({ year: new Date().getFullYear() } as any)
                    const found = Array.isArray(negotiations) ? negotiations.find((n: any) => Number(n.dealsId) === Number(dealId)) : undefined

                    if (found?.sellerId) resolvedSellerId = Number(found.sellerId)
                } catch (e) {
                }
            }

            const id = await GetUserIDBySeller(resolvedSellerId)

            setUserId(id)
        }

        resolveUser()
    }, [open, sellerList, dealId, sellerId])


    const handleSave = async () => {
        setError('')
        setSuccess('')

        try {
            setLoading(true)
            const token = await getToken()

            if (!startDate || !endDate) {
                setError('Seleccione fecha de inicio y fin')
                setLoading(false)

                return
            }

            const start = new Date(`${startDate}T${allDay ? '00:00' : startTime}:00`)
            const end = new Date(`${endDate}T${allDay ? '00:00' : endTime}:00`)

            const body = {
                CalendarioID: calendarioId,
                CreatedBy: (userId !== 0 ? userId : await GetUserIDBySeller(valor.sellerId)),
                Content: title,
                DateTime: formatOffsetIso(start),
                StarDate: formatOffsetIso(start),
                EndDate: formatOffsetIso(end),
                Title: title,
                Description: description,
                AllDay: allDay,
                Color: '#F56C6C',
                AgendaType: type,
                clientCode: '',
                ProspectCode: '',
                DealId: dealId
            }

            const url = `${MagyNetApi}/Calendar/add?currentUserId=${userId || await GetUserIDBySeller(sellerId ?? valor.sellerId)}&CompanySelected=TB`

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(body)
            })

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`)
            }

            setSuccess('Evento creado correctamente')
            onCreated?.()
            onClose()
        } catch (e: any) {
            setError('No se pudo crear el evento')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog
            onClose={onClose}
            aria-labelledby='crear-evento-dialog-title'
            open={open}
            maxWidth='sm'
            fullWidth
            sx={{
                '& .MuiDialog-paper': {
                    overflow: 'visible',
                    maxHeight: 'calc(100% - 64px)'
                }
            }}
        >
            <DialogTitle id='crear-evento-dialog-title' sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                <Typography variant='h3' component='span'>Agendar {type === 1 ? 'cita' : 'llamada'}</Typography>
                <DialogCloseButton onClick={onClose} disableRipple sx={{ position: 'absolute', top: '8px', right: '8px' }}>
                    <i className='tabler-x' />
                </DialogCloseButton>
            </DialogTitle>

            <DialogContent>
                <Grid container spacing={6}>
                    {error && (
                        <Grid item xs={12}><Alert severity='error'>{error}</Alert></Grid>
                    )}
                    {success && (
                        <Grid item xs={12}><Alert severity='success'>{success}</Alert></Grid>
                    )}
                    <Grid item xs={12}>
                        <TextField fullWidth label='Título' value={title} onChange={e => setTitle(e.target.value)} />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField fullWidth multiline rows={3} label='Descripción' value={description} onChange={e => setDescription(e.target.value)} />
                    </Grid>
                    <Grid item xs={12}>
                        <FormControlLabel control={<Switch checked={allDay} onChange={e => setAllDay(e.target.checked)} />} label='Todo el día' />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField fullWidth type='date' label='Fecha inicio' InputLabelProps={{ shrink: true }} value={startDate} onChange={e => setStartDate(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField fullWidth type='time' label='Hora inicio' InputLabelProps={{ shrink: true }} value={startTime} onChange={e => setStartTime(e.target.value)} disabled={allDay} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField fullWidth type='date' label='Fecha fin' InputLabelProps={{ shrink: true }} value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField fullWidth type='time' label='Hora fin' InputLabelProps={{ shrink: true }} value={endTime} onChange={e => setEndTime(e.target.value)} disabled={allDay} />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ px: 6, pb: 6 }}>
                <Button onClick={onClose} variant='tonal' color='secondary'>Cancelar</Button>
                <Button disabled={loading} variant='tonal' onClick={handleSave}>Guardar</Button>
            </DialogActions>
        </Dialog>
    )
}

export default AgendarCitaCalendar


