import ChartReview from '@/components/E-Commerce/ChartReview'
import { Card, CardContent, Chip, Grid, Icon, LinearProgress, Rating, Typography } from '@mui/material'

import { getServerMode } from '@core/utils/serverHelpers'
import TablaSatisfaccion from '@/components/E-Commerce/TablaSatisfaccion'

function Satisfaccion() {
  const serverMode = getServerMode()

  const Opniones: any[] = [
    {
      product: 'OnePlus 7Pro',
      reviewer: 'Jordan Stevenson',
      review: <Rating readOnly value={5} name='read-only' />,
      fecha: '2024-05-08',
      estado: 'Publicado',
      acciones: ''
    }
  ]

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} className='border-r'>
                  <div style={{ display: 'flex', alignItems: 'center', color: '#7367F0' }}>
                    <h2>4.8&nbsp;</h2>
                    <Icon
                      className='tabler-star-filled'
                      size={24}
                      color='primary'
                      style={{ verticalAlign: 'middle' }}
                    />
                  </div>
                  <Typography style={{ color: 'black' }}>
                    <strong>187 Opiniones en Total</strong>
                  </Typography>
                  <Typography>Todas las reseñas son de clientes genuinos</Typography>
                  <Chip variant='tonal' size='small' color='primary' label='+5 Esta Semana' />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                    <Typography className='font-medium mbe-1.5'>5 Estrellas&nbsp;&nbsp;</Typography>
                    <LinearProgress variant='determinate' value={80} style={{ width: '63%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;124</Typography>
                  </div>
                  <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                    <Typography className='font-medium mbe-1.5'>4 Estrellas&nbsp;&nbsp;</Typography>
                    <LinearProgress variant='determinate' value={40} style={{ width: '63%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;40</Typography>
                  </div>
                  <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                    <Typography className='font-medium mbe-1.5'>3 Estrellas&nbsp;&nbsp;</Typography>
                    <LinearProgress variant='determinate' value={30} style={{ width: '66%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;12</Typography>
                  </div>
                  <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                    <Typography className='font-medium mbe-1.5'>2 Estrellas&nbsp;&nbsp;</Typography>
                    <LinearProgress variant='determinate' value={25} style={{ width: '68%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;7</Typography>
                  </div>
                  <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                    <Typography className='font-medium mbe-1.5'>1 Estrella&nbsp;&nbsp;</Typography>
                    <LinearProgress variant='determinate' value={10} style={{ width: '70%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;2</Typography>
                  </div>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6}>
          <ChartReview serverMode={serverMode} />

          {/* <Card>
            <CardContent>...</CardContent>
            <CardActions className='card-actions-dense'>
              <Button variant='text'>Button</Button>
            </CardActions>
          </Card> */}
        </Grid>
        <Grid item xs={12} sm={12}>
          <TablaSatisfaccion tableData={Opniones} />
        </Grid>
      </Grid>
    </>
  )
}

export default Satisfaccion
