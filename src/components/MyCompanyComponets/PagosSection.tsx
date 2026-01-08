"use client"
import { Grid, Card, CardHeader, CardContent, Switch, FormControlLabel } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import type { AddGeneralsData } from '@/types/apps/MiEmpresa/KeysType'

type PagosSectionProps = {
  infoEmpresa: AddGeneralsData
  onChange: (field: keyof AddGeneralsData, value: any) => void
  onTogglePayment: (methodName: string, isActivating: boolean) => void
}

const PagosSection = ({ infoEmpresa, onChange, onTogglePayment }: PagosSectionProps) => (
  <Grid container spacing={{ xs: 1, md: 6 }}>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://www.paypalobjects.com/webstatic/mktg/Logo/pp-logo-200px.png" alt="PayPal" style={{ height: 48 }} />}
          className='pbe-0'
          action={
            <FormControlLabel
              control={
                <Switch
                  checked={infoEmpresa.ActivePaymentMethod === 'PayPal'}
                  disabled={!infoEmpresa.PayPalClientKey || !infoEmpresa.PayPalSupplierKey}
                  onChange={(e) => onTogglePayment('PayPal', e.target.checked)}
                />
              }
              label={infoEmpresa.ActivePaymentMethod === 'PayPal' ? 'Activo' : 'Inactivo'}
              labelPlacement="start"
            />
          }
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Integra PayPal para aceptar pagos internacionales de forma segura y confiable.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='PayPal Client Key'
                variant='outlined'
                value={infoEmpresa.PayPalClientKey}
                onChange={e => onChange('PayPalClientKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'PayPal' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='PayPal Supplier Key'
                variant='outlined'
                value={infoEmpresa.PayPalSupplierKey}
                onChange={e => onChange('PayPalSupplierKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'PayPal' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://gcs-international.com/wp-content/uploads/2017/06/Cardnet-Web.png" alt="Cardnet" style={{ height: 45 }} />}
          className='pbe-0'
          action={
            <FormControlLabel
              control={
                <Switch
                  checked={infoEmpresa.ActivePaymentMethod === 'Cardnet'}
                  disabled={!infoEmpresa.CardNetClientKey || !infoEmpresa.CardNetSupplierKey}
                  onChange={(e) => onTogglePayment('Cardnet', e.target.checked)}
                />
              }
              label={infoEmpresa.ActivePaymentMethod === 'Cardnet' ? 'Activo' : 'Inactivo'}
              labelPlacement="start"
            />
          }
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Activa CARDNET para aceptar pagos con tarjetas de credito y debito en Republica Dominicana</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Cardnet Client Key'
                variant='outlined'
                value={infoEmpresa.CardNetClientKey}
                onChange={e => onChange('CardNetClientKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'Cardnet' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Carnet Supplier Key'
                variant='outlined'
                value={infoEmpresa.CardNetSupplierKey}
                onChange={e => onChange('CardNetSupplierKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'Cardnet' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://www.azul.com.do/SiteCollectionImages/og/400x400.jpg" alt="AZUL" style={{ height: 45 }} />}
          className='pbe-0'
          action={
            <FormControlLabel
              control={
                <Switch
                  checked={infoEmpresa.ActivePaymentMethod === 'AZUL'}
                  disabled={!infoEmpresa.AzulMerchantId || !infoEmpresa.AzulAuth1 || !infoEmpresa.AzulAuth2}
                  onChange={(e) => onTogglePayment('AZUL', e.target.checked)}
                />
              }
              label={infoEmpresa.ActivePaymentMethod === 'AZUL' ? 'Activo' : 'Inactivo'}
              labelPlacement="start"
            />
          }
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Integra AZUL y recine pagos en linea directamente en tu cuenta bancaria local</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='AZUL Merchant ID'
                variant='outlined'
                value={infoEmpresa.AzulMerchantId}
                onChange={e => onChange('AzulMerchantId', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'AZUL' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='AZUL Auth1'
                variant='outlined'
                value={infoEmpresa.AzulAuth1}
                onChange={e => onChange('AzulAuth1', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'AZUL' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='AZUL Auth2'
                variant='outlined'
                value={infoEmpresa.AzulAuth2}
                onChange={e => onChange('AzulAuth2', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'AZUL' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://ispgestion.com/wp-content/uploads/2021/07/1200px-Stripe_Logo_revised_2016.svg_-300x143.png" alt="striper" style={{ height: 45 }} />}
          className='pbe-0'
          action={
            <FormControlLabel
              control={
                <Switch
                  checked={infoEmpresa.ActivePaymentMethod === 'Stripe'}
                  disabled={!infoEmpresa.StriperClientKey || !infoEmpresa.StriperSupplierKey}
                  onChange={(e) => onTogglePayment('Stripe', e.target.checked)}
                />
              }
              label={infoEmpresa.ActivePaymentMethod === 'Stripe' ? 'Activo' : 'Inactivo'}
              labelPlacement="start"
            />
          }
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Usa Striper para habilitar pagos internacionales y suscriciones automatizadas</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Striper Client Key'
                variant='outlined'
                value={infoEmpresa.StriperClientKey}
                onChange={e => onChange('StriperClientKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'Stripe' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Striper Supplier Key'
                variant='outlined'
                value={infoEmpresa.StriperSupplierKey}
                onChange={e => onChange('StriperSupplierKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'Stripe' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12}>
      <Card>
        <CardHeader
          title='MAGYPAGO'
          className='pbe-0'
          action={
            <FormControlLabel
              control={
                <Switch
                  checked={infoEmpresa.ActivePaymentMethod === 'MagyPago'}
                  disabled={!infoEmpresa.MagyPagoClientKey || !infoEmpresa.MagyPagoSupplierKey}
                  onChange={(e) => onTogglePayment('MagyPago', e.target.checked)}
                />
              }
              label={infoEmpresa.ActivePaymentMethod === 'MagyPago' ? 'Activo' : 'Inactivo'}
              labelPlacement="start"
            />
          }
        />
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='MagyPago Client Key'
                variant='outlined'
                value={infoEmpresa.MagyPagoClientKey}
                onChange={e => onChange('MagyPagoClientKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'MagyPago' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='MagyPago Supplier Key'
                variant='outlined'
                value={infoEmpresa.MagyPagoSupplierKey}
                onChange={e => onChange('MagyPagoSupplierKey', e.target.value)}
                disabled={infoEmpresa.ActivePaymentMethod !== 'MagyPago' && infoEmpresa.ActivePaymentMethod !== ''}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
)

export default PagosSection
