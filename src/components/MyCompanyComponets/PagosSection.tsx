"use client"
import { Grid, Card, CardHeader, CardContent } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import type { AddGeneralsData } from '@/types/apps/MiEmpresa/KeysType'

type PagosSectionProps = {
  infoEmpresa: AddGeneralsData
  onChange: (field: keyof AddGeneralsData, value: any) => void
}

const PagosSection = ({ infoEmpresa, onChange }: PagosSectionProps) => (
  <Grid container spacing={{ xs: 1, md: 6 }}>
    <Grid item xs={12}>
      <Card>
        <CardHeader 
          title={<img src="https://www.paypalobjects.com/webstatic/mktg/Logo/pp-logo-200px.png" alt="PayPal" style={{ height: 48 }} />}
          className='pbe-0' 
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
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='PayPal Supplier Key'
                variant='outlined'
                value={infoEmpresa.PayPalSupplierKey}
                onChange={e => onChange('PayPalSupplierKey', e.target.value)}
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
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Activa CARDNET para aceptar pagos con tarjetas de credito y debito en Republica Dominicana</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Cardnet Client Key'
                variant='outlined'
                value={infoEmpresa.CarnetClientKey}
                onChange={e => onChange('CarnetClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Carnet Supplier Key'
                variant='outlined'
                value={infoEmpresa.CarnetSupplierKey}
                onChange={e => onChange('CarnetSupplierKey', e.target.value)}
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
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Integra AZUL y recine pagos en linea directamente en tu cuenta bancaria local</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='AZUL Client Key'
                variant='outlined'
                value={infoEmpresa.AzulClientKey}
                onChange={e => onChange('AzulClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='AZUL Supplier Key'
                variant='outlined'
                value={infoEmpresa.AzulSupplierKey}
                onChange={e => onChange('AzulSupplierKey', e.target.value)}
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
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Striper Supplier Key'
                variant='outlined'
                value={infoEmpresa.StriperSupplierKey}
                onChange={e => onChange('StriperSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12}>
      <Card>
        <CardHeader title='MAGYPAGO' className='pbe-0' />
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='MagyPago Client Key'
                variant='outlined'
                value={infoEmpresa.MagyPagoClientKey}
                onChange={e => onChange('MagyPagoClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='MagyPago Supplier Key'
                variant='outlined'
                value={infoEmpresa.MagyPagoSupplierKey}
                onChange={e => onChange('MagyPagoSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
)

export default PagosSection
