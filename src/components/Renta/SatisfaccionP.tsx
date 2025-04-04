import React from 'react'
import TableSatisfaccion from './Satisfaccion/TableSatisfaccion'
import ReviewsStatics from '../MyCompanyComponets/ReviewsStatics'
import { Grid } from '@mui/material'
import TotalReview from '../MyCompanyComponets/TotalReviews'

const SatisfaccionP = () => {
    return (
        <>
            <Grid container spacing={2} sx={{ padding: 2 }}>
                <Grid item xs={6}>
                    <TotalReview />
                </Grid>
                <Grid item xs={6}>
                    <ReviewsStatics />
                </Grid>
                <Grid item xs={12}><TableSatisfaccion /></Grid>
            </Grid>

        </>
    )
}

export default SatisfaccionP
