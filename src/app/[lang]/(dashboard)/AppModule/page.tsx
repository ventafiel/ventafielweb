import React from 'react';
import { Grid } from '@mui/material'

//import CardsCrm from '@/components/CRM/CardsCrm'
import TableAppCRM from '@/components/CRM/AppModule/TableAppCRM';

export default function page() {
    return (
        <div>
            <Grid container spacing={2}>
                {/* <Grid item xs={12}>
                    <CardsCrm />
                </Grid> */}
                <Grid item xs={12}>
                    <TableAppCRM />
                </Grid>
            </Grid>
        </div>
    )
}
