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
import { getToken } from '@/libs/ContactosApi/SolicitudRequestApi'
import { useAtomValue } from 'jotai'
import { negotiationsAtom } from '@/atoms/negotiationsAtom'

interface InteractionType {
    InteractionTemplateCode: string;
    InteractionTemplateDescription: string;
}

interface ProductsType {
    Codes: string,
    Description: string,
    Id: number
}

interface ContactType {
    contactCode: string;
    contactName: string;
}

type Prop = {
    open: boolean
    onClose: () => void
    dealId: number
}

const NewInteractionDialog = ({ open, onClose, dealId }: Prop) => {
    const negotiations = useAtomValue(negotiationsAtom)

    const { clientcode } = JSON.parse(localStorage.getItem('Values')!)

    const currentNegotiation = negotiations.find(n => n.dealsId === dealId)

    const [data, setData] = useState<any>({
        tipoInteraccion: '',
        producto: '',
        iniciadaPor: 0,
        contacto: '',
        objetivo: '',
        descripcion: ''
    })

    const [interactionTypes, setInteractionTypes] = useState<InteractionType[]>([])
    const [products, setProducts] = useState<ProductsType[]>([])
    const [/*contacts*/, setContacts] = useState<ContactType[]>([])

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)

    const handleInputChange = (field: string, value: any) => {
        setData((prev: any) => ({
            ...prev,
            [field]: value
        }))
    }

    useEffect(() => {
        const fetchInteractionTypes = async () => {
            try {
                const token = await getToken()

                const response = await fetch('https://apicloud.magycorp.com:48028/api/interactions/getInteractionCode?criteria.companyId=TB&criteria.page=1&criteria.limit=999&currentUserId=1369&CompanySelected=TB', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json()

                setInteractionTypes((data.Items as InteractionType[]).filter(i => String(i.InteractionTemplateCode).includes("LLAMADA") || String(i.InteractionTemplateDescription).includes("VISITA")))
            } catch (error) {
                console.error('Error fetching interaction types:', error)
            }
        }

        const fetchProducts = async () => {
            try {
                const token = await getToken()

                const response = await fetch('https://apicloud.magycorp.com:48028/api/interactions/GetProducts?CompanyId=TB', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json()

                setProducts(data)
            } catch (error) {
                console.error('Error fetching products:', error)
            }
        }

        const fetchContacts = async () => {
            if (!currentNegotiation) return

            try {
                const token = await getToken()

                const response = await fetch(`https://apicloud.magycorp.com:48028/api/contacts/GetContactByProspect?contactCode=${clientcode}&companyCode=TB`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json()

                setContacts(data)
            } catch (error) {
                console.error('Error fetching contacts:', error)
            }
        }

        if (open && currentNegotiation) {
            fetchInteractionTypes()
            fetchProducts()
            fetchContacts()
        }
    }, [open, currentNegotiation?.contactDocument])

    const createInteraction = async () => {
        if (!currentNegotiation) return

        try {
            //const token = await getToken()
            const currentDate = new Date().toISOString()

            const body = {
                ContactNumber: currentNegotiation.contactDocument,
                ContactCompanyNumber: '',
                Date: currentDate,
                Description: data.descripcion.replace(/<p>/g, '').replace(/<\/p>/g, ''),
                InitiatedBy: data.iniciadaPor,
                InteractionTemplate: data.tipoInteraccion,
                Subject: data.objetivo,
                UserName: '',
                Time: currentDate,
                ProductCode: data.producto,
                UserID: 0,
                CustomerServiceExec_: currentNegotiation.customerServiceExecContact,
                SalesPersonCode: currentNegotiation.sellerId.toString(),
                CompanyId: 'TB'
            }

            console.log(body)

            /*await fetch('https://apicloud.magycorp.com:48028/api/interactions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            })*/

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

                <DialogContent>
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
                        <Grid container spacing={6}>
                            <Grid item xs={12} sm={6} md={6} lg={6}>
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
                            </Grid>

                            <Grid item xs={12} sm={6} md={6} lg={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Producto</InputLabel>
                                    <Select
                                        value={data.producto}
                                        label="Producto"
                                        onChange={(e) => handleInputChange('producto', e.target.value)}
                                    >
                                        {products?.map((product, index) => (
                                            <MenuItem key={index} value={product.Codes}>
                                                {product.Description}
                                            </MenuItem>
                                        ))}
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
                                        {/*contacts?.map((contact, index) => (
                                            <MenuItem key={index} value={contact.contactCode}>
                                                {contact.contactName}
                                            </MenuItem>
                                        ))*/}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12}>
                                <CustomTextField
                                    label="Objetivo"
                                    fullWidth
                                    required
                                    value={data.objetivo}
                                    onChange={(e) => handleInputChange('objetivo', e.target.value)}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <CustomTextField
                                    label="Descripción de la interacción"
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
                            Close
                        </Button>
                        <Button onClick={() => { createInteraction() }} variant='tonal'>
                            Save
                        </Button>
                    </Grid>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default NewInteractionDialog;
