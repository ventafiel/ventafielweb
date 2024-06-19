'use client'
import { Box, Card, CardContent, CardHeader, Grid, Typography } from "@mui/material";
import { useSearchParams } from 'next/navigation'

export default function OrdenesDetail() {
const params = useSearchParams()

const orden = params.get('orden')

console.log(orden)

    return (
        <div style={{display: 'flex'}}>

<Box sx={{ flexGrow: 1 }}>

      <Grid container spacing={5} >
        <Grid item xs={8}>
          <Card style={{height:'540px'}}>
            <CardContent>
            <Typography variant='h4'>Order Details</Typography>
            </CardContent>
          </Card>
          <br/>
          <Card style={{height:'540px'}}>
            <CardContent>
            <Typography variant='h4'>Shipping Activity</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={4} >
        <Card style={{height:'340px'}}>
            <CardContent>
                <Typography variant='h4'>Custom Details</Typography>
            </CardContent>
          </Card>
          <br/>
          <Card style={{height:'240px'}}>
            <CardContent>
            <Typography variant='h4'>Shipping Address</Typography>
            </CardContent>
          </Card>
          <br/>
          <Card style={{height:'340px'}}>
            <CardContent>
            <Typography variant='h4'>Billing Address</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>

          
        </div>
    )
}
