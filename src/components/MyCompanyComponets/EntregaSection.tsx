"use client"
import { Grid, Card, CardHeader, CardContent } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import type { AddGeneralsData } from '@/types/apps/MiEmpresa/KeysType'

type EntregaSectionProps = {
  infoEmpresa: AddGeneralsData
  onChange: (field: keyof AddGeneralsData, value: any) => void
}

const EntregaSection = ({ infoEmpresa, onChange }: EntregaSectionProps) => (
  <Grid container spacing={{ xs: 1, md: 6 }}>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://upload.wikimedia.org/wikipedia/commons/c/cc/Uber_logo_2018.png" alt="Uber" style={{ height: 32 }} />}
          className='pbe-0'
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Conecta con Uber para gestionar entregas rápidas y confiables en tu ciudad.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Uber Client Key'
                variant='outlined'
                value={infoEmpresa.UberClientKey}
                onChange={e => onChange('UberClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Uber Supplier Key'
                variant='outlined'
                value={infoEmpresa.UberSupplierKey}
                onChange={e => onChange('UberSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://greatplacetoworkcarca.com/wp-content/uploads/2023/10/Logo_PedidosYa-El-Salvador.png" alt="PedidosYa" style={{ height: 50 }} />}
          className='pbe-0'
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Integra PedidosYa y automatiza tus envíos a través de su red de repartidores.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Pedidos Ya Client Key'
                variant='outlined'
                value={infoEmpresa.PedidosYaClientKey}
                onChange={e => onChange('PedidosYaClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Pedidos Ya Supplier Key'
                variant='outlined'
                value={infoEmpresa.PedidosYaSupplierKey}
                onChange={e => onChange('PedidosYaSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://speedy.do/wp-content/uploads/2024/03/ORIGINAL-VERTICAL-SPEEDY-SIN-TAG.png" alt="Speedy" style={{ height: 48 }} />}
          className='pbe-0'
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Utiliza Speedy para envíos rápidos y eficientes en tu área.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Speedy Client Key'
                variant='outlined'
                value={infoEmpresa.SpeedyClientKey}
                onChange={e => onChange('SpeedyClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Speedy Supplier Key'
                variant='outlined'
                value={infoEmpresa.SpeedySupplierKey}
                onChange={e => onChange('SpeedySupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4p5i9PXNk6nGDgtD9vBJFVoBXFzijvR0VXQ&s" alt="Mandao" style={{ height: 70 }} />}
          className='pbe-0'
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Gestiona tus entregas locales con Mandao de forma sencilla y segura.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Mandao Client Key'
                variant='outlined'
                value={infoEmpresa.MandaoClientKey}
                onChange={e => onChange('MandaoClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Mandao Supplier Key'
                variant='outlined'
                value={infoEmpresa.MandaoSupplierKey}
                onChange={e => onChange('MandaoSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://www.vectorlogo.zone/logos/fedex/fedex-ar21.svg" alt="Fedex" style={{ height: 48 }} />}
          className='pbe-0'
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Realiza envíos nacionales e internacionales con la red de Fedex.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Fedex Client Key'
                variant='outlined'
                value={infoEmpresa.FedexClientKey}
                onChange={e => onChange('FedexClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='Fedex Supplier Key'
                variant='outlined'
                value={infoEmpresa.FedexSupplierKey}
                onChange={e => onChange('FedexSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://www.vectorlogo.zone/logos/ups/ups-ar21.svg" alt="UPS" style={{ height: 48 }} />}
          className='pbe-0'
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>Confía en UPS para tus envíos y logística empresarial.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='UPS Client Key'
                variant='outlined'
                value={infoEmpresa.UPSClientKey}
                onChange={e => onChange('UPSClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='UPS Supplier Key'
                variant='outlined'
                value={infoEmpresa.UPSSupplierKey}
                onChange={e => onChange('UPSSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
    <Grid item xs={12}>
      <Card>
        <CardHeader
          title={<img src="https://upload.wikimedia.org/wikipedia/commons/3/31/Dhl-logo.svg" alt="DHL" style={{ height: 32 }} />}
          className='pbe-0'
        />
        <div style={{marginLeft: 16, marginTop: 4, marginBottom: 4}}>DHL te conecta con el mundo a través de su red global de envíos.</div>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='DHL Client Key'
                variant='outlined'
                value={infoEmpresa.DHLClientKey}
                onChange={e => onChange('DHLClientKey', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={6} md={4} lg={3}>
              <CustomTextField
                fullWidth
                label='DHL Supplier Key'
                variant='outlined'
                value={infoEmpresa.DHLSupplierKey}
                onChange={e => onChange('DHLSupplierKey', e.target.value)}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
)

export default EntregaSection
