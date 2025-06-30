import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  IconButton,
  Avatar,
  Typography,
  Grid,
  MenuItem,
  Tabs,
  Tab,
  Box,
  CardContent,
} from '@mui/material';
import {
  Close as CloseIcon,
} from '@mui/icons-material';

import ResultadosTab from './ResultadosTab';
import IndicacionesTab from './IndicacionesTab';
import ServiciosTab from './ServiciosTab';
import CustomTextField from '@/@core/components/mui/TextField';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

interface DetalleClienteDialogProps {
  open: boolean;
  onClose: () => void;
  data?: any;
}

const DetalleClienteDialog: React.FC<DetalleClienteDialogProps> = ({
  open,
  onClose,
  data
}) => {
  const [valueTap, setValueTap] = useState(0);
  const [mesFilter, setMesFilter] = useState('');
  const [anoFilter, setAnoFilter] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [tipoFilter, setTipoFilter] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValueTap(newValue);
  };

  // Datos de ejemplo para las tablas
  const serviciosData = [
    { id: 1, solicitud: 'SOL001', tipo: 'Consulta', fecha: '2/5/2020' },
    { id: 2, solicitud: 'SOL002', tipo: 'Seguimiento', fecha: '3/5/2020' },
  ];

  const resultadosData = [
    { id: 1, archivo: 'Resultados: Análisis de Sangre', tipo: '2/5/2020', fecha: '2/5/2020' },
    { id: 2, archivo: 'Resultados: Análisis de Sangre', tipo: '2/5/2020', fecha: '2/5/2020' },
    { id: 3, archivo: 'Resultados: Análisis de Sangre', tipo: '2/5/2020', fecha: '2/5/2020' },
    { id: 4, archivo: 'Resultados: Análisis de Sangre', tipo: '2/5/2020', fecha: '2/5/2020' },
    { id: 5, archivo: 'Resultados: Análisis de Sangre', tipo: '2/5/2020', fecha: '2/5/2020' },
  ];

  const [indicacionesData] = useState([
    {
      id: 1,
      titulo: 'Ibuprofeno cada 8 horas',
      tipo: 'Medicamento',
      fecha: '2/5/2025',
    },
    {
      id: 2,
      titulo: 'Ibuprofeno cada 8 horas',
      tipo: 'Medicamento',
      fecha: '2/5/2025',
    },
    {
      id: 3,
      titulo: 'Ibuprofeno cada 8 horas',
      tipo: 'Medicamento',
      fecha: '2/5/2025',
    },
  ]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { minHeight: '80vh' }
      }}
    >
      <DialogTitle sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pb: 0, pt: 4 }}>
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h4" sx={{ flex: 1, textAlign: 'center', fontWeight: 500 }}>Detalle de Cliente</Typography>
          <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 16 }}>
            Solicitud #{data?.solicitud || '29329'}
          </Typography>
          <IconButton onClick={onClose} sx={{ ml: 2 }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <CardContent>
        {/* Header y segunda fila en el mismo Grid para alineación */}
        <Grid container spacing={2} sx={{ justifyContent: 'left', alignItems: 'center', mb: 3, mt: 2 }}>
          {/* Foto */}
          <Grid item xs={12} md={2} sx={{ display: 'flex', justifyContent: 'center' }}>
            <Avatar
              sx={{ width: 170, height: 170, boxShadow: 2 }}
              src={data?.avatar}
              alt={data?.nombre}
            />
          </Grid>
          {/* Datos principales */}
          
          <Grid item xs={12} md={10}>
            <div className="flex gap-3 mb-4">
              <div
                  className="rounded-full w-10 h-10 flex items-center justify-center"
                  style={{ backgroundColor: '#28C76F29' }}
                >
                  <i className="tabler-id" style={{ color: '#28C76F' }} />
                </div>

                <div
                    className="rounded-full w-10 h-10 flex items-center justify-center"
                    style={{ backgroundColor: '#00BAD129' }}
                  >
                    <i className="tabler-id-badge" style={{ color: '#00BAD1' }} />
                  </div>
            </div>
            
            <Grid container spacing={2}>
            
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Nombre</Typography>
                <CustomTextField value={data?.nombre} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Correo Electrónico</Typography>
                <CustomTextField value={data?.email} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Teléfono</Typography>
                <CustomTextField value={data?.telefono} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Cédula (ID)</Typography>
                <CustomTextField value={data?.cedula} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              
              {/* Segunda fila: País, Estado, Ciudad, Aseguradora */}
              
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>País</Typography>
                <CustomTextField
                  select
                  fullWidth
                  defaultValue="República Dominicana"
                  size="small"
                  sx={{ mt: 0.5 }}
                >
                  <MenuItem value="República Dominicana">República Dominicana</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
              <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Estado</Typography>
                <CustomTextField
                  select
                  fullWidth
                  defaultValue="Florida"
                  size="small"
                  sx={{ mt: 0.5 }}
                >
                  <MenuItem value="Florida">Santo Domingo</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
              <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Ciudad</Typography>
                <CustomTextField
                  select
                  fullWidth
                  defaultValue="Miami"
                  size="small"
                  sx={{ mt: 0.5 }}
                >
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
              <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Aseguradora</Typography>
                <CustomTextField
                  select
                  fullWidth
                  defaultValue="Ferretera"
                  size="small"
                  sx={{ mt: 0.5 }}
                >
                  <MenuItem value="Humano">Humano</MenuItem>
                </CustomTextField>
              </Grid>
              
            </Grid>
          </Grid>
          
          {/* Botones de contacto */}
          {/* <Grid item xs={12} md={2} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <IconButton size="small" sx={{ bgcolor: 'success.main', color: 'white', '&:hover': { bgcolor: 'success.dark' }, mb: 1 }}>
              <PhoneIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" sx={{ bgcolor: 'info.main', color: 'white', '&:hover': { bgcolor: 'info.dark' } }}>
              <EmailIcon fontSize="small" />
            </IconButton>
          </Grid> */}
        </Grid>

        {/* Tabs */}
        <Box sx={{ width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={valueTap} onChange={handleChange} aria-label='basic tabs example'>
              <Tab label='Servicios' {...a11yProps(0)} />
              <Tab label='Resultados' {...a11yProps(1)} />
              <Tab label='Indicaciones' {...a11yProps(2)} />
            </Tabs>
          </Box>

          {/* Tab Panel - Servicios */}
          <TabPanel value={valueTap} index={0}>
            <ServiciosTab serviciosData={serviciosData} />
          </TabPanel>

          {/* Tab Panel - Resultados */}
          <TabPanel value={valueTap} index={1}>
            <ResultadosTab
              resultadosData={resultadosData}
              mesFilter={mesFilter}
              setMesFilter={setMesFilter}
              anoFilter={anoFilter}
              setAnoFilter={setAnoFilter}
              estadoFilter={estadoFilter}
              setEstadoFilter={setEstadoFilter}
              tipoFilter={tipoFilter}
              setTipoFilter={setTipoFilter}
              rowsPerPage={rowsPerPage}
              setRowsPerPage={setRowsPerPage}
            />
          </TabPanel>

          {/* Tab Panel - Indicaciones */}
          <TabPanel value={valueTap} index={2}>
            <IndicacionesTab
              indicacionesData={indicacionesData}
              mesFilter={mesFilter}
              setMesFilter={setMesFilter}
              anoFilter={anoFilter}
              setAnoFilter={setAnoFilter}
              estadoFilter={estadoFilter}
              setEstadoFilter={setEstadoFilter}
              tipoFilter={tipoFilter}
              setTipoFilter={setTipoFilter}
              rowsPerPage={rowsPerPage}
              setRowsPerPage={setRowsPerPage}
            />
          </TabPanel>
        </Box>
      </CardContent>
    </Dialog>
  );
};

export default DetalleClienteDialog;