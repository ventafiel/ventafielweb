import { Box, Checkbox, FormControlLabel, Grid } from '@mui/material'

import CustomTextField from '@core/components/mui/TextField'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'

type DeliverySettings = Pick<
  SucursalesTypes,
  'activarSpeedy' | 'hasSpeedyPro' | 'tokenSpeedy' | 'activarPedidoYa' | 'hasPedidoYaProd' | 'tokenPedidoYa'
>

type Props = {
  data: DeliverySettings
  onChange: (field: keyof DeliverySettings, value: string | boolean) => void
}

// Comparte la configuración de delivery entre los formularios de crear y editar sucursales.
const services = [
  { name: 'Speedy', active: 'activarSpeedy', token: 'tokenSpeedy', production: 'hasSpeedyPro' },
  { name: 'PedidosYa', active: 'activarPedidoYa', token: 'tokenPedidoYa', production: 'hasPedidoYaProd' }
] as const

// Muestra dos columnas desde sm y apila las tarjetas en pantallas pequeñas.
const BranchDeliverySettings = ({ data, onChange }: Props) => (
  <>
    {services.map(service => (
      <Grid item xs={12} sm={6} key={service.name}>
        <Box
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            p: 4,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 3
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={Boolean(data[service.active])}
                onChange={e => onChange(service.active, e.target.checked)}
              />
            }
            label={`Activar ${service.name}`}
          />
          {/* La activación habilita el token y la opción de producción de cada servicio. */}
          <CustomTextField
            label={`Token de ${service.name}`}
            fullWidth
            disabled={!data[service.active]}
            value={data[service.token] || ''}
            onChange={e => onChange(service.token, e.target.value)}
            placeholder={`Ingresa el token de ${service.name}`}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={Boolean(data[service.production])}
                disabled={!data[service.active]}
                onChange={e => onChange(service.production, e.target.checked)}
              />
            }
            label={`Usar ${service.name} en producción`}
          />
        </Box>
      </Grid>
    ))}
  </>
)

export default BranchDeliverySettings
