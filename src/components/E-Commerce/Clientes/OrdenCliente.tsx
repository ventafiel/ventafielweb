// MUI Imports
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'


import OrderDetailsCard from './details/OrderDetailsCard';
import ShippingActivity from './details/ShippingActivityCard';
import CustomerDetails from './details/CustomerDetailsCard';
import ShippingAddress from './details/ShippingAddressCard';
import BillingAddress from './details/BillingAddressCard';

interface props {
    onClose: () => void
}

const OrderDetails = ({ onClose }: props) => {
    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Button variant='outlined' onClick={onClose}>Volver</Button>
            </Grid>
            <Grid item xs={12} md={8}>
                <Grid container spacing={6}>
                    <Grid item xs={12}>
                        <OrderDetailsCard />
                    </Grid>
                    <Grid item xs={12}>
                        <ShippingActivity />
                    </Grid>
                </Grid>
            </Grid>
            <Grid item xs={12} md={4}>
                <Grid container spacing={6}>
                    <Grid item xs={12}>
                        <CustomerDetails />
                    </Grid>
                    <Grid item xs={12}>
                        <ShippingAddress />
                    </Grid>
                    <Grid item xs={12}>
                        <BillingAddress />
                    </Grid>
                </Grid>
            </Grid>
        </Grid>
    )
}

export default OrderDetails
