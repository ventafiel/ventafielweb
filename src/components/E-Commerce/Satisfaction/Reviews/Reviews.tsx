'use client'
import ChartReview from '@/components/E-Commerce/ChartReview'
import { Card, CardContent, Chip, Grid, Icon, LinearProgress, Typography } from '@mui/material'

// import { getServerMode } from '@core/utils/serverHelpers'
import TablaSatisfaccion from '@/components/E-Commerce/TablaSatisfaccion'
import { useEffect, useState } from 'react'
import { CountReviews, CountReviewsByWeek, CountReviewsByStars } from '@/libs/ShoppingApi/OrdenesRequest'
import { useTour } from '@reactour/tour'

interface StarCount {
  review: number
  review_count: number
}

// Convierte las distintas respuestas de los contadores del API en un número.
const getCount = (result: any): number => {
  const value = Array.isArray(result) ? result[0] : result

  if (typeof value === 'number') return value

  return Number(value?.count ?? value?.Count ?? value?.total ?? value?.Total ?? value?.review_count ?? value?.ReviewCount ?? 0)
}

  const  Reviews = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(38)
      localStorage.setItem('currentStep', String(38))
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  // const serverMode = getServerMode()

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [totalOpiniones, setTotalOpiniones] = useState<number>(0)
  const [totalOpinionesSemanal, setTotalOpinionesSemanal] = useState<number>(0)

  const [opinionesPorEstrella, setOpinionesPorEstrella] = useState<{ [key: number]: number }>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0
  })

  const [promedioEstrellas, setPromedioEstrellas] = useState<number>(0)

  // const Opniones: any[] = [
  //   {
  //     product: 'OnePlus 7Pro',
  //     avatar: 'https://t3.ftcdn.net/jpg/02/43/12/34/360_F_243123463_zTooub557xEWABDLk0jJklDyLSGl2jrr.jpg',
  //     reviewer: 'Jordan Stevenson',
  //     review: <Rating readOnly value={5} name='read-only' />,
  //     reviewTitle: 'I just love it!',
  //     reviewContent:
  //       'I bought this hat for my boyfriend, but then i found out he cheated on me so I kept it and I love it!! I wear it all the time and there is no problem with the fit even though its a mens hat.',
  //     fecha: '2024-05-08',
  //     estado: 'Publicado',
  //     acciones: '',
  //     FotoProducto:
  //       'https://s3-alpha-sig.figma.com/img/7ef0/0eab/d5bca52916749e53fed352d4cbcb6e14?Expires=1722211200&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=QbLprQg9c2SfnTtifUDm0F4QkeDFEH-Uqwq1DIdklFME4KjX2gCyeh30MoBDrnGKww2L7zgMUiPBC9VKu2C~FQSbOoq8eDHBc6tp37OmVd5mKNVk7Sml6ZEPNfAWK8dXyelWKsAW9C7JWlXRZEM6YmqYcew6aDUkrrpgIZ5~HBhw6E8KH5s24GcXZuO1yfqaR6IEXbkcjrN~Fu8teQL3U03~x5DhSHSTclgBym-fwUnC33zjCozy7PG2LDSUJ0lwTq0YOAYgO8gM292hN175Rzmqo6jDhyl-bLFH3jQ6mHFFlByBFQIXb11wYt0pgwbeEmWMGw1oymAdK~al54a5YQ__'
  //   }
  // ]

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    CountReviews(params)
      .then(result => {
        setTotalOpiniones(getCount(result))
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [valor.empresaId])

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    CountReviewsByWeek(params)
      .then(result => {
        setTotalOpinionesSemanal(getCount(result))
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [valor.empresaId])

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    CountReviewsByStars(params)
      .then((result: StarCount[]) => {
        // Especifica que result es un array de StarCount
        // Usar reduce con tipos especificados
        // Agrupa las reseñas por estrellas sin depender de la capitalización del API.
        const starCounts = result.reduce(
          (acc: { [key: number]: number }, item: StarCount) => {
            const stars = Number(item.review ?? (item as any).Review)
            const count = Number(item.review_count ?? (item as any).ReviewCount ?? 0)

            if (stars >= 1 && stars <= 5) acc[stars] = count

            return acc
          },
          { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        )

        setOpinionesPorEstrella(starCounts)

        const totalReviews = Object.values(starCounts).reduce((a, b) => a + b, 0)

        const sumOfStars = Object.keys(starCounts).reduce(
          (sum, star) => sum + parseInt(star) * starCounts[parseInt(star)],
          0
        )

        const average = totalReviews ? (sumOfStars / totalReviews).toFixed(1) : '0'

        setPromedioEstrellas(parseFloat(average))
      })
      .catch(error => {
        console.error('Error fetching reviews by stars:', error)
      })
  }, [valor.empresaId])

  const totalEstrellas = Object.values(opinionesPorEstrella).reduce((a, b) => a + b, 0)

  return (
    <>
      <Grid container spacing={3} className='step-39'>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} className='border-r'>
                  <div style={{ display: 'flex', alignItems: 'center', color: '#7367F0' }}>
                    <h2>{promedioEstrellas}&nbsp;</h2>
                    <Icon className='tabler-star-filled' color='primary' />
                  </div>
                  <Typography style={{ color: 'black' }}>
                    <strong>{totalOpiniones} Opiniones en Total</strong>
                  </Typography>
                  <Typography>Todas las reseñas son de clientes genuinos</Typography>
                  <Chip variant='tonal' size='small' color='primary' label={`+${totalOpinionesSemanal} Esta Semana`} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  {Object.keys(opinionesPorEstrella)
                  .filter(star => parseInt(star) > 0)
                  .sort((a, b) => parseInt(b) - parseInt(a))
                  .map(star => {
                    const starNumber = parseInt(star)
                    const value = opinionesPorEstrella[starNumber]
                    const percentage = totalEstrellas ? (value / totalEstrellas) * 100 : 0

                    return (
                      <div key={star} className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                        <Typography className='font-medium mbe-1.5'>{starNumber} Estrellas&nbsp;&nbsp;</Typography>
                        <LinearProgress variant='determinate' value={percentage} style={{ width: '63%' }} />
                        <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;{value}</Typography>
                      </div>
                    )
                  })}
                  {/* <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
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
                    <LinearProgress variant='determinate' value={30} style={{ width: '63%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;12</Typography>
                  </div>
                  <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                    <Typography className='font-medium mbe-1.5'>2 Estrellas&nbsp;&nbsp;</Typography>
                    <LinearProgress variant='determinate' value={25} style={{ width: '63%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;7</Typography>
                  </div>
                  <div className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                    <Typography className='font-medium mbe-1.5'>1 Estrella &nbsp; &nbsp;</Typography>
                    <LinearProgress variant='determinate' value={10} style={{ width: '63%' }} />
                    <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;2</Typography>
                  </div> */}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6}>
          <ChartReview />

          {/* <Card>
            <CardContent>...</CardContent>
            <CardActions className='card-actions-dense'>
              <Button variant='text'>Button</Button>
            </CardActions>
          </Card> */}
        </Grid>
        <Grid item xs={12} sm={12}>
          <TablaSatisfaccion />
        </Grid>
      </Grid>
    </>
  )
}

export default Reviews
