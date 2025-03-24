// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// Type Imports
import type { ThemeColor } from '@core/types'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

type DataType = {
    icon: string
    stats: string
    title: string
    color: ThemeColor
}

interface props {
    subtitle?: string,
    title?: string
    data?: DataType
}

const EmptyData: DataType =
{
    stats: '230k',
    title: 'Sales',
    color: 'primary',
    icon: 'tabler-chart-pie-2'
}

const StatisticCard = ({ data = EmptyData }: Readonly<props>) => {
    return (
        <Card className="rounded-2xl shadow-md w-auto min-w-[150px] max-w-[250px]">
            <CardContent className="flex items-center gap-4">
                <div className="flex flex-col pr-20">
                    <Typography variant="h5" className="text-lg font-semibold">
                        {data.stats}
                    </Typography>
                    <Typography variant="body2" className="text-gray-500">
                        {data.title}
                    </Typography>
                </div>
                <CustomAvatar color={data.color} variant="rounded" size={40} skin="light">
                    <i className={data.icon}></i>
                </CustomAvatar>
            </CardContent>
        </Card>
    )
}

export default StatisticCard
