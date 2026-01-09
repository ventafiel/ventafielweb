'use client'
import { useEffect, useState } from 'react'
import { GetInfoKeys, CreateNewKeyCompany, ActivatePaymentMethod } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { Grid, Button, Tabs, Tab, Box } from '@mui/material'
import classNames from 'classnames'
import { usePathname } from 'next/navigation'
import { VerficacionFuntions } from '@/components/utils/VerficacionFuntions'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'
import type {AddGeneralsData} from '@/types/apps/MiEmpresa/KeysType'
import { initialData } from '@/types/apps/MiEmpresa/KeysType'
import EntregaSection from './EntregaSection'
import PagosSection from './PagosSection'


const KeysCompany = ({ params }: { params: any }) => {
  const pathname = usePathname()
  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos
  const valor = JSON.parse(localStorage.getItem('Values')!)

  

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
          CardNetSupplierKey: fetchedData.CardNetSupplierKey || '',
          FidelizacionClientKey: fetchedData.FidelizacionClientKey || '',
          FidelizacionSupplierKey: fetchedData.FidelizacionSupplierKey || '',
          FirebaseServerKey: fetchedData.FirebaseServerKey || '',
          FirebaseClientKey: fetchedData.FirebaseClientKey || '',
          AppServerKey: fetchedData.AppServerKey || '',
          AppClientKey: fetchedData.AppClientKey || '',
          PayPalClientKey: fetchedData.PayPalClientKey || '', 
          PayPalSupplierKey: fetchedData.PayPalSupplierKey || '',
          StripeClientKey: fetchedData.StripeClientKey || '',
          MagyPagoSupplierKey: fetchedData.MagyPagoSupplierKey || '',    
          MagyPagoClientKey: fetchedData.MagyPagoClientKey || '',
          CarnetClientKey: fetchedData.CarnetClientKey || '',
          CarnetSupplierKey: fetchedData.CarnetSupplierKey || '',
          AzulMerchantId: fetchedData.AzulMerchantId || '',
          AzulAuth1: fetchedData.AzulAuth1 || '',
          AzulAuth2: fetchedData.AzulAuth2 || '',
          StriperClientKey: fetchedData.StriperClientKey || '',
          StriperSupplierKey: fetchedData.StriperSupplierKey || '',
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
          ActivePaymentMethod:fetchedData.ActivePaymentMethod || '',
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

  const handleTogglePaymentMethod = async (methodName: string, isActivating: boolean) => {
    const newMethod = isActivating ? methodName : ''

    try {
      const response = await ActivatePaymentMethod(valor.empresaId, newMethod)

      setinfoEmpresa(prevState => ({
        ...prevState,
        ActivePaymentMethod: newMethod
      }))

      setAlert({ message: response, severity: 'success' })
    } catch (error) {
      setAlert({ message: 'Error al cambiar método de pago debes guardar una key ', severity: 'error' })
    }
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

  // Secciones movidas a componentes separados

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return <EntregaSection infoEmpresa={infoEmpresa} onChange={handleInputChange} />
      case 1:
        return <PagosSection infoEmpresa={infoEmpresa} onChange={handleInputChange} onTogglePayment={handleTogglePaymentMethod} />
      default:
        return <EntregaSection infoEmpresa={infoEmpresa} onChange={handleInputChange} />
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
        <Box sx={{ mb: 3 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            aria-label="integration tabs"
            variant="scrollable"
            scrollButtons="auto"
            sx={{
                  '& .MuiTabs-flexContainer': {
                    gap: 0, // pegados
                  },
                  '& .MuiTab-root': {
                    minHeight: 32,
                    textTransform: 'none',
                    fontWeight: 500,
                    fontSize: '14px',
                    padding: '4px 16px',
                    color: '#666',
                    backgroundColor: '#bdbdbd', // gris inactivo
                    minWidth: 'unset',
                    borderRadius: 0, // por defecto sin radio
                    '&:first-of-type': {
                      borderTopLeftRadius: '6px',
                      borderBottomLeftRadius: '6px',
                    },
                    '&:last-of-type': {
                      borderTopRightRadius: '6px',
                      borderBottomRightRadius: '6px',
                    },
                    '&.Mui-selected': {
                      backgroundColor: '#2979ff', // azul activo
                      color: '#fff',
                    },
                    '&:hover': {
                      backgroundColor: '#9e9e9e',
                      color: '#fff',
                    },
                  },
                  '& .MuiTabs-indicator': {
                    display: 'none',
                  },
                }}
          >
            <Tab label="Entrega" />
            <Tab label="Pagos" />
          </Tabs>
        </Box>
        
        <Box 
          className='step-10'
          sx={{
            border: '1px solid #e0e0e0',
            borderRadius: '0 8px 8px 8px',
            backgroundColor: '#fff',
            padding: 3,
            marginTop: '-1px',
          }}
        >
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
