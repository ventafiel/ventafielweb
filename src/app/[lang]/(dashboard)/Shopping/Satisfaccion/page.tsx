import ChartReview from '@/components/E-Commerce/ChartReview'
import { Card, CardContent, Chip, Grid, Icon, LinearProgress, Rating, Typography } from '@mui/material'

import { getServerMode } from '@core/utils/serverHelpers'
import TablaSatisfaccion from '@/components/E-Commerce/TablaSatisfaccion'

function Satisfaccion() {
  const serverMode = getServerMode()

  const Opniones: any[] = [
    {
      product: 'OnePlus 7Pro',
      avatar: 'https://t3.ftcdn.net/jpg/02/43/12/34/360_F_243123463_zTooub557xEWABDLk0jJklDyLSGl2jrr.jpg',
      reviewer: 'Jordan Stevenson',
      review: <Rating readOnly value={5} name='read-only' />,
      reviewTitle: 'I just love it!',
      reviewContent:
        'I bought this hat for my boyfriend, but then i found out he cheated on me so I kept it and I love it!! I wear it all the time and there is no problem with the fit even though its a mens hat.',
      fecha: '2024-05-08',
      estado: 'Publicado',
      acciones: '',
      FotoProducto:
        'https://s3-alpha-sig.figma.com/img/7ef0/0eab/d5bca52916749e53fed352d4cbcb6e14?Expires=1722211200&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=QbLprQg9c2SfnTtifUDm0F4QkeDFEH-Uqwq1DIdklFME4KjX2gCyeh30MoBDrnGKww2L7zgMUiPBC9VKu2C~FQSbOoq8eDHBc6tp37OmVd5mKNVk7Sml6ZEPNfAWK8dXyelWKsAW9C7JWlXRZEM6YmqYcew6aDUkrrpgIZ5~HBhw6E8KH5s24GcXZuO1yfqaR6IEXbkcjrN~Fu8teQL3U03~x5DhSHSTclgBym-fwUnC33zjCozy7PG2LDSUJ0lwTq0YOAYgO8gM292hN175Rzmqo6jDhyl-bLFH3jQ6mHFFlByBFQIXb11wYt0pgwbeEmWMGw1oymAdK~al54a5YQ__'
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
