import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Avatar,
  Typography,
  Grid,
  MenuItem,
  Tabs,
  Tab,
  Box,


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
  const [page, setPage] = useState(1);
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

  const totalPages = Math.ceil(resultadosData.length / rowsPerPage);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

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

      <DialogContent>
        {/* Header y segunda fila en el mismo Grid para alineación */}
        <Grid container spacing={24} sx={{ justifyContent: 'left', alignItems: 'center', maxWidth: 1100, mx: 'auto', mb: 3, mt: 2 }}>
          {/* Foto */}
          <Grid item xs={12} md={2} sx={{ display: 'flex', justifyContent: 'center' }}>
            <Avatar
              sx={{ width: 200, height: 200, boxShadow: 2 }}
              src={data?.avatar}
              alt={data?.nombre}
            />
          </Grid>
          {/* Datos principales */}
          
          <Grid item xs={12} md={8}>
          <Grid item xs={12} md={2} sx={{ display: 'flex', justifyContent: 'center', mb: 0.5 }}>

          {/* Iconos */}
          <div className="flex gap-3">
            <div className="bg-green-400 rounded-full w-10 h-10 flex items-center justify-center text-white">
                <i className='tabler-id' />
            </div>
            <div className="bg-cyan-500 rounded-full w-10 h-10 flex items-center justify-center text-white">
                <i className='tabler-id-badge' />
            </div>
          </div>
          
          </Grid>
            <Grid container spacing={2}>
            
              <Grid item xs={4} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Nombre</Typography>
                <CustomTextField value={data?.nombre} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={4} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Correo Electrónico</Typography>
                <CustomTextField value={data?.email} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={4} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Teléfono</Typography>
                <CustomTextField value={data?.telefono} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={4} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Cédula (ID)</Typography>
                <CustomTextField value={data?.cedula} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              
              {/* Segunda fila: País, Estado, Ciudad, Aseguradora */}
              
              <Grid item xs={4} md={3}>
                <CustomTextField
                  select
                  fullWidth
                  label="País"
                  defaultValue="República Dominicana"
                  size="small"
                >
                  <MenuItem value="República Dominicana">República Dominicana</MenuItem>
                  <MenuItem value="Estados Unidos">Estados Unidos</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={4} md={3}>
                <CustomTextField
                  select
                  fullWidth
                  label="Estado"
                  defaultValue="Florida"
                  size="small"
                >
                  <MenuItem value="Florida">Florida</MenuItem>
                  <MenuItem value="Miami">Miami</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={4} md={3}>
                <CustomTextField
                  select
                  fullWidth
                  label="Ciudad"
                  defaultValue="Miami"
                  size="small"
                >
                  <MenuItem value="Miami">Miami</MenuItem>
                  <MenuItem value="Orlando">Orlando</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={4} md={3}>
                <CustomTextField
                  select
                  fullWidth
                  label="Aseguradora"
                  defaultValue="Ferretera"
                  size="small"
                >
                  <MenuItem value="Ferretera">Ferretera</MenuItem>
                  <MenuItem value="Humano">Humano</MenuItem>
                  <MenuItem value="Universal">Universal</MenuItem>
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
              page={page}
              setPage={setPage}
              rowsPerPage={rowsPerPage}
              setRowsPerPage={setRowsPerPage}
              totalPages={totalPages}
              handlePageChange={handlePageChange}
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
      </DialogContent>
    </Dialog>
  );
};

export default DetalleClienteDialog;