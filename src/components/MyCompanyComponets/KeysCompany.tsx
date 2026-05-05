'use client'
import { useEffect, useState } from 'react'
import { GetInfoKeys, CreateNewKeyCompany, ActivatePaymentMethod } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {
  Button, Box, Alert, Drawer, Typography, IconButton,
  Card, CardContent, Chip, Checkbox, FormControlLabel,
  Grid
} from '@mui/material'
import type { AddGeneralsData } from '@/types/apps/MiEmpresa/KeysType'
import { initialData } from '@/types/apps/MiEmpresa/KeysType'
import EntregaSection from './EntregaSection'
import PagosSection from './PagosSection'
import CustomTextField from '@core/components/mui/TextField'
import { deliveryIntegrations, paymentIntegrations } from '@/data/integrationsData'


const KeysCompany = ({ params }: { params?: any }) => {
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
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  /// Control de visibilidad del Drawer lateral derecho.
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  /// Integración actualmente seleccionada para configurar/añadir.
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null)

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
        const fullData = {
          ...initialData,
          ...fetchedData,
          EmpresaId: valor?.empresaId || initialData.EmpresaId
        }

        setinfoEmpresa(fullData)
        setTempKeys(fullData)
      }
    }
  }, [DataRequest.data, valor?.empresaId])

  /// Actualiza los campos de texto en el estado temporal (tempKeys).
  const handleInputChange = (field: keyof AddGeneralsData, value: any) => {
    setTempKeys(prevState => ({
      ...prevState,
      [field]: value
    }))
  }

  /// Gestiona la activación/desactivación de un método de pago principal (Azul o Cardnet).
  /// Guarda el cambio inmediatamente en el servidor.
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
    try {
      await CreateNewKeyCompany(tempKeys)
      setAlert({ message: 'Configuración guardada', severity: 'success' })
      setinfoEmpresa(tempKeys) // Actualizamos el estado "guardado"
      DataRequest.refresh()
      handleCloseDialog()
    } catch (error) {
      setAlert({ message: 'Error al guardar las llaves', severity: 'error' })
    }
  }

  const handleDeleteIntegration = async () => {
    if (!selectedIntegration) return

    const updatedData = { ...infoEmpresa }

      ; (updatedData as any)[selectedIntegration.clientKey] = ''
      ; (updatedData as any)[selectedIntegration.supplierKey] = ''

    if (selectedIntegration.extraKey) {
      ; (updatedData as any)[selectedIntegration.extraKey] = ''
    }

    try {
      await CreateNewKeyCompany(updatedData)

      setinfoEmpresa(updatedData)
      setTempKeys(updatedData)
      setAlert({ message: 'Integración eliminada correctamente', severity: 'success' })
      DataRequest.refresh()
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
    const val1 = infoEmpresa[int.clientKey as keyof AddGeneralsData]
    const val2 = infoEmpresa[int.supplierKey as keyof AddGeneralsData]
    const val3 = int.extraKey ? infoEmpresa[int.extraKey as keyof AddGeneralsData] : null

    return (typeof val1 === 'string' && val1.trim() !== '') ||
      (typeof val2 === 'string' && val2.trim() !== '') ||
      (typeof val3 === 'string' && val3.trim() !== '')
  }

  return (
    <>
      {alert && (
        <Box sx={{ position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 9999 }}>
          <Alert variant='filled' severity={alert.severity}>{alert.message}</Alert>
        </Box>
      )}

      <Box sx={{ width: '100%', p: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', backgroundColor: '#f3f4f6', borderRadius: '12px', p: '4px', gap: 0 }}>
            <Button
              onClick={() => setActiveTab(0)}
              sx={{
                textTransform: 'none',
                borderRadius: '10px 0 0 10px',
                px: 4,
                py: 2,
                backgroundColor: activeTab === 0 ? '#4c6ef5' : '#b6b6bf',
                color: activeTab === 0 ? '#fff' : '#6b7280',
                '&:hover': { backgroundColor: activeTab === 0 ? '#3b5bdb' : '#e5e7eb' },
                boxShadow: activeTab === 0 ? '0 4px 6px -1px rgb(0 0 0 / 0.1)' : 'none'
              }}
              startIcon={<i className='tabler-truck' />}
            >
              Envíos
            </Button>
            <Button
              onClick={() => setActiveTab(1)}
              sx={{
                textTransform: 'none',
                borderRadius: '0 10px 10px 0',
                px: 4,
                py: 2,
                backgroundColor: activeTab === 1 ? '#4c6ef5' : '#b6b6bf',
                color: activeTab === 1 ? '#fff' : '#6b7280',
                '&:hover': { backgroundColor: activeTab === 1 ? '#3b5bdb' : '#e5e7eb' },
                boxShadow: activeTab === 1 ? '0 4px 6px -1px rgb(0 0 0 / 0.1)' : 'none'
              }}
              startIcon={<i className='tabler-credit-card' />}
            >
              Pagos
            </Button>
          </Box>

          <Button
            variant='contained'
            size="large"
            startIcon={<i className='tabler-plus' />}
            onClick={() => handleOpenDialog()}
            sx={{
              backgroundColor: '#4c6ef5',
              color: '#fff',
              textTransform: 'none',
              borderRadius: '5px',
              px: 4,
              py: 2,
              '&:hover': { backgroundColor: '#3b5bdb' },
              boxShadow: '0 4px 6px -1px rgb(76 110 245 / 0.3)'
            }}
          >
            Agregar
          </Button>
        </Box>

        <Box sx={{ mb: 6, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#22c55e', boxShadow: '0 0 0 4px rgba(34, 197, 94, 0.2)' }} />
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#1f2937' }}>
            Integraciones Activas
          </h2>
          <Box sx={{ flexGrow: 1, height: '1px', backgroundColor: '#e5e7eb', ml: 2 }} />
        </Box>

        <Box>
          {activeTab === 0 ? (
            <EntregaSection infoEmpresa={infoEmpresa} onConfig={handleOpenDialog} />
          ) : (
            <PagosSection infoEmpresa={infoEmpresa} onConfig={handleOpenDialog} />
          )}
        </Box>
      </Box>

      {/* DRAWER (RIGHT SIDE PANEL) */}
      <Drawer
        anchor="right"
        open={isDialogOpen}
        onClose={handleCloseDialog}
        PaperProps={{
          sx: { width: { xs: '100%', sm: 480 }, p: 0, borderRadius: '6px 0 0 16px' }
        }}
      >
        <Box sx={{ p: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f3f4f6' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1f2937' }}>
            {selectedIntegration ? 'Configuración de Integración' : 'Añadir Integración'}
          </Typography>
          <IconButton onClick={handleCloseDialog} size="small">
            <i className="tabler-x" />
          </IconButton>
        </Box>

        <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
          {!selectedIntegration ? (

            // PANTALLA 1: SELECCIÓN
            <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {currentIntegrations
                .filter(item => !isIntegrationSaved(item))
                .map((item) => (
                  <Card
                    key={item.name}
                    sx={{
                      borderRadius: '16px',
                      border: '1px solid #f3f4f6',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      '&:hover': { borderColor: '#4c6ef5' }
                    }}
                  >
                    <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', mb: 1 }}>
                        {item.logo ? (
                          <img src={item.logo} alt={item.name} style={{ maxHeight: '100%', objectFit: 'contain' }} />
                        ) : (
                          <Typography variant="h6" sx={{ fontWeight: 800, color: '#4c6ef5' }}>{item.name}</Typography>
                        )}
                      </Box>
                      <Typography variant="body2" sx={{ color: '#6b7280', lineHeight: 1.4, mb: 2 }}>
                        {item.description}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          variant="contained"
                          onClick={() => setSelectedIntegration(item)}
                          sx={{
                            textTransform: 'none',
                            borderRadius: '8px',
                            backgroundColor: '#eef2ff',
                            color: '#4c6ef5',
                            fontWeight: 600,
                            boxShadow: 'none',
                            '&:hover': { backgroundColor: '#eff2ff', boxShadow: '4c6ef5' }
                          }}
                          endIcon={<i className="tabler-plus" style={{ fontSize: '1rem' }} />}
                        >
                          Añadir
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
                      <img src={selectedIntegration.logo} alt={selectedIntegration.name} style={{ height: 40, maxWidth: 150, objectFit: 'contain' }} />
                    ) : (
                      <Typography variant="h4" sx={{ fontWeight: 800, color: '#4c6ef5' }}>{selectedIntegration.name}</Typography>
                    )}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#1f2937' }}>{selectedIntegration.name}</Typography>
                  <Typography variant="body2" sx={{ color: '#6b7280' }}>{selectedIntegration.description}</Typography>
                </Box>
                {/* Badge Activo SOLO si ya está guardado en infoEmpresa */}
                {isIntegrationSaved(selectedIntegration) && (
                  <Chip label="Activo" size="small" sx={{ backgroundColor: '#dcfce7', color: '#166534', fontWeight: 600 }} />
                )}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <i className="tabler-key" style={{ color: '#6b7280' }} />
                  <Typography sx={{ fontWeight: 600, color: '#374151' }}>Credenciales API</Typography>
                </Box>

                {/* CHECKBOX SOLO PARA AZUL Y CARDNET */}
                {(selectedIntegration.name === 'AZUL' || selectedIntegration.name === 'Cardnet') && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={tempKeys.ActivePaymentMethod === selectedIntegration.name}
                        onChange={async (e) => {
                          try {
                            await handleTogglePaymentMethod(selectedIntegration.name, e.target.checked)
                          } catch (err) {
                            setAlert({ message: 'Error al cambiar el método de pago', severity: 'error' })
                          }
                        }}
                        sx={{ color: '#4c6ef5', '&.Mui-checked': { color: '#4c6ef5' } }}
                      />
                    }
                    label={<Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>Metodo De Pago Principal</Typography>}
                  />
                )}
              </Box>

              <Grid container spacing={4}>
                <Grid item xs={12}>
                  <CustomTextField
                    fullWidth
                    label={selectedIntegration.name === 'AZUL' ? 'Merchant ID' : 'Client Key'}
                    value={tempKeys[selectedIntegration.clientKey as keyof AddGeneralsData]}
                    onChange={e => handleInputChange(selectedIntegration.clientKey as keyof AddGeneralsData, e.target.value)}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CustomTextField
                    fullWidth
                    label={selectedIntegration.name === 'AZUL' ? 'Auth 1' : 'Supplier Key'}
                    value={tempKeys[selectedIntegration.supplierKey as keyof AddGeneralsData]}
                    onChange={e => handleInputChange(selectedIntegration.supplierKey as keyof AddGeneralsData, e.target.value)}
                  />
                </Grid>
                {selectedIntegration.extraKey && (
                  <Grid item xs={12}>
                    <CustomTextField
                      fullWidth
                      label='Auth 2'
                      value={tempKeys[selectedIntegration.extraKey as keyof AddGeneralsData]}
                      onChange={e => handleInputChange(selectedIntegration.extraKey as keyof AddGeneralsData, e.target.value)}
                    />
                  </Grid>
                )}
              </Grid>

              <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleSaveKeys}
                    startIcon={<i className="tabler-device-floppy" />}
                    sx={{
                      backgroundColor: '#4c6ef5',
                      color: '#fff',
                      textTransform: 'none',
                      borderRadius: '10px',
                      fontWeight: 600,
                      py: 3,
                      '&:hover': { backgroundColor: '#3b5bdb' }
                    }}
                  >
                    Guardar Configuración
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    fullWidth
                    onClick={() => setSelectedIntegration(null)}
                    sx={{
                      backgroundColor: '#f3f4f6',
                      color: '#6b7280',
                      textTransform: 'none',
                      borderRadius: '10px',
                      fontWeight: 600,
                      py: 3,
                      '&:hover': { backgroundColor: '#e5e7eb' }
                    }}
                  >
                    Volver
                  </Button>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleDeleteIntegration}
                    startIcon={<i className="tabler-trash" />}
                    sx={{
                      backgroundColor: '#fee2e2',
                      color: '#ef4444',
                      boxShadow: 'none',
                      textTransform: 'none',
                      borderRadius: '10px',
                      fontWeight: 600,
                      py: 3,
                      '&:hover': { backgroundColor: '#fecaca', boxShadow: 'none' }
                    }}
                  >
                    Eliminar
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
