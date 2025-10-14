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
  ListItemButton
} from '@mui/material'
import React, { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'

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
}

const ProspectoForm = ({ open ,handleClose, handlerUpdateOrInsert }: Props) => {
  const [tabValue, setTabValue] = useState(0)
  const [tipoMarketplace, setTipoMarketplace] = useState<string>('Mall')

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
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
    const params = {
      ...data,
      tipoMarketplace: tipoMarketplace,
    }

    if (handlerUpdateOrInsert) {
      await handlerUpdateOrInsert(params)
    }

    handleClose()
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
              <Switch defaultChecked color="primary" />
              <Typography variant="body2">
                Informaciones Compartidas
              </Typography>
            </Box>

            {/* Lista de Empresas */}
            <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
              {/* Empresa 1 - Pizzarelli */}
              <ListItem disablePadding>
                <ListItemButton>
                  <Checkbox edge="start" defaultChecked />
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#f44336' }}>P</Avatar>
                  </ListItemAvatar>
                  <ListItemText 
                    primary="Pizzarelli" 
                    secondary="pizzarelli@gmail.com"
                  />
                </ListItemButton>
              </ListItem>

              {/* Empresa 2 - Supermercados Nacional */}
              <ListItem disablePadding>
                <ListItemButton>
                  <Checkbox edge="start" defaultChecked />
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#4caf50' }}>S</Avatar>
                  </ListItemAvatar>
                  <ListItemText 
                    primary="Supermercados Nacional" 
                    secondary="supermercadosnacional@gmail.com"
                  />
                </ListItemButton>
              </ListItem>

              {/* Empresa 3 - Shell */}
              <ListItem disablePadding>
                <ListItemButton>
                  <Checkbox edge="start" />
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#ff9800' }}>S</Avatar>
                  </ListItemAvatar>
                  <ListItemText 
                    primary="Shell" 
                    secondary="shell@gmail.com"
                  />
                </ListItemButton>
              </ListItem>

              {/* Empresa 4 - Texaco */}
              <ListItem disablePadding>
                <ListItemButton>
                  <Checkbox edge="start" />
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#f44336' }}>T</Avatar>
                  </ListItemAvatar>
                  <ListItemText 
                    primary="Texaco" 
                    secondary="texaco@gmail.com"
                  />
                </ListItemButton>
              </ListItem>

              {/* Empresa 5 - United Petroleum */}
              <ListItem disablePadding>
                <ListItemButton>
                  <Checkbox edge="start" />
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#2196f3' }}>U</Avatar>
                  </ListItemAvatar>
                  <ListItemText 
                    primary="United Petroleum" 
                    secondary="unitedpetroleum@gmail.com"
                  />
                </ListItemButton>
              </ListItem>
            </List>
          </Box>
        </TabPanel>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} color="inherit">
          Cancelar
        </Button>
        <Button onClick={handleSubmit(onSubmit)} variant="contained" color="primary">
          Guardar
        </Button>
      </DialogActions>
    </BootstrapDialog>
  )
}

export default ProspectoForm
