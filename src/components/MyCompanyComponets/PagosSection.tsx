'use client'
import { Grid, Card, CardContent, Button, Box, Typography, Chip, useTheme } from '@mui/material'
import type { AddGeneralsData } from '@/types/apps/MiEmpresa/KeysType'

type PagosSectionProps = {
  infoEmpresa: AddGeneralsData
  onConfig: (integration: string) => void
  onTogglePayment?: (methodName: string, isActivating: boolean) => void
  dictionary?: any
}

import { paymentIntegrations as integrations } from '@/data/integrationsData'

const normalizeBooleanFlag = (value: any) => {
  return value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true'
}

const isCashPaymentFlagEnabled = (data: any) => {
  if (data?.Efectivo !== undefined && data?.Efectivo !== null) return normalizeBooleanFlag(data.Efectivo)
  if (data?.efectivo !== undefined && data?.efectivo !== null) return normalizeBooleanFlag(data.efectivo)

  return false
}

/// Componente que renderiza las integraciones de pago activas.
const PagosSection = ({ infoEmpresa, onConfig, dictionary }: PagosSectionProps) => {
  const theme = useTheme()
  const keysDict = dictionary?.Empresa?.KeysEmpresa || {}

  const isCashPaymentEnabled = isCashPaymentFlagEnabled(infoEmpresa)

  /// Filtra las integraciones que tienen llaves válidas o Merchant ID en el servidor.
  const activeIntegrations = integrations.filter(int => {
    if (int.name === 'Pago Efectivo') {
      return isCashPaymentEnabled
    }

    const val1 = infoEmpresa[int.clientKey as keyof AddGeneralsData]
    const val2 = infoEmpresa[int.supplierKey as keyof AddGeneralsData]
    const val3 = int.extraKey ? infoEmpresa[int.extraKey as keyof AddGeneralsData] : null

    return (
      (typeof val1 === 'string' && val1.trim() !== '') ||
      (typeof val2 === 'string' && val2.trim() !== '') ||
      (typeof val3 === 'string' && val3.trim() !== '')
    )
  })

  if (activeIntegrations.length === 0) {
    return (
      <Box
        sx={{
          p: 10,
          textAlign: 'center',
          backgroundColor: theme.palette.action.hover,
          borderRadius: '16px',
          border: `2px dashed ${theme.palette.divider}`
        }}
      >
        <Typography variant='h6' color='textSecondary'>
          {keysDict.noIntegrationsPayment || 'No hay integraciones de pago activas'}
        </Typography>
        <Typography variant='body2' color='textSecondary'>
          {keysDict.clickToAdd || 'Haz clic en "Agregar" para configurar una nueva.'}
        </Typography>
      </Box>
    )
  }

  return (
    <Grid container spacing={6}>
      {activeIntegrations.map(int => (
        <Grid item xs={12} sm={6} md={4} key={int.name}>
          <Card
            sx={{
              height: '100%',
              borderRadius: '12px',
              boxShadow: theme.shadows[1],
              transition: 'transform 0.2s',
              backgroundColor: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              '&:hover': { transform: 'translateY(-4px)', borderColor: theme.palette.primary.main }
            }}
          >
            <CardContent sx={{ p: 6, display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                {int.logo ? (
                  <img src={int.logo} alt={int.name} style={{ height: 40, maxWidth: 120, objectFit: 'contain' }} />
                ) : (
                  <Typography variant='h5' sx={{ fontWeight: 800, color: theme.palette.primary.main }}>
                    {int.name}
                  </Typography>
                )}
                <Chip
                  label={keysDict.active || 'Activo'}
                  size='small'
                  sx={{
                    backgroundColor: theme.palette.success.lightOpacity,
                    color: theme.palette.success.main,
                    fontWeight: 600,
                    fontSize: '0.75rem'
                  }}
                />
              </Box>

              <Typography variant='h6' sx={{ fontWeight: 700, mb: 2, color: theme.palette.text.primary }}>
                {int.name}
              </Typography>

              <Typography
                variant='body2'
                sx={{ color: theme.palette.text.secondary, mb: 6, flexGrow: 1, lineHeight: 1.6 }}
              >
                {int.description}
              </Typography>

              <Button
                variant='contained'
                size='medium'
                endIcon={<i className='tabler-settings' />}
                onClick={() => onConfig(int.name)}
                sx={{
                  alignSelf: 'flex-start',
                  borderRadius: '8px',
                  textTransform: 'none',
                  backgroundColor: theme.palette.primary.lightOpacity,
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                  boxShadow: 'none',
                  '&:hover': { backgroundColor: theme.palette.primary.mainOpacity, boxShadow: 'none' }
                }}
              >
                {keysDict.configure || 'Configurar'}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

export default PagosSection
