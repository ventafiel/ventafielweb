"use client"
import { Grid, Card, CardContent, Button, Box, Typography, Chip } from '@mui/material'
import type { AddGeneralsData } from '@/types/apps/MiEmpresa/KeysType'

type PagosSectionProps = {
  infoEmpresa: AddGeneralsData
  onConfig: (integration: string) => void
  onTogglePayment?: (methodName: string, isActivating: boolean) => void
}

import { paymentIntegrations as integrations } from '@/data/integrationsData'

/// Componente que renderiza las integraciones de pago activas.
const PagosSection = ({ infoEmpresa, onConfig }: PagosSectionProps) => {
  /// Filtra las integraciones que tienen llaves válidas o Merchant ID en el servidor.
  const activeIntegrations = integrations.filter(int => {
    const val1 = infoEmpresa[int.clientKey as keyof AddGeneralsData]
    const val2 = infoEmpresa[int.supplierKey as keyof AddGeneralsData]
    const val3 = int.extraKey ? infoEmpresa[int.extraKey as keyof AddGeneralsData] : null
    
    return (typeof val1 === 'string' && val1.trim() !== '') || 
           (typeof val2 === 'string' && val2.trim() !== '') ||
           (typeof val3 === 'string' && val3.trim() !== '')
  })

  if (activeIntegrations.length === 0) {
    return (
      <Box sx={{ p: 10, textAlign: 'center', backgroundColor: '#f9fafb', borderRadius: '16px', border: '2px dashed #e5e7eb' }}>
        <Typography variant="h6" color="textSecondary">No hay integraciones de pago activas</Typography>
        <Typography variant="body2" color="textSecondary">Haz clic en &quot;Agregar&quot; para configurar una nueva.</Typography>
      </Box>
    )
  }

  return (
    <Grid container spacing={6}>
      {activeIntegrations.map((int) => (
        <Grid item xs={12} sm={6} md={4} key={int.name}>
          <Card sx={{ 
            height: '100%', 
            borderRadius: '5px', 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            transition: 'transform 0.2s',
            '&:hover': { transform: 'translateY(-4px)' }
          }}>
            <CardContent sx={{ p: 6, display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                {int.logo ? (
                  <img src={int.logo} alt={int.name} style={{ height: 40, maxWidth: 120, objectFit: 'contain' }} />
                ) : (
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#4c6ef5' }}>{int.name}</Typography>
                )}
                <Chip 
                  label="Activo" 
                  size="small" 
                  sx={{ 
                    backgroundColor: infoEmpresa.ActivePaymentMethod === int.name ? '#dcfce7' : '#dcfce7', 
                    color: infoEmpresa.ActivePaymentMethod === int.name ? '#166534' : '#28c76f', 
                    fontWeight: 600, 
                    fontSize: '0.75rem' 
                  }} 
                />
              </Box>
              
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1f2937' }}>
                {int.name}
              </Typography>
              
              <Typography variant="body2" sx={{ color: '#6b7280', mb: 6, flexGrow: 1, lineHeight: 1.6 }}>
                {int.description}
              </Typography>
              
              <Button
                variant="outlined"
                size="medium"
                endIcon={<i className='tabler-settings' />}
                onClick={() => onConfig(int.name)}
                sx={{
                  alignSelf: 'flex-start',
                  borderRadius: '5px',
                  textTransform: 'none',
                  borderColor: '#e5e7eb',
                  color: '#4c6ef5',
                  backgroundColor: '#e0e7ff',
                  '&:hover': { backgroundColor: '#eff2ff', borderColor: '#4c6ef5' }
                }}
              >
                Configurar
              </Button>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

export default PagosSection
