import Typography from '@mui/material/Typography'
import { Grid, MenuItem, FormControl, InputLabel, Select } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState, useEffect } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import DialogCloseButton from '@components/utils/DialogCloseButton'
import Alert from '@mui/material/Alert'
import { useAtomValue } from 'jotai'
import { negotiationsAtom, type NegotiationType } from '@/atoms/negotiationsAtom'
import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetNegotiationbyId } from '@/libs/CRMApi/NegotiationsRequests'
import { MagyNetApi } from "@/libs/ApiConfi.js"

/*interface InteractionType {
    InteractionTemplateCode: string;
    InteractionTemplateDescription: string;
}*/

interface ContactProspect {
    FullName: string;
    ContactCode: string;
}

type Prop = {
    open: boolean
    onClose: () => void
    iteractionCreated?: () => void
    dealId: number
    type: 'LLAMADA' | 'VISITA'
}

const NewInteractionDialog = ({ open, onClose, iteractionCreated, dealId, type }: Prop) => {
    const negotiations = useAtomValue(negotiationsAtom)

    const [currentNegotiation, setCurrentNegotiation] = useState<NegotiationType | undefined>(undefined)

    const initialData = {
        tipoInteraccion: '',
        producto: '28',
        iniciadaPor: 0,
        contacto: '',
        objetivo: '',
        descripcion: ''
    }

    const [data, setData] = useState<any>(initialData)

    //const [interactionTypes, setInteractionTypes] = useState<InteractionType[]>([])
    const [contacts, setContacts] = useState<ContactProspect[]>([])

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    useEffect(() => {
        if (!alert) return
        const t = setTimeout(() => setAlert(null), 5000)

        return () => clearTimeout(t)
    }, [alert])


    const handleInputChange = (field: string, value: any) => {
        setData((prev: any) => ({
            ...prev,
            [field]: value
        }))
    }

    const handleClose = () => {
        setData(initialData)
        setContacts([])
        onClose()
    }

    const fetchData = async () => {
        const token = await getToken()

        /*const fetchInteractionTypes = async () => {
            try {
                const response = await fetch('https://apicloud.magycorp.com:48028/api/interactions/getInteractionCode?criteria.companyId=TB&criteria.page=1&criteria.limit=999&currentUserId=1369&CompanySelected=TB', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json()

                setInteractionTypes((data.Items as InteractionType[]).filter(i => String(i.InteractionTemplateCode).includes(type)))
            } catch (error) {
                console.error('Error fetching interaction types:', error)
            }
        }*/

        const fetchContacts = async () => {
            if (!currentNegotiation) return

            try {
                const response = await fetch(`${MagyNetApi}/contacts/GetContactByProspect?contactCode=${currentNegotiation.contactDocument}&companyCode=TB`, {
                    method: 'GET',
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json()

                setContacts(data)
            } catch (error) {
                console.error('Error fetching contacts:', error)
            }
        }

        //fetchInteractionTypes()
        fetchContacts()
    }

    useEffect(() => {
        if (!open) return

        setData(initialData)
        setContacts([])
        setAlert(null)

        const fromAtom = negotiations.find(n => n.dealsId === dealId)

        if (fromAtom) {
            setCurrentNegotiation(fromAtom)

            return
        }

        GetNegotiationbyId(dealId)
            .then((negotiation: NegotiationType) => setCurrentNegotiation(negotiation))
            .catch(() => {
                setCurrentNegotiation(undefined)
                setAlert({ message: 'No se pudo cargar la negociación', severity: 'error' })
            })
    }, [open, dealId])

    useEffect(() => {
        if (open && currentNegotiation) fetchData()
    }, [open, currentNegotiation?.contactDocument])

    const createInteraction = async () => {
        if (!currentNegotiation) return


        try {
            const token = await getToken()
            const currentDate = new Date().toISOString()

            const body = {
                ContactNumber: currentNegotiation.contactDocument,
                ContactCompanyNumber: currentNegotiation.contactDocument,
                Date: currentDate,
                Description: data.descripcion.replace(/<p>/g, '').replace(/<\/p>/g, ''),
                InitiatedBy: data.iniciadaPor,
                InteractionTemplate: type === 'LLAMADA' ? 'LLAMADA' : 'VISITA',
                Subject: data.objetivo,
                UserName: 'Ventafiel web',
                Time: currentDate,
                ProductCode: '28',
                UserID: 0,
                CustomerServiceExec_: currentNegotiation.customerServiceExecContact,
                SalesPersonCode: currentNegotiation.sellerId.toString(),
                CompanyId: 'TB',
                DealId: currentNegotiation.dealsId || dealId
            }

            // await fetch('http://localhost:44308/api/interactions', {
            await fetch(`${MagyNetApi}/interactions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            }).then(() => {
                setAlert({ message: 'Interaction created successfully', severity: 'success' })
                iteractionCreated && iteractionCreated();
                handleClose()
            })

        } catch (error) {
            console.error('Error creating interaction:', error)
            throw error
        }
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
                        Nueva interacción de {type === 'LLAMADA' ? 'llamada' : 'visita'}
                    </Typography>

                    <DialogCloseButton
                        onClick={onClose}
                        disableRipple
                        sx={{ position: 'absolute', top: '8px', right: '8px' }}
                    >
                        <i className='tabler-x' />
                    </DialogCloseButton>
                </DialogTitle>

                <DialogContent>
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
                        <Grid container spacing={6}>
                            {/*<Grid item xs={12} sm={6} md={6} lg={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Tipo de interacción</InputLabel>
                                    <Select
                                        value={data.tipoInteraccion}
                                        label="Tipo de interacción"
                                        onChange={(e) => handleInputChange('tipoInteraccion', e.target.value)}
                                    >
                                        {interactionTypes?.map((interaction, index) => (
                                            <MenuItem key={index} value={interaction.InteractionTemplateCode}>
                                                {interaction.InteractionTemplateDescription}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>*/}

                            <Grid item xs={12} sm={6} md={6} lg={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Producto</InputLabel>
                                    <Select
                                        disabled
                                        value={data.producto}
                                        label="Producto"
                                        onChange={(e) => handleInputChange('producto', e.target.value)}
                                    >

                                        <MenuItem key={0} value={28}>
                                            VentaFiel
                                        </MenuItem>

                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={6} md={6} lg={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Iniciada por</InputLabel>
                                    <Select
                                        value={data.iniciadaPor}
                                        label="Iniciada por"
                                        onChange={(e) => handleInputChange('iniciadaPor', e.target.value)}
                                    >
                                        <MenuItem value={0}>Tennos Business</MenuItem>
                                        <MenuItem value={1}>Cliente / Contacto</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={6} md={6} lg={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Contacto</InputLabel>
                                    <Select
                                        value={data.contacto}
                                        label="Contacto"
                                        onChange={(e) => handleInputChange('contacto', e.target.value)}
                                    >
                                        {contacts?.map((contact, index) => (
                                            <MenuItem key={index} value={contact.ContactCode}>
                                                {contact.FullName}
                                            </MenuItem>
                                        ))}

                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12}>
                                <CustomTextField
                                    label={`Objetivo de la ${type === 'LLAMADA' ? 'llamada' : 'visita'}`}
                                    fullWidth
                                    required
                                    value={data.objetivo}
                                    onChange={(e) => handleInputChange('objetivo', e.target.value)}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <CustomTextField
                                    label="Conclusión"
                                    fullWidth
                                    multiline
                                    rows={4}
                                    value={data.descripcion}
                                    onChange={(e) => handleInputChange('descripcion', e.target.value)}
                                />
                            </Grid>
                        </Grid>
                    </CardContent>
                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                        <Button onClick={onClose} variant='tonal' color='secondary'>
                            Cerrar
                        </Button>
                        <Button onClick={() => { createInteraction() }} variant='tonal'>
                            Guardar
                        </Button>
                    </Grid>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default NewInteractionDialog;

