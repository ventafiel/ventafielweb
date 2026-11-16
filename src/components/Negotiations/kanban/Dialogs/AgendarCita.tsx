import { useEffect, useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Grid, FormControl, InputLabel, Select, MenuItem, CircularProgress, Alert } from '@mui/material'

// Core Components
import DialogCloseButton from '@components/utils/DialogCloseButton'

// API utils
import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import CrearEventoCalendarioDialog from './AgendarCitaCalendar'
import { GetEmployeeBySellerId, GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests';
import { MagyNetApi } from "@/libs/ApiConfi.js"

type AgendarCitaProps = {
    open: boolean
    onClose: () => void
    onCreated?: () => void
    title?: string
    calendarId?: number
    dealId?: number
    description?: string
    sellerId?: string
    type: number
}

type CalendarItem = {
    ID: number
    CreatedBy: number
    Title: string
    isPersonal: boolean
    canEdit: boolean
    DirectionID: number
}

const AgendarCita = ({ open, onClose, onCreated, title, calendarId, dealId, description, sellerId, type }: AgendarCitaProps) => {
    const [calendars, setCalendars] = useState<CalendarItem[]>([])
    const [selectedCalendarId, setSelectedCalendarId] = useState<number | ''>(calendarId ?? '')
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string>('')
    const [openCrear, setOpenCrear] = useState<boolean>(false)

    // const [sellerList] = useAtom(sellerListAtom)

    const fetchCalendars = async () => {
        setLoading(true)
        setError('')

        try {
            const token = await getToken()
            const CompanySelected = 'VF'

            // const sellers = JSON.parse(localStorage.getItem('sellerListByDeal')!) as { dealId: number; sellerId: number }[];
            // const sellerId = sellers.find(s => s.dealId === dealId)?.sellerId || 0;
            // const sellerId = sellerId;

            const userId = await GetUserIDBySeller(sellerId)
            const employeeID = await GetEmployeeBySellerId(sellerId)

            const url = `${MagyNetApi}/Calendario/GetCalendariosByEmployeeID?employeeID=${employeeID}&currentUserId=${userId}&CompanySelected=${CompanySelected}`

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                }
            })

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`)
            }

            const data = (await response.json()) as CalendarItem[]

            setCalendars(data)
            setSelectedCalendarId((data?.[0]?.ID ?? ''))

            setSelectedCalendarId(data?.[0]?.ID ?? '')
        } catch (error) {
            console.error('Error', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (open) {
            fetchCalendars()
        }
    }, [open])

    return (
        <Dialog
            onClose={onClose}
            aria-labelledby='schedule-appointment-dialog-title'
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
            <DialogTitle id='schedule-appointment-dialog-title' sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                <Typography variant='h3' component='span'>Agendar {type === 1 ? 'cita' : 'llamada'}
                </Typography>
                <DialogCloseButton onClick={onClose} disableRipple sx={{ position: 'absolute', top: '8px', right: '8px' }}>
                    <i className='tabler-x' />
                </DialogCloseButton>
            </DialogTitle>

            <DialogContent>
                <Grid container spacing={6}>
                    {error && (
                        <Grid item xs={12}>
                            <Alert severity='error'>{error}</Alert>
                        </Grid>
                    )}
                    <Grid item xs={12}>
                        <FormControl fullWidth disabled={loading}>
                            <InputLabel>Calendario</InputLabel>
                            <Select
                                value={selectedCalendarId}
                                label='Calendario'
                                onChange={e => setSelectedCalendarId(Number(e.target.value))}
                            >
                                {calendars.map(cal => (
                                    <MenuItem key={cal.ID} value={cal.ID}>
                                        {cal.Title}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ px: 6, pb: 6 }}>
                <Button onClick={onClose} variant='tonal' color='secondary'>Cerrar</Button>
                <Button
                    disabled={!selectedCalendarId || loading}
                    variant='tonal'
                    onClick={() => { setOpenCrear(true) }}
                    startIcon={loading ? <CircularProgress size={16} /> : undefined}
                >
                    Continuar
                </Button>
            </DialogActions>
            {openCrear && (
                <CrearEventoCalendarioDialog
                    open={openCrear}
                    onClose={() => { setOpenCrear(false); onClose() }}
                    onCreated={onCreated}
                    type={type}
                    initialTitle={title || ''}
                    initialDescription={description || ''}
                    calendarioId={Number(selectedCalendarId)}
                    dealId={dealId || 0}
                    sellerId={sellerId ?? ''}
                />
            )}
        </Dialog>
    )
}

export default AgendarCita


