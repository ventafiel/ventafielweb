'use client'

/* eslint-disable lines-around-comment */
import { useEffect, useState } from 'react'
import {
  GetInfoKeys,
  CreateNewKeyCompany,
  ActivatePaymentMethod,
  UpdateSpeedyStatus
} from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {
  Button,
  Box,
  Alert,
  Drawer,
  Typography,
  IconButton,
  Card,
  CardContent,
  Chip,
  Checkbox,
  FormControlLabel,
  Grid,
  Switch,
  useTheme
} from '@mui/material'
import type { AddGeneralsData } from '@/types/apps/MiEmpresa/KeysType'
import { initialData } from '@/types/apps/MiEmpresa/KeysType'
import EntregaSection from './EntregaSection'
import PagosSection from './PagosSection'
import CustomTextField from '@core/components/mui/TextField'
import { deliveryIntegrations, paymentIntegrations } from '@/data/integrationsData'
import { TraduccionPages } from '@/utils/TraduccionPages'

const normalizeBooleanFlag = (value: any) => {
  return value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true'
}

const isCashPaymentFlagEnabled = (data: any) => {
  if (data?.Efectivo !== undefined && data?.Efectivo !== null) return normalizeBooleanFlag(data.Efectivo)
  if (data?.efectivo !== undefined && data?.efectivo !== null) return normalizeBooleanFlag(data.efectivo)


  return false
}

const normalizeCashPaymentData = (data: any): AddGeneralsData => {
  const normalizedData = { ...data }

  delete normalizedData.Efectivo
  delete normalizedData.efectivo


  return {
    ...normalizedData,
    Efectivo: isCashPaymentFlagEnabled(data),

  } as AddGeneralsData
}

const setCashPaymentState = (data: AddGeneralsData, enabled: boolean): AddGeneralsData => ({
  ...normalizeCashPaymentData(data),
  Efectivo: enabled,
})

const normalizeKeysData = (data: any): AddGeneralsData => ({
  ...initialData,
  ...data,
  SpeedyClientKey: data?.SpeedyClientKey ?? data?.speedyClientKey ?? '',
  SpeedySupplierKey: data?.SpeedySupplierKey ?? data?.speedySupplierKey ?? '',
  SpeedyIsActive: normalizeBooleanFlag(data?.SpeedyIsActive ?? data?.speedyIsActive),
  ActivePaymentMethod: data?.ActivePaymentMethod ?? data?.activePaymentMethod ?? ''
})

const KeysCompany = ({ params }: { params?: any }) => {
  const theme = useTheme()
  const dictionary = TraduccionPages(params) as any
  const keysDict = dictionary?.Empresa?.KeysEmpresa || {}
  const cashPaymentMethodName = 'Pago Efectivo'

  /// El parámetro 'params' se recibe desde el componente padre, aunque la lógica principal
  /// consume los datos desde localStorage y hooks específicos.
  console.log('KeysCompany params:', params)

  /// Estado que almacena la información de la empresa (Id, nombre, etc.) desde localStorage.
  const [valor, setValor] = useState<any>(null)

  /// Datos de integraciones persistidos en el servidor.
  /// Es la fuente de verdad para mostrar el estado "Activo".
  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialData)

  /// Estado temporal utilizado dentro del Drawer para edición.
  /// Permite realizar cambios sin afectar la pantalla principal hasta que se pulse "Guardar".
  const [tempKeys, setTempKeys] = useState<AddGeneralsData>(initialData)

  /// Control de pestañas (0: Envíos, 1: Pagos).
  const [activeTab, setActiveTab] = useState(0)

  /// Manejo de notificaciones/alertas visuales.
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  /// Control de visibilidad del Drawer lateral derecho.
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  /// Integración actualmente seleccionada para configurar/añadir.
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null)
  const [cashPaymentOverride, setCashPaymentOverride] = useState<boolean | null>(null)
  const [isUpdatingSpeedy, setIsUpdatingSpeedy] = useState(false)
  const [isSavingKeys, setIsSavingKeys] = useState(false)

  useEffect(() => {
    const savedValues = localStorage.getItem('Values')

    if (savedValues) {
      const parsed = JSON.parse(savedValues)

      setValor(parsed)
      setinfoEmpresa(prev => ({ ...prev, EmpresaId: parsed.empresaId }))
      setTempKeys(prev => ({ ...prev, EmpresaId: parsed.empresaId }))
    }
  }, [])

  const DataRequest = UseFidelizacionHook(GetInfoKeys, valor?.empresaId)

  useEffect(() => {
    if (DataRequest.data && Array.isArray(DataRequest.data) && DataRequest.data.length > 0) {
      const fetchedData = DataRequest.data[0] as AddGeneralsData

      if (fetchedData) {
        const fetchedCashPaymentData = normalizeCashPaymentData({
          ...normalizeKeysData(fetchedData),
          EmpresaId: valor?.empresaId || initialData.EmpresaId
        })

        const fullData =
          cashPaymentOverride === null ? fetchedCashPaymentData : setCashPaymentState(fetchedCashPaymentData, cashPaymentOverride)

        setinfoEmpresa(fullData)
        setTempKeys(fullData)

        if (cashPaymentOverride !== null && isCashPaymentFlagEnabled(fetchedCashPaymentData) === cashPaymentOverride) {
          setCashPaymentOverride(null)
        }
      }
    }
  }, [DataRequest.data, valor?.empresaId, cashPaymentOverride])

  /// Actualiza los campos de texto en el estado temporal (tempKeys).
  const handleInputChange = (field: keyof AddGeneralsData, value: any) => {
    setTempKeys(prevState => ({
      ...prevState,
      [field]: value
    }))
  }

  /// Gestiona la activación/desactivación de un método de pago principal (Azul o Cardnet).
  /// Guarda el cambio inmediatamente en el servidor.
  const isCashPaymentIntegration = (integration: any) => {
    return integration?.name === cashPaymentMethodName
  }

  const isCashPaymentEnabled = (data: any) => {
    return isCashPaymentFlagEnabled(data)
  }

  const isSpeedyIntegration = (integration: any) => integration?.name === 'Speedy'

  const getErrorMessage = (error: unknown, fallbackMessage: string) => {
    return error instanceof Error && error.message ? error.message : fallbackMessage
  }

  const getSpeedyCompanyKeys = (data: AddGeneralsData): AddGeneralsData => {
    const companyKeys = { ...data, EmpresaId: valor.empresaId } as AddGeneralsData & {
      SucursalId?: unknown
      sucursalId?: unknown
    }

    delete companyKeys.SucursalId
    delete companyKeys.sucursalId

    return companyKeys
  }

  const handleToggleSpeedy = async (isActive: boolean) => {
    if (!valor?.empresaId || isUpdatingSpeedy) return

    const previousValue = infoEmpresa.SpeedyIsActive

    setIsUpdatingSpeedy(true)
    setinfoEmpresa(prev => ({ ...prev, SpeedyIsActive: isActive }))
    setTempKeys(prev => ({ ...prev, SpeedyIsActive: isActive }))

    try {
      await UpdateSpeedyStatus(valor.empresaId, isActive)
      await DataRequest.refresh()
      setAlert({
        message: isActive ? 'Speedy activado correctamente' : 'Speedy desactivado correctamente',
        severity: 'success'
      })
    } catch (error) {
      setinfoEmpresa(prev => ({ ...prev, SpeedyIsActive: previousValue }))
      setTempKeys(prev => ({ ...prev, SpeedyIsActive: previousValue }))
      setAlert({ message: getErrorMessage(error, 'Error al actualizar el servicio Speedy'), severity: 'error' })
    } finally {
      setIsUpdatingSpeedy(false)
    }
  }

  const handleTogglePaymentMethod = async (methodName: string, isActivating: boolean) => {
    if (!valor?.empresaId) return
    const newMethod = isActivating ? methodName : ''

    try {
      const response = await ActivatePaymentMethod(valor.empresaId, newMethod)

      setinfoEmpresa(prevState => ({
        ...prevState,
        ActivePaymentMethod: newMethod
      }))
      setTempKeys(prevState => ({
        ...prevState,
        ActivePaymentMethod: newMethod
      }))

      return response
    } catch (error) {
      throw error
    }
  }

  /// Persiste las llaves configuradas en el servidor y sincroniza el estado local.
  const handleSaveKeys = async () => {
    if (isSavingKeys || isUpdatingSpeedy) return

    setIsSavingKeys(true)

    try {
      if (selectedIntegration && isCashPaymentIntegration(selectedIntegration)) {
        const updatedData = setCashPaymentState(tempKeys, true)

        await CreateNewKeyCompany(updatedData)
        setCashPaymentOverride(true)
        setAlert({ message: 'Configuración guardada', severity: 'success' })
        setinfoEmpresa(updatedData)
        setTempKeys(updatedData)
        await DataRequest.refresh()
        handleCloseDialog()

        return
      }

      const updatedData =
        selectedIntegration && isSpeedyIntegration(selectedIntegration) ? getSpeedyCompanyKeys(tempKeys) : tempKeys

      await CreateNewKeyCompany(updatedData)

      if (selectedIntegration && isSpeedyIntegration(selectedIntegration)) {
        await UpdateSpeedyStatus(valor.empresaId, true)
      }

      setAlert({ message: 'Configuración guardada', severity: 'success' })
      setinfoEmpresa(updatedData) // Actualizamos el estado "guardado"
      setTempKeys(updatedData)
      await DataRequest.refresh()
      handleCloseDialog()
    } catch (error) {
      setAlert({ message: getErrorMessage(error, 'Error al guardar las llaves'), severity: 'error' })
      await DataRequest.refresh()
    } finally {
      setIsSavingKeys(false)
    }
  }

  const handleDeleteIntegration = async () => {
    if (!selectedIntegration) return

    let updatedData = { ...infoEmpresa }

    if (isCashPaymentIntegration(selectedIntegration)) {
      updatedData = setCashPaymentState(updatedData, false)
    } else {
      ;(updatedData as any)[selectedIntegration.clientKey] = ''
      ;(updatedData as any)[selectedIntegration.supplierKey] = ''

      if (selectedIntegration.extraKey) {
        ;(updatedData as any)[selectedIntegration.extraKey] = ''
      }
    }

    try {
      if (isCashPaymentIntegration(selectedIntegration)) {
        await CreateNewKeyCompany(updatedData)
        setCashPaymentOverride(false)
      } else {
        await CreateNewKeyCompany(updatedData)
      }

      setinfoEmpresa(updatedData)
      setTempKeys(updatedData)
      setAlert({ message: 'Integración eliminada correctamente', severity: 'success' })
      await DataRequest.refresh()
      handleCloseDialog()
    } catch (error) {
      setAlert({ message: 'Error al eliminar integración', severity: 'error' })
    }
  }

  /// Prepara el Drawer para abrirse, sincronizando tempKeys con los datos reales.
  const handleOpenDialog = (integrationName: string | null = null) => {
    // Al abrir el diálogo, sincronizamos tempKeys con infoEmpresa (datos guardados)
    setTempKeys(infoEmpresa)

    if (integrationName) {
      const all = [...deliveryIntegrations, ...paymentIntegrations]
      const found = all.find(i => i.name === integrationName)

      setSelectedIntegration(found)
    } else {
      setSelectedIntegration(null)
    }

    setIsDialogOpen(true)
  }

  /// Limpia la selección y cierra el panel lateral.
  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedIntegration(null)

    // Al cerrar sin guardar, tempKeys se descartará la próxima vez que se abra
  }

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000)

      return () => clearTimeout(timer)
    }
  }, [alert])

  const currentIntegrations = activeTab === 0 ? deliveryIntegrations : paymentIntegrations

  /// Valida si una integración tiene datos guardados en el servidor para considerarla activa.
  const isIntegrationSaved = (int: any) => {
    if (isCashPaymentIntegration(int)) {
      return isCashPaymentEnabled(infoEmpresa)
    }

    const val1 = infoEmpresa[int.clientKey as keyof AddGeneralsData]
    const val2 = infoEmpresa[int.supplierKey as keyof AddGeneralsData]
    const val3 = int.extraKey ? infoEmpresa[int.extraKey as keyof AddGeneralsData] : null

    return (
      (typeof val1 === 'string' && val1.trim() !== '') ||
      (typeof val2 === 'string' && val2.trim() !== '') ||
      (typeof val3 === 'string' && val3.trim() !== '')
    )
  }

  const isIntegrationActive = (int: any) => {
    if (isSpeedyIntegration(int)) return infoEmpresa.SpeedyIsActive

    return isIntegrationSaved(int)
  }

  return (
    <>
      {alert && (
        <Box sx={{ position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 9999 }}>
          <Alert variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </Box>
      )}

      <Box sx={{ width: '100%', p: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box
            sx={{
              display: 'flex',
              backgroundColor: theme.palette.action.hover,
              borderRadius: '12px',
              p: '4px',
              gap: 0
            }}
          >
            <Button
              onClick={() => setActiveTab(0)}
              sx={{
                textTransform: 'none',
                borderRadius: '10px 0 0 10px',
                px: 4,
                py: 2,
                backgroundColor: activeTab === 0 ? theme.palette.primary.main : 'transparent',
                color: activeTab === 0 ? theme.palette.primary.contrastText : theme.palette.text.secondary,
                '&:hover': {
                  backgroundColor: activeTab === 0 ? theme.palette.primary.dark : theme.palette.action.selected
                },
                boxShadow: activeTab === 0 ? theme.shadows[2] : 'none'
              }}
              startIcon={<i className='tabler-truck' />}
            >
              {keysDict.shipping || 'Envíos'}
            </Button>
            <Button
              onClick={() => setActiveTab(1)}
              sx={{
                textTransform: 'none',
                borderRadius: '0 10px 10px 0',
                px: 4,
                py: 2,
                backgroundColor: activeTab === 1 ? theme.palette.primary.main : 'transparent',
                color: activeTab === 1 ? theme.palette.primary.contrastText : theme.palette.text.secondary,
                '&:hover': {
                  backgroundColor: activeTab === 1 ? theme.palette.primary.dark : theme.palette.action.selected
                },
                boxShadow: activeTab === 1 ? theme.shadows[2] : 'none'
              }}
              startIcon={<i className='tabler-credit-card' />}
            >
              {keysDict.payments || 'Pagos'}
            </Button>
          </Box>

          <Button
            variant='contained'
            size='large'
            startIcon={<i className='tabler-plus' />}
            onClick={() => handleOpenDialog()}
            sx={{
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
              textTransform: 'none',
              borderRadius: '8px',
              px: 4,
              py: 2,
              '&:hover': { backgroundColor: theme.palette.primary.dark },
              boxShadow: `0 4px 6px -1px rgb(var(--mui-palette-primary-mainChannel) / 0.3)`
            }}
          >
            {keysDict.add || 'Agregar'}
          </Button>
        </Box>

        <Box sx={{ mb: 6, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: theme.palette.success.main,
              boxShadow: `0 0 0 4px ${theme.palette.success.lightOpacity}`
            }}
          />
          <Typography variant='h5' sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
            {keysDict.activeIntegrations || 'Integraciones Activas'}
          </Typography>
          <Box sx={{ flexGrow: 1, height: '1px', backgroundColor: theme.palette.divider, ml: 2 }} />
        </Box>

        <Box>
          {activeTab === 0 ? (
            <EntregaSection infoEmpresa={infoEmpresa} onConfig={handleOpenDialog} dictionary={dictionary} />
          ) : (
            <PagosSection infoEmpresa={infoEmpresa} onConfig={handleOpenDialog} dictionary={dictionary} />
          )}
        </Box>
      </Box>

      {/* DRAWER (RIGHT SIDE PANEL) */}
      <Drawer
        anchor='right'
        open={isDialogOpen}
        onClose={handleCloseDialog}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 480 },
            p: 0,
            borderRadius: '6px 0 0 16px',
            backgroundColor: theme.palette.background.paper
          }
        }}
      >
        <Box
          sx={{
            p: 4,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `1px solid ${theme.palette.divider}`
          }}
        >
          <Typography variant='h6' sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
            {selectedIntegration
              ? keysDict.configTitle || 'Configuración de Integración'
              : keysDict.addTitle || 'Añadir Integración'}
          </Typography>
          <IconButton onClick={handleCloseDialog} size='small' sx={{ color: theme.palette.text.secondary }}>
            <i className='tabler-x' />
          </IconButton>
        </Box>

        <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
          {!selectedIntegration ? (
            // PANTALLA 1: SELECCIÓN
            <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {currentIntegrations
                .filter(item => !isIntegrationSaved(item))
                .map(item => (
                  <Card
                    key={item.name}
                    sx={{
                      borderRadius: '16px',
                      border: `1px solid ${theme.palette.divider}`,
                      boxShadow: theme.shadows[1],
                      backgroundColor: theme.palette.background.paper,
                      '&:hover': { borderColor: theme.palette.primary.main }
                    }}
                  >
                    <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box
                        sx={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', mb: 1 }}
                      >
                        {item.logo ? (
                          <img src={item.logo} alt={item.name} style={{ maxHeight: '100%', objectFit: 'contain' }} />
                        ) : (
                          <Typography variant='h6' sx={{ fontWeight: 800, color: theme.palette.primary.main }}>
                            {item.name}
                          </Typography>
                        )}
                      </Box>
                      <Typography variant='body2' sx={{ color: theme.palette.text.secondary, lineHeight: 1.4, mb: 2 }}>
                        {item.description}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          variant='contained'
                          onClick={() => setSelectedIntegration(item)}
                          sx={{
                            textTransform: 'none',
                            borderRadius: '8px',
                            backgroundColor: theme.palette.primary.lightOpacity,
                            color: theme.palette.primary.main,
                            fontWeight: 600,
                            boxShadow: 'none',
                            '&:hover': { backgroundColor: theme.palette.primary.mainOpacity, boxShadow: 'none' }
                          }}
                          endIcon={<i className='tabler-plus' style={{ fontSize: '1rem' }} />}
                        >
                          {keysDict.add || 'Añadir'}
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
            </Box>
          ) : (
            // PANTALLA 2: CONFIGURACIÓN
            <Box sx={{ p: 6 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 6 }}>
                <Box>
                  <Box sx={{ mb: 2 }}>
                    {selectedIntegration.logo ? (
                      <img
                        src={selectedIntegration.logo}
                        alt={selectedIntegration.name}
                        style={{ height: 40, maxWidth: 150, objectFit: 'contain' }}
                      />
                    ) : (
                      <Typography variant='h4' sx={{ fontWeight: 800, color: theme.palette.primary.main }}>
                        {selectedIntegration.name}
                      </Typography>
                    )}
                  </Box>
                  <Typography variant='h6' sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                    {selectedIntegration.name}
                  </Typography>
                  <Typography variant='body2' sx={{ color: theme.palette.text.secondary }}>
                    {selectedIntegration.description}
                  </Typography>
                </Box>
                {/* Badge Activo SOLO si ya está guardado en infoEmpresa */}
                {isIntegrationActive(selectedIntegration) && (
                  <Chip
                    label={keysDict.active || 'Activo'}
                    size='small'
                    sx={{
                      backgroundColor: theme.palette.success.lightOpacity,
                      color: theme.palette.success.main,
                      fontWeight: 600
                    }}
                  />
                )}
              </Box>

              {!isCashPaymentIntegration(selectedIntegration) && (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 4,
                      flexWrap: 'wrap',
                      gap: 2
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <i className='tabler-key' style={{ color: theme.palette.text.secondary }} />
                      <Typography sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                        {keysDict.credentials || 'Credenciales API'}
                      </Typography>
                    </Box>

                    {/* CHECKBOX SOLO PARA AZUL Y CARDNET */}
                    {(selectedIntegration.name === 'AZUL' || selectedIntegration.name === 'Cardnet') && (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={tempKeys.ActivePaymentMethod === selectedIntegration.name}
                            onChange={async e => {
                              try {
                                await handleTogglePaymentMethod(selectedIntegration.name, e.target.checked)
                              } catch (err) {
                                setAlert({ message: 'Error al cambiar el método de pago', severity: 'error' })
                              }
                            }}
                            sx={{
                              color: theme.palette.primary.main,
                              '&.Mui-checked': { color: theme.palette.primary.main }
                            }}
                          />
                        }
                        label={
                          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: theme.palette.text.primary }}>
                            {keysDict.mainPaymentMethod || 'Metodo De Pago Principal'}
                          </Typography>
                        }
                      />
                    )}
                    {isSpeedyIntegration(selectedIntegration) && (
                      <FormControlLabel
                        control={
                          <Switch
                            checked={infoEmpresa.SpeedyIsActive}
                            disabled={isUpdatingSpeedy || isSavingKeys}
                            onChange={e => handleToggleSpeedy(e.target.checked)}
                          />
                        }
                        label={
                          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: theme.palette.text.primary }}>
                            Servicio activo
                          </Typography>
                        }
                      />
                    )}
                  </Box>

                  <Grid container spacing={4}>
                    <Grid item xs={12}>
                      <CustomTextField
                        fullWidth
                        label={selectedIntegration.name === 'AZUL' ? 'Merchant ID' : 'Client Key'}
                        value={tempKeys[selectedIntegration.clientKey as keyof AddGeneralsData]}
                        onChange={e =>
                          handleInputChange(selectedIntegration.clientKey as keyof AddGeneralsData, e.target.value)
                        }
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <CustomTextField
                        fullWidth
                        label={selectedIntegration.name === 'AZUL' ? 'Auth 1' : 'Supplier Key'}
                        value={tempKeys[selectedIntegration.supplierKey as keyof AddGeneralsData]}
                        onChange={e =>
                          handleInputChange(selectedIntegration.supplierKey as keyof AddGeneralsData, e.target.value)
                        }
                      />
                    </Grid>
                    {selectedIntegration.extraKey && (
                      <Grid item xs={12}>
                        <CustomTextField
                          fullWidth
                          label='Auth 2'
                          value={tempKeys[selectedIntegration.extraKey as keyof AddGeneralsData]}
                          onChange={e =>
                            handleInputChange(selectedIntegration.extraKey as keyof AddGeneralsData, e.target.value)
                          }
                        />
                      </Grid>
                    )}
                  </Grid>
                </>
              )}

              <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    fullWidth
                    variant='contained'
                    onClick={handleSaveKeys}
                    disabled={isSavingKeys || isUpdatingSpeedy}
                    startIcon={<i className='tabler-device-floppy' />}
                    sx={{
                      backgroundColor: theme.palette.primary.main,
                      color: theme.palette.primary.contrastText,
                      textTransform: 'none',
                      borderRadius: '10px',
                      fontWeight: 600,
                      py: 3,
                      '&:hover': { backgroundColor: theme.palette.primary.dark }
                    }}
                  >
                    {keysDict.save || 'Guardar Configuración'}
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    fullWidth
                    onClick={() => setSelectedIntegration(null)}
                    sx={{
                      backgroundColor: theme.palette.action.hover,
                      color: theme.palette.text.secondary,
                      textTransform: 'none',
                      borderRadius: '10px',
                      fontWeight: 600,
                      py: 3,
                      '&:hover': { backgroundColor: theme.palette.action.selected }
                    }}
                  >
                    {keysDict.back || 'Volver'}
                  </Button>
                  <Button
                    fullWidth
                    variant='contained'
                    onClick={handleDeleteIntegration}
                    startIcon={<i className='tabler-trash' />}
                    sx={{
                      backgroundColor: theme.palette.error.lightOpacity,
                      color: theme.palette.error.main,
                      boxShadow: 'none',
                      textTransform: 'none',
                      borderRadius: '10px',
                      fontWeight: 600,
                      py: 3,
                      '&:hover': { backgroundColor: theme.palette.error.mainOpacity, boxShadow: 'none' }
                    }}
                  >
                    {keysDict.delete || 'Eliminar'}
                  </Button>
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Drawer>
    </>
  )
}

export default KeysCompany
