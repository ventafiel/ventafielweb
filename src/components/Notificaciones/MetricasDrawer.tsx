'use client'

// MUI Imports
import { useParams } from 'next/navigation'
import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import CircularProgress from '@mui/material/CircularProgress'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'

// Types
/**
 * Punto individual usado por la grafica SVG embebida.
 */
type ChartDataPoint = {
    date: string
    views: number
}

/**
 * Datos base de la notificacion mostrados en el encabezado del drawer.
 */
type NotificationData = {
    titulo: string
    audiencia: string
    sucursal: string
    imagen: string
}

/**
 * Metricas agregadas devueltas por el endpoint de notificaciones.
 */
type NotificationMetrics = {
    alcance: number
    interacciones: number
    visualizaciones: number
    visualizacionesPorFecha: Array<{
        fecha: string
        visualizaciones: number
    }>
}

/**
 * Props del drawer para visibilidad, notificacion seleccionada y metricas.
 */
type Props = {
    open: boolean
    onClose: () => void
    notificacion?: NotificationData | null
    metrics?: NotificationMetrics | null
    loading?: boolean
}

/**
 * Normaliza la serie por fecha para renderizarla en la grafica.
 */
const buildChartData = (
    values: Array<{ fecha: string; visualizaciones: number }>,
    labels: { noData: string; noDate: string }
): ChartDataPoint[] => {
    if (!Array.isArray(values) || values.length === 0) {
        return [{ date: labels.noData, views: 0 }]
    }

    return values.map(item => ({
        date: String(item.fecha ?? '').split('T')[0] || labels.noDate,
        views: Number(item.visualizaciones ?? 0)
    }))
}

/**
 * Drawer que visualiza las metricas de engagement de una notificacion.
 */
const MetricasDrawer = ({ open, onClose, notificacion, metrics, loading = false }: Props) => {
    const params = useParams()
    const locale = Array.isArray(params?.lang) ? params.lang[0] : params?.lang
    const localeCode = locale === 'es' ? 'es-ES' : locale === 'fr' ? 'fr-FR' : locale === 'ar' ? 'ar-SA' : 'en-US'
    const dictionary = TraduccionPages(params)?.Notificaciones

    const chartData = buildChartData(metrics?.visualizacionesPorFecha ?? [], {
        noData: dictionary?.NoData ?? 'Sin datos',
        noDate: dictionary?.NoDate ?? 'Sin fecha'
    })

    const alcance = metrics?.alcance ?? 0
    const interacciones = metrics?.interacciones ?? 0
    const visualizaciones = metrics?.visualizaciones ?? 0

    /**
     * Grafica SVG liviana para evitar dependencias adicionales.
     */
    const SimpleLineChart = ({ data }: { data: ChartDataPoint[] }) => {
        const width = 600
        const height = 300
        const padding = 40
        const maxValue = Math.max(1, ...data.map(d => d.views))

        // Calculate points for the line
        const points = data.map((point, index) => {
            const x = padding + (index / (data.length - 1)) * (width - padding * 2)
            const y = height - padding - (point.views / maxValue) * (height - padding * 2)

            return { x, y, ...point }
        })

        const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

        return (
            <Box sx={{ width: '100%', overflowX: 'auto' }}>
                <svg width='100%' height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio='xMidYMid meet'>
                    {/* Grid lines */}
                    {[0, 1, 2, 3, 4].map(i => {
                        const y = padding + (i / 4) * (height - padding * 2)

                        return (
                            <g key={i}>
                                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke='#f0f0f0' strokeWidth='1' />
                                <text x={padding - 10} y={y + 5} textAnchor='end' fontSize='12' fill='#999'>
                                    {Math.round(maxValue * (1 - i / 4))}
                                </text>
                            </g>
                        )
                    })}

                    {/* X-axis labels */}
                    {points.map((point, index) => {
                        if (index % 3 === 0 || index === points.length - 1) {
                            return (
                                <text
                                    key={index}
                                    x={point.x}
                                    y={height - padding + 20}
                                    textAnchor='middle'
                                    fontSize='10'
                                    fill='#999'
                                >
                                    {point.date}
                                </text>
                            )
                        }

                        return null
                    })}

                    {/* Line path */}
                    <path d={pathData} fill='none' stroke='var(--primary-color)' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round' />

                    {/* Data points */}
                    {points.map((point, index) => (
                        <circle key={index} cx={point.x} cy={point.y} r='4' fill='var(--primary-color)'>
                            <title>{`${point.date}: ${point.views} ${dictionary?.ViewsLabel ?? 'views'}`}</title>
                        </circle>
                    ))}
                </svg>
            </Box>
        )
    }

    return (
        <Drawer
            open={open}
            anchor='right'
            variant='temporary'
            onClose={onClose}
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 500, md: 600, lg: 700 } } }}
        >
            <div className='flex items-center justify-between p-6 pbe-0'>
                <Typography variant='h5'>{dictionary?.MetricsTitle ?? 'Metricas de notificacion unica'}</Typography>
                <IconButton size='small' onClick={onClose}>
                    <i className='tabler-x text-2xl' />
                </IconButton>
            </div>
            <Divider className='mt-6' />

            <div className='p-6'>
                <Grid container spacing={6}>
                    {/* Formulario de datos */}
                    <Grid item xs={12}>
                        <Grid container spacing={4}>
                            <Grid item xs={12} sm={6}>
                                <CustomTextField
                                    label={dictionary?.TitleLabel ?? 'Titulo'}
                                    fullWidth
                                    value={notificacion?.titulo ?? ''}
                                    disabled
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <CustomTextField
                                    label={dictionary?.AudienceLabel ?? 'Audiencia'}
                                    fullWidth
                                    value={notificacion?.audiencia ?? ''}
                                    disabled
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <CustomTextField
                                    label={dictionary?.BranchLabel ?? 'Sucursal'}
                                    fullWidth
                                    value={notificacion?.sucursal ?? ''}
                                    disabled
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <CustomTextField
                                    label={dictionary?.ImageLabel ?? 'Imagen'}
                                    fullWidth
                                    value={notificacion?.imagen ?? ''}
                                    disabled
                                />
                            </Grid>
                        </Grid>
                    </Grid>

                    {loading && (
                        <Grid item xs={12}>
                            <Box className='flex items-center gap-3'>
                                <CircularProgress size={20} />
                                <Typography variant='body2' color='text.secondary'>
                                    {dictionary?.LoadingMetrics ?? 'Cargando metricas...'}
                                </Typography>
                            </Box>
                        </Grid>
                    )}

                    {/* Métricas */}
                    <Grid item xs={12}>
                        <Grid container spacing={4}>
                            <Grid item xs={12} sm={6}>
                                <Card>
                                    <CardContent>
                                        <Box className='flex items-start justify-between'>
                                            <div>
                                                <Typography variant='body2' color='text.secondary'>
                                                    {dictionary?.TotalReach ?? 'Alcance total'}
                                                </Typography>
                                                <Box className='flex items-baseline gap-2 mt-2'>
                                                    <Typography variant='h4' color='text.primary'>
                                                        {alcance.toLocaleString(localeCode)}
                                                    </Typography>
                                                </Box>
                                            </div>
                                            <Avatar
                                                variant='rounded'
                                                sx={{
                                                    backgroundColor: 'success.main',
                                                    color: 'white',
                                                    width: 42,
                                                    height: 42
                                                }}
                                            >
                                                <i className='tabler-user text-[22px]' />
                                            </Avatar>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Card>
                                    <CardContent>
                                        <Box className='flex items-start justify-between'>
                                            <div>
                                                <Typography variant='body2' color='text.secondary'>
                                                    {dictionary?.Interactions ?? 'Interacciones'}
                                                </Typography>
                                                <Box className='flex items-baseline gap-2 mt-2'>
                                                    <Typography variant='h4' color='text.primary'>
                                                        {interacciones.toLocaleString(localeCode)}
                                                    </Typography>
                                                </Box>
                                            </div>
                                            <Avatar
                                                variant='rounded'
                                                sx={{
                                                    backgroundColor: 'info.main',
                                                    color: 'white',
                                                    width: 42,
                                                    height: 42
                                                }}
                                            >
                                                <i className='tabler-click text-[22px]' />
                                            </Avatar>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>

                            <Grid item xs={12}>
                                <Card>
                                    <CardContent>
                                        <Box className='flex items-start justify-between'>
                                            <div>
                                                <Typography variant='body2' color='text.secondary'>
                                                    {dictionary?.Views ?? 'Visualizaciones'}
                                                </Typography>
                                                <Box className='flex items-baseline gap-2 mt-2'>
                                                    <Typography variant='h4' color='text.primary'>
                                                        {visualizaciones.toLocaleString(localeCode)}
                                                    </Typography>
                                                </Box>
                                            </div>
                                            <Avatar
                                                variant='rounded'
                                                sx={{
                                                    backgroundColor: 'warning.main',
                                                    color: 'white',
                                                    width: 42,
                                                    height: 42
                                                }}
                                            >
                                                <i className='tabler-eye text-[22px]' />
                                            </Avatar>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                    </Grid>

                    {/* Gráfica */}
                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Box className='flex items-center justify-between mb-6'>
                                    <Typography variant='h6'>{dictionary?.ViewsOverTime ?? 'Vista a lo largo del tiempo'}</Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                        {chartData.length > 0 ? `${chartData[0].date} - ${chartData[chartData.length - 1].date}` : (dictionary?.NoData ?? 'Sin datos')}
                                    </Typography>
                                </Box>
                                <Typography variant='body2' color='text.secondary' className='mb-4'>
                                    {dictionary?.ViewsChart ?? 'Grafica de visualizaciones'}
                                </Typography>
                                <SimpleLineChart data={chartData} />
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </div>
        </Drawer>
    )
}

export default MetricasDrawer
