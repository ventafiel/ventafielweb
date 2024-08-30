'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Switch from '@mui/material/Switch'
import { useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'
import FormControlLabel from '@mui/material/FormControlLabel'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

interface ParametrosPost {
  ordenCapturada: string
  factura: string
  referencia: string
  activo: number
}

type ParametrosPostAttributes = keyof ParametrosPost

const TicketDatosGenerador = ({
  FiltroChange
}: {
  FiltroChange: <K extends ParametrosPostAttributes>(key: K, value: string | number) => void
}) => {
  const [ordenCapturada, setOrdenCapturada] = useState<string>('')
  const [factura, setFactura] = useState<string>('')
  const [referencia, setReferencia] = useState<string>('')
  const [checked, setChecked] = useState(false)
  const [activo, setActivo] = useState<number>(0)
  const params = useParams()

  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newActivo = event.target.checked ? 1 : 0

    setChecked(event.target.checked)
    setActivo(activo)
    setActivo(newActivo)
    FiltroChange('activo', newActivo)
  }

  const handleInputChange = <K extends ParametrosPostAttributes>(key: K, value: string) => {
    FiltroChange(key, value)
    if (key === 'ordenCapturada') setOrdenCapturada(value)
    if (key === 'factura') setFactura(value)
    if (key === 'referencia') setReferencia(value)
  }

  return (
    <Card style={{ width: 700 }}>
      <CardHeader
        title={TraduccionPages(params)?.Tickets.CardAuditoria.Titulo1}
        action={
          <FormControlLabel
            control={<Switch checked={checked} onChange={handleChangeCheck} />}
            label={TraduccionPages(params)?.Tickets.CardAuditoria.statusTickets}
            labelPlacement='start'
            sx={{ display: 'flex', alignItems: 'center', marginLeft: 1, marginRight: 1 }}
          />
        }
      />
      <CardContent className='flex justify-between flex-wrap gap-4'>
        <Grid container spacing={4}>
          <Grid item xs={6} md={6} className='flex gap-4 items-center'>
            <CustomTextField
              label={TraduccionPages(params)?.Tickets.CardAuditoria.Orden}
              value={ordenCapturada}
              onChange={e => handleInputChange('ordenCapturada', e.target.value)}
              className='is-[1200px]'
            />
          </Grid>
          <Grid item xs={6} md={6} className='flex gap-4 items-center'>
            <CustomTextField
              label={TraduccionPages(params)?.Tickets.CardAuditoria.Factura}
              value={factura}
              onChange={e => handleInputChange('factura', e.target.value)}
              className='is-[1200px]'
            />
          </Grid>
          <Grid item xs={6} md={6} className='flex gap-4 items-center'>
            <CustomTextField
              label={TraduccionPages(params)?.Tickets.CardAuditoria.Referencia}
              value={referencia}
              onChange={e => handleInputChange('referencia', e.target.value)}
              className='is-[1200px]'
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default TicketDatosGenerador
