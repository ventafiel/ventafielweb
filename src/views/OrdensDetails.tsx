'use client'
import { Card, CardContent, CardHeader, Grid } from "@mui/material";
import { useSearchParams } from 'next/navigation'

export default function OrdenesDetail() {
const params = useSearchParams()

const orden = params.get('orden')

console.log(orden)

    return (
        <div style={{display: 'flex'}}>
            <Card>
                <CardHeader>
                    <h3>Odenes Details</h3>
                </CardHeader>
                <CardContent>
                    <Grid item xs={8} >

                    </Grid>
                <h3>Odenes Details</h3>
                </CardContent>
            </Card>
        </div>
    )
}
