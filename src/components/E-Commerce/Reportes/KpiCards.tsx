import { Card, CardContent, Grid, Typography } from '@mui/material'

type KpiItem = {
  title: string
  value: string
  icon: string
  color: string
}

type Props = {
  items: KpiItem[]
}

// Renderiza las cards superiores del dashboard.
// La pagina padre calcula los valores; este componente solo mantiene la estructura visual de los KPIs.
const KpiCards = ({ items }: Props) => {
  return (
    <>
      {items.map(kpi => (
        <Grid item xs={12} sm={6} lg={2.4} key={kpi.title}>
          <Card className='h-full rounded-md shadow-none'>
            <CardContent className='flex min-h-[112px] flex-col justify-between gap-2 p-4'>
              <div className='flex items-center gap-2'>
                <span
                  className='flex size-7 items-center justify-center rounded'
                  style={{ color: kpi.color, backgroundColor: `${kpi.color}1A` }}
                >
                  <i className={`${kpi.icon} text-base`} />
                </span>
                <Typography variant='body2' color='text.secondary'>
                  {kpi.title}
                </Typography>
              </div>
              <Typography variant='h5' color='text.primary'>
                {kpi.value}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </>
  )
}

export default KpiCards
