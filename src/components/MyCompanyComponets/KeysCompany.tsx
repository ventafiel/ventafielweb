'use client'
import { useEffect, useState } from 'react'
import { GetInfoKeys, CreateNewKeyCompany } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CardContent, Card, Grid, CardHeader, Button } from '@mui/material'
import classNames from 'classnames'
import CustomTextField from '@/@core/components/mui/TextField'
import { usePathname } from 'next/navigation'
import { VerficacionFuntions } from '@/components/utils/VerficacionFuntions'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'

type AddGeneralsData = {
  UberClientKey: string
  UberSupplierKey: string
  CardNetClientKey: string
  CardNeSupplierlientKey: string
  PayPalClientKey: string
  PayPalSupplierKey: string
  EmpresaId: number
}

const KeysCompany = ({ params }: { params: any }) => {
  const pathname = usePathname()
  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const initialData: AddGeneralsData = {
    UberClientKey: '',
    UberSupplierKey: '',
    CardNetClientKey: '',
    CardNeSupplierlientKey: '',
    PayPalClientKey: '',
    PayPalSupplierKey: '',
    EmpresaId: valor.empresaId
  }

  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialData)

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
          CardNetClientKey: fetchedData.CardNetClientKey || '',
          CardNeSupplierlientKey: fetchedData.CardNeSupplierlientKey || '',
          PayPalClientKey: fetchedData.PayPalClientKey || '',
          PayPalSupplierKey: fetchedData.PayPalSupplierKey || '',
          EmpresaId: valor.empresaId
        })
      }
    }
  }, [DataRequest.data])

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
      <Grid container spacing={{ xs: 1, md: 6 }} className='step-10'>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Uber Key' className='pbe-0' />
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
            <CardHeader title='CardNet Key' className='pbe-0' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label='CardNet Client Key'
                    variant='outlined'
                    value={infoEmpresa.CardNetClientKey}
                    onChange={e => handleInputChange('CardNetClientKey', e.target.value)}
                  />
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label='CardNet Supplier Key'
                    variant='outlined'
                    value={infoEmpresa.CardNeSupplierlientKey}
                    onChange={e => handleInputChange('CardNeSupplierlientKey', e.target.value)}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='PayPal Key' className='pbe-0' />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label='PayPal Client Key'
                    variant='outlined'
                    value={infoEmpresa.PayPalClientKey}
                    onChange={e => handleInputChange('PayPalClientKey', e.target.value)}
                  />
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label='PayPal Supplier Key'
                    variant='outlined'
                    value={infoEmpresa.PayPalSupplierKey}
                    onChange={e => handleInputChange('PayPalSupplierKey', e.target.value)}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          <br />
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
      </Grid>
    </>
  )
}

export default KeysCompany
