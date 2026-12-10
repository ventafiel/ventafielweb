import { useMemo, useState } from 'react'

import dynamic from 'next/dynamic'
import {
    Alert, Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress,
    IconButton, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, TextField,
    ToggleButton, ToggleButtonGroup, Typography
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import BarChartOutlined from '@mui/icons-material/BarChartOutlined'
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined'
import ChevronLeft from '@mui/icons-material/ChevronLeft'
import ChevronRight from '@mui/icons-material/ChevronRight'
import Close from '@mui/icons-material/Close'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import GroupOutlined from '@mui/icons-material/GroupOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'

import type { ApexOptions } from 'apexcharts'

import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import UserSummaryCards from './UserSummaryCards'
import { getRecentMonthlyPeriods, getRegistrationData, getReportDetail, getReportPeriods } from './userReportData'
import type { RegistrationData, ReportPeriod, ReportPoint, ReportView } from './userReportData'
import type { ClientesTypes } from '@/types/apps/Shopping/ClientesTypes'

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false })
const number = new Intl.NumberFormat('es-DO')
const decimal = new Intl.NumberFormat('es-DO', { maximumFractionDigits: 2 })
const percent = new Intl.NumberFormat('es-DO', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' })
const fullDate = new Intl.DateTimeFormat('es-DO', { dateStyle: 'medium', timeZone: 'UTC' })
const monthName = new Intl.DateTimeFormat('es-DO', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const monthOnly = new Intl.DateTimeFormat('es-DO', { month: 'long', timeZone: 'UTC' })
const shortMonth = new Intl.DateTimeFormat('es-DO', { month: 'short', timeZone: 'UTC' })

const formatDay = (day: string) => fullDate.format(new Date(day))
const formatMonth = (date: string) => monthName.format(new Date(date))
const formatMonthOnly = (date: string) => monthOnly.format(new Date(date))
const formatShortMonth = (date: string) => shortMonth.format(new Date(date))
const formatYear = (date: string) => date.slice(0, 4)

// Usa la misma gráfica para la tendencia y el detalle de un período.
function RegistrationChart({ points, label, chartLabel, height = 270 }: {
    points: ReportPoint[]
    label: (date: string) => string
    chartLabel?: (date: string) => string
    height?: number
}) {
    const theme = useTheme()
    const chartType = points.length === 1 ? 'bar' : 'area'
    const step = Math.max(1, Math.ceil(points.length / 12))
    const isDark = theme.palette.mode === 'dark'

    // ApexCharts no entiende variables CSS (theme.palette.divider es `rgb(var(--mui-...) / 0.12)`), por eso usa un color fijo.
    const gridColor = isDark ? 'rgba(225, 222, 245, 0.12)' : 'rgba(47, 43, 61, 0.12)'

    // Un NaN en la serie hace que ApexCharts genere paths SVG inválidos y llene la consola de errores.
    const seriesData = points.map(point => (Number.isFinite(Number(point.total)) ? Number(point.total) : 0))
    const axisLabels = new Map(points.map((point, index) => [
        point.date,
        index % step === 0 ? (chartLabel ?? label)(point.date) : ''
    ]))
    const options: ApexOptions = {
        chart: { toolbar: { show: false }, animations: { enabled: false }, background: 'transparent' },
        theme: { mode: theme.palette.mode },
        colors: [theme.palette.info.main],
        fill: chartType === 'bar' ? { type: 'solid' } : {
            type: 'gradient',
            gradient: { opacityFrom: 0.35, opacityTo: 0.06 }
        },
        grid: { borderColor: gridColor },
        dataLabels: { enabled: false },
        stroke: { width: 3 },
        markers: { size: points.length <= 12 ? 4 : 0 },
        tooltip: { x: { formatter: (_, opts) => {
            const point = points[opts?.dataPointIndex]

            return point ? label(point.date) : ''
        } } },
        xaxis: {
            categories: points.map(point => point.date),
            labels: { rotate: 0, hideOverlappingLabels: true, formatter: value => axisLabels.get(value) ?? '' }
        },
        yaxis: { min: 0, forceNiceScale: true, decimalsInFloat: 0 }
    }

    if (!points.length) {
        return (
            <Box sx={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography color='text.secondary'>Sin datos para mostrar</Typography>
            </Box>
        )
    }

    return (
        <Chart
            key={chartType}
            type={chartType}
            height={height}
            series={[{ name: 'Usuarios registrados', data: seriesData }]}
            options={options}
        />
    )
}

// Descarga las filas con la agrupación que está activa en la ventana de detalle.
function exportDetail(period: ReportPeriod, points: ReportPoint[], daily: boolean) {
    const csv = [daily ? 'Fecha,Usuarios registrados' : 'Mes,Usuarios registrados', ...points.map(point => `${point.date},${point.total}`)]
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv.join('\r\n'), '\r\n'], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')

    link.href = url
    link.download = `usuarios-registrados-${period.date}_${period.end}-${daily ? 'diario' : 'mensual'}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Muestra los indicadores diarios y permite alternar el desglose entre días y meses.
function RegistrationDetail({ data, period, title, onClose }: {
    data: RegistrationData
    period: ReportPeriod
    title: string
    onClose: () => void
}) {
    const [view, setView] = useState<'daily' | 'monthly'>('daily')

    // La gráfica se monta cuando el Dialog terminó de abrir; antes su ancho es 0 y ApexCharts dibuja medidas negativas.
    const [dialogReady, setDialogReady] = useState(false)
    const detail = useMemo(() => getReportDetail(data, period), [data, period])
    const daily = view === 'daily'
    const points = daily ? detail.daily : detail.monthly
    const label = daily ? formatDay : formatMonth
    const chartLabel = daily && points.length <= 31 ? (date: string) => String(Number(date.slice(-2))) : label
    const indicators = [
        { label: 'Total del período', value: number.format(period.total), date: undefined, Icon: GroupOutlined, color: 'primary' },
        { label: 'Promedio diario', value: decimal.format(detail.average), date: undefined, Icon: TrendingUpOutlined, color: 'success' },
        { label: 'Máximo diario', value: number.format(detail.max.total), date: formatDay(detail.max.date), Icon: CalendarTodayOutlined, color: 'info' },
        { label: 'Mínimo diario', value: number.format(detail.min.total), date: formatDay(detail.min.date), Icon: CalendarTodayOutlined, color: 'secondary' }
    ] as const

    return (
        <Dialog
            open
            onClose={onClose}
            fullWidth
            maxWidth='md'
            aria-labelledby='user-report-detail'
            TransitionProps={{ onEntered: () => setDialogReady(true) }}
        >
            <DialogTitle id='user-report-detail' sx={{ position: 'relative', pr: 12 }}>
                Usuarios registrados · {title}
                <IconButton aria-label='Cerrar detalle' onClick={onClose} sx={{ position: 'absolute', top: 12, right: 16 }}>
                    <Close fontSize='small' />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers>
                <Stack spacing={4}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent='space-between'>
                        <Typography color='text.secondary'>{formatDay(period.date)} al {formatDay(period.end)}</Typography>
                        <ToggleButtonGroup
                            value={view}
                            exclusive
                            size='small'
                            onChange={(_, value: 'daily' | 'monthly' | null) => {
                                if (value) setView(value)
                            }}
                            aria-label='Agrupación del detalle'
                        >
                            <ToggleButton value='daily'>Diaria</ToggleButton>
                            <ToggleButton value='monthly'>Mensual</ToggleButton>
                        </ToggleButtonGroup>
                    </Stack>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 3 }}>
                        {indicators.map(({ label, value, date, Icon, color }) => (
                            <Box key={label} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, p: 3, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                                <Box sx={theme => ({
                                    display: 'grid',
                                    placeItems: 'center',
                                    width: 32,
                                    height: 32,
                                    borderRadius: 1,
                                    color: theme.palette[color].main,
                                    bgcolor: alpha(theme.palette[color].main, 0.1)
                                })}>
                                    <Icon fontSize='small' />
                                </Box>
                                <Box>
                                    <Typography variant='body2' color='text.secondary'>{label}</Typography>
                                    <Typography variant='h5'>{value}</Typography>
                                    {date && <Typography variant='body2'>{date}</Typography>}
                                </Box>
                            </Box>
                        ))}
                    </Box>
                    {dialogReady ? (
                        <RegistrationChart
                            key={view}
                            points={points}
                            label={label}
                            chartLabel={daily ? chartLabel : formatShortMonth}
                        />
                    ) : (
                        <Box sx={{ height: 270 }} />
                    )}
                    <TableContainer sx={{ maxHeight: 250 }}>
                        <Table size='small' stickyHeader aria-label='Desglose de usuarios registrados'>
                            <TableHead>
                                <TableRow>
                                    <TableCell>{daily ? 'Fecha' : 'Mes'}</TableCell>
                                    <TableCell align='right'>Usuarios registrados</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {points.map(point => (
                                    <TableRow key={point.date}>
                                        <TableCell component='th' scope='row'>{label(point.date)}</TableCell>
                                        <TableCell align='right'>{number.format(point.total)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Stack>
            </DialogContent>
            <DialogActions>
                <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_USUARIOS_ECOMMERCE}>
                    <Button variant='outlined' startIcon={<DownloadOutlined />} onClick={() => exportDetail(period, points, daily)}>
                        Exportar CSV
                    </Button>
                </AccionPermisoWrapper>
                <Button variant='contained' onClick={onClose}>Cerrar</Button>
            </DialogActions>
        </Dialog>
    )
}

// Presenta el total y la variación de cada período. Al pulsar un total, abre su detalle.
function PeriodTotalsTable({ periods, view, onSelect, selectedYear }: {
    periods: ReportPeriod[]
    view: ReportView
    onSelect: (date: string) => void
    selectedYear?: number
}) {
    const monthly = view === 'month'
    const label = monthly ? formatMonthOnly : formatYear
    const detailLabel = monthly ? formatMonth : formatYear

    return (
        <TableContainer>
            <Table size='small' aria-label={monthly ? 'Usuarios por mes' : 'Usuarios por año'} sx={{
                '& th, & td': { px: 2.5, py: 1 },
                '& thead': { bgcolor: 'action.hover' },
                '& thead th': { fontSize: '0.75rem', fontWeight: 600, lineHeight: 1.3 }
            }}>
                <TableHead>
                    <TableRow>
                        <TableCell>{monthly ? 'Mes' : 'Año'}</TableCell>
                        <TableCell align='right'>Usuarios registrados</TableCell>
                        <TableCell align='right'>{monthly ? '% vs. mes anterior' : '% vs. año anterior'}</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {periods.map(period => (
                        <TableRow key={period.date} hover selected={!monthly && Number(formatYear(period.date)) === selectedYear}>
                            <TableCell component='th' scope='row' sx={{ textTransform: monthly ? 'capitalize' : undefined }}>
                                {label(period.date)}
                            </TableCell>
                            <TableCell align='right'>
                                <Button
                                    size='small'
                                    color='info'
                                    onClick={() => onSelect(period.date)}
                                    aria-label={`Ver detalle de ${detailLabel(period.date)}. Total de usuarios registrados ${number.format(period.total)}`}
                                    sx={{ minWidth: 0, py: 0, px: 1, fontWeight: 600, textDecoration: 'underline' }}
                                >
                                    {number.format(period.total)}
                                </Button>
                            </TableCell>
                            <TableCell align='right' sx={{ whiteSpace: 'nowrap' }}>
                                <Typography variant='body2' color={
                                    period.variation === null || period.variation === 0 ? 'text.secondary'
                                        : period.variation > 0 ? 'success.main' : 'error.main'
                                }>
                                    {period.variation === null ? '—' : percent.format(period.variation)}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                {monthly && (
                    <TableFooter sx={{ bgcolor: 'action.hover', '& .MuiTableCell-root': { fontWeight: 700, color: 'text.primary' } }}>
                        <TableRow>
                            <TableCell component='th' scope='row'>Total</TableCell>
                            <TableCell align='right'>{number.format(periods.reduce((total, period) => total + period.total, 0))}</TableCell>
                            <TableCell />
                        </TableRow>
                    </TableFooter>
                )}
            </Table>
        </TableContainer>
    )
}

// La vista y el período seleccionados aquí controlan la gráfica.
function RegistrationTrend({ data, selectedYear, monthly, yearly }: {
    data: RegistrationData
    selectedYear: number
    monthly: ReportPeriod[]
    yearly: ReportPeriod[]
}) {
    const [view, setView] = useState<ReportView>('month')
    const [range, setRange] = useState<'recent' | 'selected'>('recent')
    const monthlyView = view === 'month'
    const currentYear = Number(formatYear(data.today))
    const points = useMemo(() => {
        if (range === 'selected') return monthlyView ? monthly : yearly
        if (monthlyView) return getRecentMonthlyPeriods(data)

        return selectedYear === currentYear ? yearly : getReportPeriods(data, 'year', currentYear)
    }, [range, monthlyView, monthly, yearly, data, selectedYear, currentYear])

    return (
        <Card variant='outlined' sx={{ gridArea: 'trend', minWidth: 0 }}>
            <Stack direction='row' spacing={2} alignItems='center' sx={{ p: 3 }}>
                <BarChartOutlined fontSize='small' />
                <Typography component='h3' variant='subtitle1' fontWeight={600}>Tendencia de usuarios registrados</Typography>
            </Stack>
            <CardContent sx={{ px: 3, pt: 0 }}>
                <Stack direction='row' columnGap={3} rowGap={2} flexWrap='wrap' alignItems='flex-end' sx={{ mb: 2 }}>
                    <Stack spacing={1}>
                        <Typography id='users-trend-view' variant='caption' color='text.secondary'>Vista de tendencia</Typography>
                        <ToggleButtonGroup
                            value={view}
                            exclusive
                            size='small'
                            onChange={(_, value: ReportView | null) => {
                                if (value) setView(value)
                            }}
                            aria-labelledby='users-trend-view'
                        >
                            <ToggleButton value='month'>Mensual</ToggleButton>
                            <ToggleButton value='year'>Anual</ToggleButton>
                        </ToggleButtonGroup>
                    </Stack>
                    <TextField
                        id='users-trend-period'
                        select
                        size='small'
                        label='Período'
                        value={range}
                        onChange={event => setRange(event.target.value === 'selected' ? 'selected' : 'recent')}
                        sx={{ flex: '1 1 132px', minWidth: 132 }}
                    >
                        <MenuItem value='recent'>{monthlyView ? 'Últimos 12 meses' : 'Últimos 5 años'}</MenuItem>
                        <MenuItem value='selected'>{monthlyView ? `Año ${selectedYear}` : `Hasta ${selectedYear}`}</MenuItem>
                    </TextField>
                </Stack>
                <RegistrationChart
                    key={view}
                    points={points}
                    label={monthlyView ? formatMonth : formatYear}
                    chartLabel={monthlyView ? formatShortMonth : undefined}
                    height={255}
                />
            </CardContent>
        </Card>
    )
}

// Coordina el año de las tablas y el período que se abre en la ventana de detalle.
function RegistrationOverview({ data }: { data: RegistrationData }) {
    const [selectedYear, setSelectedYear] = useState<number>()
    const [selection, setSelection] = useState<{ view: ReportView; date: string }>()
    const currentYear = Number(formatYear(data.today))
    const firstYear = Number(formatYear(data.firstDate))
    const year = Math.max(firstYear, Math.min(selectedYear ?? currentYear, currentYear))
    const monthly = useMemo(() => getReportPeriods(data, 'month', year), [data, year])
    const yearly = useMemo(() => getReportPeriods(data, 'year', year), [data, year])
    const activePeriod = selection && (selection.view === 'month' ? monthly : yearly).find(period => period.date === selection.date)

    return (
        <>
            <Box sx={{ containerType: 'inline-size' }}>
                <Box sx={{
                    display: 'grid',
                    gap: 3,
                    alignItems: 'start',
                    gridTemplateColumns: 'minmax(0, 1fr)',
                    gridTemplateAreas: '"months" "years" "trend"',
                    '@container (min-width: 42rem)': {
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gridTemplateAreas: '"months years" "trend trend"'
                    },
                    '@container (min-width: 62rem)': {
                        gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 0.9fr) minmax(0, 1.1fr)',
                        gridTemplateAreas: '"months years trend"'
                    }
                }}>
                    <Card variant='outlined' sx={{ gridArea: 'months', minWidth: 0 }}>
                        <Stack direction='row' px={3} py={2} gap={2} flexWrap='wrap' alignItems='center' justifyContent='space-between'>
                            <Stack direction='row' spacing={2} alignItems='center'>
                                <CalendarTodayOutlined fontSize='small' />
                                <Typography component='h3' variant='subtitle1' fontWeight={600}>Usuarios por mes</Typography>
                            </Stack>
                            <Stack direction='row' alignItems='center'>
                                <IconButton size='small' disabled={year <= firstYear} onClick={() => setSelectedYear(year - 1)} aria-label='Año anterior'>
                                    <ChevronLeft fontSize='small' />
                                </IconButton>
                                <TextField
                                    id='registered-users-year'
                                    select
                                    size='small'
                                    value={year}
                                    SelectProps={{ inputProps: { 'aria-label': 'Año de registros mensuales' } }}
                                    onChange={event => setSelectedYear(Number(event.target.value))}
                                >
                                    {Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index).map(option => (
                                        <MenuItem key={option} value={option}>{option}</MenuItem>
                                    ))}
                                </TextField>
                                <IconButton size='small' disabled={year >= currentYear} onClick={() => setSelectedYear(year + 1)} aria-label='Año siguiente'>
                                    <ChevronRight fontSize='small' />
                                </IconButton>
                            </Stack>
                        </Stack>
                        <PeriodTotalsTable periods={monthly} view='month' onSelect={date => setSelection({ view: 'month', date })} />
                    </Card>
                    <Card variant='outlined' sx={{ gridArea: 'years', minWidth: 0 }}>
                        <Stack direction='row' px={3} py={3} spacing={2} alignItems='center'>
                            <BarChartOutlined fontSize='small' />
                            <Typography component='h3' variant='subtitle1' fontWeight={600}>Usuarios por año</Typography>
                        </Stack>
                        <PeriodTotalsTable periods={yearly} view='year' selectedYear={year} onSelect={date => setSelection({ view: 'year', date })} />
                    </Card>
                    <RegistrationTrend data={data} selectedYear={year} monthly={monthly} yearly={yearly} />
                </Box>
            </Box>
            {/* <Typography variant='body2' color='text.secondary'>
                Los períodos en curso se comparan con los días equivalentes del período anterior. «—» indica que el total anterior fue cero.
            </Typography> */}
            {activePeriod && selection && (
                <RegistrationDetail
                    key={`${selection.view}-${activePeriod.date}`}
                    data={data}
                    period={activePeriod}
                    title={selection.view === 'month' ? formatMonth(activePeriod.date) : formatYear(activePeriod.date)}
                    onClose={() => setSelection(undefined)}
                />
            )}
        </>
    )
}

export default function UserRegistrationReport({ users, failed, onRetry }: {
    users?: ClientesTypes[]
    failed: boolean
    onRetry: () => void
}) {
    const data = useMemo(() => users && getRegistrationData(users), [users])

    return (
        <>
            <UserSummaryCards counts={data?.counts} />
            <Card sx={{ mb: 5 }}>
                <Stack direction='row' spacing={2} alignItems='center' sx={{ px: { xs: 4, sm: 6 }, pt: 5 }}>
                    <GroupOutlined fontSize='small' />
                    <Typography component='h2' variant='h5'>Reporte de usuarios</Typography>
                </Stack>
                <CardContent>
                    {failed && (
                        <Alert severity='error' action={<Button color='inherit' size='small' onClick={onRetry}>Reintentar</Button>}>
                            No se pudieron cargar los usuarios registrados.
                        </Alert>
                    )}
                    {!failed && !data && <LinearProgress aria-label='Cargando usuarios registrados' />}
                    {data && (
                        <Stack spacing={4}>
                            <Typography variant='body2' color='text.secondary'>
                                Registros por fecha de creación de los perfiles de comercio electrónico, con hora de Santo Domingo.
                            </Typography>
                            {data.undated > 0 && (
                                <Alert severity='warning'>
                                    El total de usuarios incluye {number.format(data.undated)} perfiles sin fecha de creación válida al corte.
                                </Alert>
                            )}
                            {data.hasDatedData && <RegistrationOverview data={data} />}
                        </Stack>
                    )}
                </CardContent>
            </Card>
        </>
    )
}
