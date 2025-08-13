'use client'
import { useEffect, useState } from 'react'
import { GetInfoKeys, CreateNewKeyCompany } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CardContent, Card, Grid, CardHeader, Button, Tabs, Tab, Box } from '@mui/material'
import classNames from 'classnames'
import CustomTextField from '@/@core/components/mui/TextField'
import { usePathname } from 'next/navigation'
import { VerficacionFuntions } from '@/components/utils/VerficacionFuntions'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'

type AddGeneralsData = {
  UberClientKey: string
  UberSupplierKey: string
  OneSignalAppId: string
  AppSupplierKey: string
  FidelizacionSupplierKey: string
  FidelizacionClientKey: string
  FirebaseServerKey: string
  FirebaseClientKey: string
  AppServerKey: string
  AppClientKey: string
  CardNetClientKey: string
  CardNeSupplierlientKey: string
  PayPalClientKey: string
  PayPalSupplierKey: string
  CarnetClientKey: string
  CarnetSupplierKey: string
  AzulClientKey: string
  AzulSupplierKey: string
  StriperClientKey: string
  StriperSupplierKey: string
  MagyPagoClientKey: string
  MagyPagoSupplierKey: string
  PedidosYaClientKey: string
  PedidosYaSupplierKey: string
  SpeedyClientKey: string
  SpeedySupplierKey: string
  MandaoClientKey: string
  MandaoSupplierKey: string
  FedexClientKey: string
  FedexSupplierKey: string
  UPSClientKey: string
  UPSSupplierKey: string
  DHLClientKey: string
  DHLSupplierKey: string
  EmpresaId: number
}

const KeysCompany = ({ params }: { params: any }) => {
  const pathname = usePathname()
  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const initialData: AddGeneralsData = {
    UberClientKey: '',
    UberSupplierKey: '',
    FidelizacionSupplierKey: '',
    FidelizacionClientKey: '',
    CardNetClientKey: '',
    CardNeSupplierlientKey: '',
    PayPalClientKey: '', 
    PayPalSupplierKey: '',
    CarnetClientKey: '',
    CarnetSupplierKey: '',
    FirebaseServerKey: '',
    FirebaseClientKey: '',
    OneSignalAppId: '',
    AppSupplierKey: '',
    AppServerKey: '',
    AppClientKey: '',
    AzulClientKey: '',
    AzulSupplierKey: '',
    StriperClientKey: '',
    StriperSupplierKey: '',
    MagyPagoClientKey: '',
    MagyPagoSupplierKey: '',
    PedidosYaClientKey: '',
    PedidosYaSupplierKey: '',
    SpeedyClientKey: '',
    SpeedySupplierKey: '',
    MandaoClientKey: '',
    MandaoSupplierKey: '',
    FedexClientKey: '',
    FedexSupplierKey: '',
    UPSClientKey: '',
    UPSSupplierKey: '',
    DHLClientKey: '',
    DHLSupplierKey: '',
    EmpresaId: valor.empresaId
  }

  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialData)
  const [activeTab, setActiveTab] = useState(0)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const DataRequest = UseFidelizacionHook(GetInfoKeys, valor.empresaId)

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      const fetchedData = DataRequest.data[0] as AddGeneralsData

      // Validamos que todos los campos existan antes de hacer el setState

      if (fetchedData) {
        setinfoEmpresa({
          UberClientKey: fetchedData.UberClientKey || '',
          UberSupplierKey: fetchedData.UberSupplierKey || '',
          OneSignalAppId: fetchedData.OneSignalAppId || '',
          AppSupplierKey: fetchedData.AppSupplierKey || '',
          CardNetClientKey: fetchedData.CardNetClientKey || '',
          CardNeSupplierlientKey: fetchedData.CardNeSupplierlientKey || '',
          FidelizacionClientKey: fetchedData.FidelizacionClientKey || '',
          FidelizacionSupplierKey: fetchedData.FidelizacionSupplierKey || '',
          FirebaseServerKey: fetchedData.FirebaseServerKey || '',
          FirebaseClientKey: fetchedData.FirebaseClientKey || '',
          AppServerKey: fetchedData.AppServerKey || '',
          AppClientKey: fetchedData.AppClientKey || '',
          PayPalClientKey: '', 
          PayPalSupplierKey: '',
          CarnetClientKey: fetchedData.CarnetClientKey || '',
          CarnetSupplierKey: fetchedData.CarnetSupplierKey || '',
          AzulClientKey: fetchedData.AzulClientKey || '',
          AzulSupplierKey: fetchedData.AzulSupplierKey || '',
          StriperClientKey: fetchedData.StriperClientKey || '',
          StriperSupplierKey: fetchedData.StriperSupplierKey || '',
          MagyPagoClientKey: fetchedData.MagyPagoClientKey || '',
          MagyPagoSupplierKey: fetchedData.MagyPagoSupplierKey || '',
          PedidosYaClientKey: fetchedData.PedidosYaClientKey || '',
          PedidosYaSupplierKey: fetchedData.PedidosYaSupplierKey || '',
          SpeedyClientKey: fetchedData.SpeedyClientKey || '',
          SpeedySupplierKey: fetchedData.SpeedySupplierKey || '',
          MandaoClientKey: fetchedData.MandaoClientKey || '',
          MandaoSupplierKey: fetchedData.MandaoSupplierKey || '',
          FedexClientKey: fetchedData.FedexClientKey || '',
          FedexSupplierKey: fetchedData.FedexSupplierKey || '',
          UPSClientKey: fetchedData.UPSClientKey || '',
          UPSSupplierKey: fetchedData.UPSSupplierKey || '',
          DHLClientKey: fetchedData.DHLClientKey || '',
          DHLSupplierKey: fetchedData.DHLSupplierKey || '',
          EmpresaId: valor.empresaId
        })
      }
    }
  }, [DataRequest.data, valor.empresaId])

  const handleInputChange = (field: keyof AddGeneralsData, value: any) => {
    setinfoEmpresa(prevState => ({
      ...prevState,
      [field]: value
    }))
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  useEffect(() => {
    console.log(infoEmpresa, 'infoEmpresa')
  }, [infoEmpresa])

  const handleTabChange = (event: any, newValue: number) => {
    setActiveTab(newValue)
  }

  // Componente para la sección de Entrega
  const EntregaSection = () => (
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
                  onChange={e => handleInputChange('UberClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='Uber Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.UberSupplierKey}
                  onChange={e => handleInputChange('UberSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('PedidosYaClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='Pedidos Ya Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.PedidosYaSupplierKey}
                  onChange={e => handleInputChange('PedidosYaSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('SpeedyClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='Speedy Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.SpeedySupplierKey}
                  onChange={e => handleInputChange('SpeedySupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('MandaoClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='Mandao Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.MandaoSupplierKey}
                  onChange={e => handleInputChange('MandaoSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('FedexClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='Fedex Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.FedexSupplierKey}
                  onChange={e => handleInputChange('FedexSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('UPSClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='UPS Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.UPSSupplierKey}
                  onChange={e => handleInputChange('UPSSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('DHLClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='DHL Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.DHLSupplierKey}
                  onChange={e => handleInputChange('DHLSupplierKey', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )

  const PagosSection = () => (
    <Grid container spacing={{ xs: 1, md: 6 }}>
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
                  onChange={e => handleInputChange('CarnetClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='Carnet Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.CarnetSupplierKey}
                  onChange={e => handleInputChange('CarnetSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('AzulClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='AZUL Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.AzulSupplierKey}
                  onChange={e => handleInputChange('AzulSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('StriperClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='Striper Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.StriperSupplierKey}
                  onChange={e => handleInputChange('StriperSupplierKey', e.target.value)}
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
                  onChange={e => handleInputChange('MagyPagoClientKey', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={4} lg={3}>
                <CustomTextField
                  fullWidth
                  label='MagyPago Supplier Key'
                  variant='outlined'
                  value={infoEmpresa.MagyPagoSupplierKey}
                  onChange={e => handleInputChange('MagyPagoSupplierKey', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return <EntregaSection />
      case 1:
        return <PagosSection />
      default:
        return <EntregaSection />
    }
  }

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      
      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            aria-label="integration tabs"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Entrega" />
            <Tab label="Pagos" />

          </Tabs>
        </Box>
        
        <Box className='step-10'>
          {renderTabContent()}
          
          <Grid container spacing={3} sx={{ mt: 3 }}>
            <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'right', gap: 3 }}>
              <Button
                size='large'
                variant='contained'
                className={classNames('min-is-[200px]')}
                disabled={VerficacionFuntions(String(pathname.substring(3)), 'LkConfirmar', modulos)}
                onClick={() => {
                  CreateNewKeyCompany(infoEmpresa).then(resp => {
                    setAlert({ message: resp, severity: 'success' })
                  })
                }}
              >
                {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.BotonAceptar}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </>
  )
}

export default KeysCompany
