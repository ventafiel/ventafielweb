'use client'

import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import { Card, Grid } from '@mui/material'


import CardContent from '@mui/material/CardContent'
import BillingAddress from './details/BillingAddressCard'
import ShippingAddress from './details/ShippingAddressCard'
import CustomerDetails from './details/CustomerDetailsCard'
import OrderDetailHeader from './details/OrderDetailHeader'
import OrderDetailsCard from './details/OrderDetailsCard'
import ShippingActivity from './details/ShippingActivityCard'

// Component Imports
type props = {
    open: boolean
    onClose: () => void
}


const OrdenCliente = ({ open, onClose }: props) => {
    const handleClose = () => {
        onClose()
    }

    return (
        <div>
            <Drawer
                open={open}
                anchor='right'
                variant='temporary'
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400, md: 1000 } } }}
                onClose={handleClose}
            >
                <div className='flex justify-between items-center pli-6 plb-5 border-be'>
                    <Typography variant='h5'>Crear orden de compra</Typography>
                    <IconButton size='small' onClick={handleClose}>
                        <i className='tabler-x text-2xl text-textPrimary' />
                    </IconButton>
                </div>
                <div>
                    <Card>
                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                            <div className='flex items-center justify-between gap-4'>
                                <div className='flex items-center gap-2'>
                                    <Grid container spacing={6}>
                                        <Grid xs={12}>
                                            <OrderDetailHeader />
                                        </Grid>
                                        <Grid xs={12} md={8}>
                                            <Grid container spacing={6}>
                                                <Grid xs={12}>
                                                    <OrderDetailsCard />
                                                </Grid>
                                                <Grid xs={12}>
                                                    <ShippingActivity />
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                        <Grid xs={12} md={4}>
                                            <Grid container spacing={6}>
                                                <Grid xs={12}>
                                                    <CustomerDetails />
                                                </Grid>
                                                <Grid xs={12}>
                                                    <ShippingAddress />
                                                </Grid>
                                                <Grid xs={12}>
                                                    <BillingAddress />
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </Drawer>
        </div>
    )
}

export default OrdenCliente
