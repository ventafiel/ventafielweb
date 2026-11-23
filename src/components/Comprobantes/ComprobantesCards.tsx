'use client'

import React from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import CustomAvatar from '@core/components/mui/Avatar'
import CustomChip from '@core/components/mui/Chip'

export type ComprobantesKpiData = {
  total_emitidos?: number
  aceptados?: number
  rechazados?: number
  montoTotal?: number
}

interface Props {
  kpis?: ComprobantesKpiData | null
  loading?: boolean
  año?: string
  mes?: string
}

const ComprobantesCards = ({ kpis, loading }: Props) => {
  const totalEmitidos = kpis?.total_emitidos ?? 0
  const aceptados = kpis?.aceptados ?? 0
  const rechazados = kpis?.rechazados ?? 0
  const montoTotal = kpis?.montoTotal ?? 0

  const aceptadosPercent =
    totalEmitidos > 0 ? `${((aceptados / totalEmitidos) * 100).toFixed(1)}%` : '0%'

  const rechazadosPercent =
    totalEmitidos > 0 ? `${((rechazados / totalEmitidos) * 100).toFixed(1)}%` : '0%'

  const formattedMonto = `RD$ ${montoTotal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

  const cardsData = [
    {
      title: 'Emitidos (mes)',
      value: loading ? '...' : totalEmitidos.toLocaleString(),
      badgeText: null,
      badgeColor: 'success' as const,
      icon: 'tabler-file-text',
      avatarColor: 'primary' as const
    },
    {
      title: 'Aceptados DGII',
      value: loading ? '...' : aceptados.toLocaleString(),
      badgeText: loading ? null : aceptadosPercent,
      badgeColor: 'success' as const,
      icon: 'tabler-circle-check',
      avatarColor: 'success' as const
    },
    {
      title: 'Rechazados',
      value: loading ? '...' : rechazados.toLocaleString(),
      badgeText: loading ? null : (rechazados > 0 ? `↑ ${rechazadosPercent}` : rechazadosPercent),
      badgeColor: (rechazados > 0 ? 'error' : 'secondary') as 'error' | 'secondary',
      icon: 'tabler-alert-triangle',
      avatarColor: 'error' as const
    },
    {
      title: 'Monto total',
      value: loading ? '...' : formattedMonto,
      badgeText: null,
      badgeColor: undefined,
      icon: 'tabler-coins',
      avatarColor: 'warning' as const
    }
  ]

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
      {cardsData.map((card, index) => (
        <Card key={index} className='shadow-sm hover:shadow transition-shadow'>
          <CardContent className='flex items-center gap-3 p-4'>
            <CustomAvatar
              skin='light'
              color={card.avatarColor}
              size={48}
              variant='rounded'
              className='rounded-xl flex-shrink-0'
            >
              <i className={`${card.icon} text-2xl`} />
            </CustomAvatar>
            <div className='flex flex-col min-w-0 flex-1'>
              <Typography variant='caption' className='text-textSecondary font-medium truncate'>
                {card.title}
              </Typography>
              <div className='flex items-center gap-2 flex-wrap'>
                <Typography variant='h6' className='font-bold leading-tight truncate'>
                  {card.value}
                </Typography>
                {card.badgeText && (
                  <CustomChip
                    round='true'
                    size='small'
                    variant='tonal'
                    color={card.badgeColor}
                    label={card.badgeText}
                    className='h-5 text-[11px] px-1 font-semibold'
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default ComprobantesCards
