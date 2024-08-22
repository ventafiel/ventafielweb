// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'

const FiltrosGeneracionTickets = () => {
  return (
    <Card style={{ width: 700 }}>
      <CardHeader
        title='Filtros'
        action={
          <Typography variant='subtitle2' color='text.disabled'>
            Updated 1 month ago
          </Typography>
        }
      />
      <CardContent className='flex justify-between flex-wrap gap-4'>
        <Grid container spacing={4}>
          <Grid item xs={6} md={3} className='flex gap-4 items-center'></Grid>
          <Grid item xs={6} md={3} className='flex gap-4 items-center'></Grid>
          <Grid item xs={6} md={3} className='flex gap-4 items-center'></Grid>
          <Grid item xs={6} md={3} className='flex gap-4 items-center'></Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default FiltrosGeneracionTickets
