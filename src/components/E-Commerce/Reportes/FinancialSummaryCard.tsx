import { Card, CardContent, Divider, Typography } from '@mui/material'

type FinancialRow = {
  label: string
  value: string
  icon: string
  color: string
  valueColor: string
  strong?: boolean
}

type Props = {
  rows: FinancialRow[]
}

// Renderiza el resumen financiero lateral.
// Recibe filas ya formateadas para no mezclar calculos de negocio con la vista.
const FinancialSummaryCard = ({ rows }: Props) => {
  return (
    <Card className='h-full rounded-lg shadow-none'>
      <CardContent className='flex h-[300px] flex-col p-5'>
        <Typography variant='h5' className='mb-3 font-semibold'>
          Resumen financiero
        </Typography>

        <div className='flex flex-1 flex-col justify-between'>
          {rows.map((row, index) => (
            <div key={row.label}>
              <div className='flex items-center justify-between gap-4 py-3'>
                <div className='flex items-center gap-3'>
                  <span
                    className='flex size-8 items-center justify-center rounded-md'
                    style={{ color: row.color, backgroundColor: `${row.color}1A` }}
                  >
                    <i className={`${row.icon} text-lg`} />
                  </span>
                  <Typography
                    variant='body2'
                    color={row.strong ? 'text.primary' : 'text.secondary'}
                    className={row.strong ? 'font-semibold' : ''}
                  >
                    {row.label}
                  </Typography>
                </div>
                <Typography variant='body2' className='font-semibold' style={{ color: row.valueColor }}>
                  {row.value}
                </Typography>
              </div>
              {index < rows.length - 1 ? <Divider /> : null}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default FinancialSummaryCard
