import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined'
import DateRangeOutlined from '@mui/icons-material/DateRangeOutlined'
import GroupOutlined from '@mui/icons-material/GroupOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import { format, isValid, parseISO, startOfISOWeek } from 'date-fns'

import type { ClientesTypes } from '@/types/apps/Shopping/ClientesTypes'

const calendarDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Santo_Domingo' })
const numberFormat = new Intl.NumberFormat('es-DO', { useGrouping: true })

const cards = [
    { key: 'total', label: 'Total de usuarios', Icon: GroupOutlined },
    { key: 'month', label: 'Creados este mes', Icon: CalendarTodayOutlined },
    { key: 'week', label: 'Creados esta semana', Icon: DateRangeOutlined },
    { key: 'today', label: 'Creados hoy', Icon: ScheduleOutlined }
] as const

function countUsers(users?: Pick<ClientesTypes, 'fechaCreacion'>[]) {
    if (!users) return

    const today = calendarDate.format(new Date())
    const monthStart = today.slice(0, 7) + '-01'
    const weekStart = format(startOfISOWeek(parseISO(today)), 'yyyy-MM-dd')

    let month = 0
    let week = 0
    let day = 0
    let hasCreationDates = users.length === 0

    for (const { fechaCreacion } of users) {
        if (!fechaCreacion) continue

        const parsed = parseISO(fechaCreacion)

        if (!isValid(parsed)) continue

        // SQL dates without an offset already represent the local calendar date.
        const created = /(?:Z|[+-]\d{2}:\d{2})$/i.test(fechaCreacion)
            ? calendarDate.format(parsed)
            : fechaCreacion.slice(0, 10)

        hasCreationDates = true

        if (created > today) continue
        if (created >= monthStart) month++
        if (created >= weekStart) week++
        if (created === today) day++
    }

    return {
        total: users.length,
        month: hasCreationDates ? month : undefined,
        week: hasCreationDates ? week : undefined,
        today: hasCreationDates ? day : undefined
    }
}

export default function UserSummaryCards({ users }: { users?: ClientesTypes[] }) {
    const counts = countUsers(users)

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
