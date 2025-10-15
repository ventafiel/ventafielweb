'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import { 
  Avatar, 
  Box, 
  Button, 
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid, 
  styled, 
  Typography, 
  MenuItem, 
  IconButton,
  Tabs,
  Tab,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  Switch,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  CircularProgress
} from '@mui/material'
import React, { useState, useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import { GetAppsList, AddEmpresaTienda } from '@/libs/CRMApi/AppsRequests'
import type { AppCRMTypes } from '@/types/apps/CRM/AppCRMTypes'

//import type { ProspectosTableTypes } from '../../../types/apps/CRM/ProspectosTableTypes';
//import { FormDataType } from '../../../types/apps/CRM/ClientesTableTypes';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}))

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 2 }}>
          {children}
        </Box>
      )}
    </div>
  )
}



type FormDataType = {
    companyName?: string;
    sellerId?: string;
    imageUrl?: string;
    firstName?: string;
    surName?: string;
    tipoMarketplace?: string;
    vatRegistrationNumber?: string;
    address?: string;
    SucursalesAmount?: number;
    daily_transactions?: number;
    email?: string;
    phoneNumber?: string;
}

type Props = {
  open: boolean;
  handleClose: () => void;
  handlerUpdateOrInsert?: (prospecto: any) => void;
  handlerCloseUpdate?: () => void;
  prospeInfo?: FormDataType;
  marketplaceId?: number;
}

const AddStoreDialog = ({ open, handleClose, handlerUpdateOrInsert, marketplaceId }: Props) => {
  const [tabValue, setTabValue] = useState(0)
  const [tipoMarketplace, setTipoMarketplace] = useState<string>('Mall')
  const [searchTerm, setSearchTerm] = useState('')
  const [sharedInfo, setSharedInfo] = useState(true)
  const [empresas, setEmpresas] = useState<AppCRMTypes[]>([])
  const [selectedEmpresas, setSelectedEmpresas] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  // Cargar lista de empresas cuando se abre el dialog
  useEffect(() => {
    if (open) {
      loadEmpresas()
    }
  }, [open])

  const loadEmpresas = async () => {
    setIsLoading(true)

    try {
      const response = await GetAppsList({
        AppStatus: 10, // Todos
        CreatorId: 0,
        ResponsibleId: 0,
        AllMonths: true,
        MonthAndYear: null
      })

      setEmpresas(response)
    } catch (error) {
      console.error('Error loading empresas:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleEmpresa = (empresaId: number | undefined) => {
    if (!empresaId) return
    
    setSelectedEmpresas(prev => {
      if (prev.includes(empresaId)) {
        return prev.filter(id => id !== empresaId)
      } else {
        return [...prev, empresaId]
      }
    })
  }

  const getAvatarColor = (name: string) => {
    const colors = ['#f44336', '#4caf50', '#ff9800', '#2196f3', '#9c27b0', '#e91e63']
    const index = name.charCodeAt(0) % colors.length

    return colors[index]
  }

  const {
    control,
    handleSubmit,
  } = useForm<FormDataType>({
    defaultValues: {
      companyName: '',
      vatRegistrationNumber: '',
      address: '',
    },
  });

  const onSubmit = async (data: FormDataType) => {
    setIsSaving(true)

    try {
      if (selectedEmpresas.length > 0 && marketplaceId) {

        const promises = selectedEmpresas.map(empresaId => {
          const empresa = empresas.find(e => e.empresaid === empresaId)
          
          return AddEmpresaTienda({
            EmpresaIdMarketplace: marketplaceId,
            Cliente_tiendaID: empresaId,
            photoNegocio: empresa?.clientName || '',
            Nombre: empresa?.clientName || ''
          })
        })

        await Promise.all(promises)

      }

      const params = {
        ...data,
        tipoMarketplace: tipoMarketplace,
      }

      if (handlerUpdateOrInsert) {
        await handlerUpdateOrInsert(params)
      }

      // Limpiar selección y cerrar
      setSelectedEmpresas([])
      handleClose()
    } catch (error) {
      console.error('Error al guardar las tiendas:', error)
    } finally {
      setIsSaving(false)
    }
  }



  return (
    <BootstrapDialog
      onClose={handleClose}
      aria-labelledby="add-store-dialog-title"
      open={open}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle sx={{ m: 0, p: 2 }} id="add-store-dialog-title">
        Crear Cliente Marketplace
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent dividers>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="store tabs">
            <Tab label="Generales" />
            <Tab label="Seleccionar Empresas" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {/* Seleccionar Cliente Dropdown */}
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Seleccione Cliente
                </Typography>
                <Controller
                  name='companyName'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      select
                      fullWidth
                      placeholder="Seleccione un cliente"
                    >
                      <MenuItem value="">Seleccionar...</MenuItem>
                    </CustomTextField>
                  )}
                />
              </Grid>

              {/* Tipo y Nombre de la Tienda */}
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Tipo
                </Typography>
                <CustomTextField
                  select
                  fullWidth
                  value={tipoMarketplace}
                  onChange={(e) => setTipoMarketplace(e.target.value)}
                  placeholder="Mall"
                >
                  <MenuItem value="Mall">Mall</MenuItem>
                  <MenuItem value="Holding">Holding</MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Nombre de la Tienda
                </Typography>
                <Controller
                  name='companyName'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      placeholder="Nombre de la tienda"
                    />
                  )}
                />
              </Grid>

              {/* Estado Checkbox */}
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Checkbox />}
                  label="Estado"
                />
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ p: 3 }}>
            {/* Buscar Empresa */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Buscar Empresa
              </Typography>
              <CustomTextField
                fullWidth
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar empresa por nombre..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {/* Switch de Informaciones Compartidas */}
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Switch 
                checked={sharedInfo} 
                onChange={(e) => setSharedInfo(e.target.checked)}
                color="primary" 
              />
              <Typography variant="body2">
                Informaciones Compartidas
              </Typography>
            </Box>

            {/* Lista de Empresas */}
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
              </Box>
            ) : (
              <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
                {empresas
                  .filter(empresa => 
                    empresa.appName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    empresa.empresaUserEmail?.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((empresa) => (
                    <ListItem key={empresa.empresaid} disablePadding>
                      <ListItemButton onClick={() => handleToggleEmpresa(empresa.empresaid)}>
                        <Checkbox 
                          edge="start" 
                          checked={selectedEmpresas.includes(empresa.empresaid || 0)}
                          tabIndex={-1}
                          disableRipple
                        />
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: getAvatarColor(empresa.appName || 'E') }}>
                            {empresa.appName?.charAt(0).toUpperCase() || 'E'}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText 
                          primary={empresa.appName || 'Sin nombre'} 
                          secondary={empresa.empresaUserEmail || 'Sin email'}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
                {empresas.filter(empresa => 
                  empresa.appName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  empresa.empresaUserEmail?.toLowerCase().includes(searchTerm.toLowerCase())
                ).length === 0 && (
                  <Box sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      No se encontraron empresas
                    </Typography>
                  </Box>
                )}
              </List>
            )}
          </Box>
        </TabPanel>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} color="inherit" disabled={isSaving}>
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit(onSubmit)} 
          variant="contained" 
          color="primary"
          disabled={isSaving || selectedEmpresas.length === 0}
        >
          {isSaving ? 'Guardando...' : `Guardar (${selectedEmpresas.length} seleccionadas)`}
        </Button>
      </DialogActions>
    </BootstrapDialog>
  )
}

export default AddStoreDialog
