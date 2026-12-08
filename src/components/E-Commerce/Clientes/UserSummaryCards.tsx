import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined'
import DateRangeOutlined from '@mui/icons-material/DateRangeOutlined'
import GroupOutlined from '@mui/icons-material/GroupOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'

import type { RegistrationData } from './userReportData'

const numberFormat = new Intl.NumberFormat('es-DO', { useGrouping: true })

const cards = [
    { key: 'total', label: 'Total de usuarios', Icon: GroupOutlined },
    { key: 'month', label: 'Creados este mes', Icon: CalendarTodayOutlined },
    { key: 'week', label: 'Creados esta semana', Icon: DateRangeOutlined },
    { key: 'today', label: 'Creados hoy', Icon: ScheduleOutlined }
] as const

export default function UserSummaryCards({ counts }: { counts?: RegistrationData['counts'] }) {
    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
                gap: 4,
                mb: 5
            }}
        >
            {cards.map(({ key, label, Icon }) => {
                const count = counts?.[key]

                return (
                    <Card
                        key={key}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            minHeight: 96,
                            gap: { xs: 3, xl: 5 },
                            px: { xs: 4, xl: 5 },
                            py: 3,
                            border: 1,
                            borderColor: 'divider'
                        }}
                    >
                        <Box
                            sx={{
                                display: 'grid',
                                placeItems: 'center',
                                width: 58,
                                height: 58,
                                flexShrink: 0,
                                borderRadius: '14px',
                                bgcolor: 'rgba(234, 19, 28, 0.07)',
                                color: '#ea131c'
                            }}
                        >
                            <Icon aria-hidden='true' sx={{ fontSize: 30 }} />
                        </Box>
                        <Box>
                            <Typography color='text.secondary' sx={{ fontSize: '1rem', lineHeight: 1.3 }}>
                                {label}
                            </Typography>
                            <Typography color='text.primary' sx={{ fontSize: '2.125rem', fontWeight: 700, lineHeight: 1.2 }}>
                                {count === undefined ? <span aria-label='Sin datos'>—</span> : numberFormat.format(count)}
                            </Typography>
                        </Box>
                    </Card>
                )
            })}
        </Box>
    )
}
