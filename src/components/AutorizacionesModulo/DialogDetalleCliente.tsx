import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Avatar,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Tabs,
  Tab,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Pagination,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Close as CloseIcon,
 
  Phone as PhoneIcon,
  Email as EmailIcon,
  Message as MessageIcon,
  FileDownload as FileDownloadIcon,
  Add as AddIcon
} from '@mui/icons-material';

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
          <Typography variant="h6" sx={{ flex: 1, textAlign: 'center', fontWeight: 500 }}>Detalle de Cliente</Typography>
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
        <Grid container spacing={24} sx={{ justifyContent: 'center', alignItems: 'center', maxWidth: 1100, mx: 'auto', mb: 3, mt: 2 }}>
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
            <Grid container spacing={8}>
              <Grid item xs={12} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Nombre</Typography>
                <TextField value={data?.nombre || 'Arturo Balaguer'} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Correo Electrónico</Typography>
                <TextField value={data?.email || 'terroso@entrenosbusiness.com'} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Teléfono</Typography>
                <TextField value={data?.telefono || '809-123-4567'} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 400, fontSize: 14 }}>Cédula (ID)</Typography>
                <TextField value={data?.cedula || '214-31654-6'} size="small" fullWidth InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              {/* Segunda fila: País, Estado, Ciudad, Aseguradora */}
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  fullWidth
                  label="País"
                  defaultValue="República Dominicana"
                  size="small"
                >
                  <MenuItem value="República Dominicana">República Dominicana</MenuItem>
                  <MenuItem value="Estados Unidos">Estados Unidos</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Estado"
                  defaultValue="Florida"
                  size="small"
                >
                  <MenuItem value="Florida">Florida</MenuItem>
                  <MenuItem value="Miami">Miami</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Ciudad"
                  defaultValue="Miami"
                  size="small"
                >
                  <MenuItem value="Miami">Miami</MenuItem>
                  <MenuItem value="Orlando">Orlando</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Aseguradora"
                  defaultValue="Ferretera"
                  size="small"
                >
                  <MenuItem value="Ferretera">Ferretera</MenuItem>
                  <MenuItem value="Humano">Humano</MenuItem>
                  <MenuItem value="Universal">Universal</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </Grid>
          {/* Botones de contacto */}
          <Grid item xs={12} md={2} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <IconButton size="small" sx={{ bgcolor: 'success.main', color: 'white', '&:hover': { bgcolor: 'success.dark' }, mb: 1 }}>
              <PhoneIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" sx={{ bgcolor: 'info.main', color: 'white', '&:hover': { bgcolor: 'info.dark' } }}>
              <EmailIcon fontSize="small" />
            </IconButton>
          </Grid>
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
            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ACCIÓN</TableCell>
                    <TableCell>NOMBRE DEL ARCHIVO O TÍTULO</TableCell>
                    <TableCell>TIPO</TableCell>
                    <TableCell>FECHA</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {serviciosData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <IconButton size="small">
                          <MessageIcon />
                        </IconButton>
                      </TableCell>
                      <TableCell>{row.solicitud}</TableCell>
                      <TableCell>{row.tipo}</TableCell>
                      <TableCell>{row.fecha}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* Tab Panel - Resultados */}
          <TabPanel value={valueTap} index={1}>
            {/* Filtros */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Mes</InputLabel>
                <Select
                  value={mesFilter}
                  label="Mes"
                  onChange={(e) => setMesFilter(e.target.value)}
                >
                  <MenuItem value="">Todos</MenuItem>
                  <MenuItem value="enero">Enero</MenuItem>
                  <MenuItem value="febrero">Febrero</MenuItem>
                  <MenuItem value="marzo">Marzo</MenuItem>
                </Select>
              </FormControl>
              
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Año</InputLabel>
                <Select
                  value={anoFilter}
                  label="Año"
                  onChange={(e) => setAnoFilter(e.target.value)}
                >
                  <MenuItem value="">Todos</MenuItem>
                  <MenuItem value="2024">2024</MenuItem>
                  <MenuItem value="2023">2023</MenuItem>
                  <MenuItem value="2022">2022</MenuItem>
                </Select>
              </FormControl>
              
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={estadoFilter}
                  label="Estado"
                  onChange={(e) => setEstadoFilter(e.target.value)}
                >
                  <MenuItem value="">Todos</MenuItem>
                  <MenuItem value="completado">Completado</MenuItem>
                  <MenuItem value="pendiente">Pendiente</MenuItem>
                </Select>
              </FormControl>
              
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={tipoFilter}
                  label="Tipo"
                  onChange={(e) => setTipoFilter(e.target.value)}
                >
                  <MenuItem value="">Todos</MenuItem>
                  <MenuItem value="sangre">Análisis de Sangre</MenuItem>
                  <MenuItem value="orina">Análisis de Orina</MenuItem>
                </Select>
              </FormControl>
              
              <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 1 }}>
                <Button 
                  variant="outlined" 
                  size="small" 
                  startIcon={<FileDownloadIcon />}
                >
                  Export
                </Button>
                <Button 
                  variant="contained" 
                  size="small" 
                  startIcon={<AddIcon />}
                >
                  Subir Resultados
                </Button>
              </Box>
            </Box>

            {/* Selector de filas por página */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <FormControl size="small" sx={{ minWidth: 60 }}>
                <Select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  sx={{ '& .MuiSelect-select': { py: 1 } }}
                >
                  <MenuItem value={5}>5</MenuItem>
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ACCIÓN</TableCell>
                    <TableCell>NOMBRE DEL ARCHIVO O TÍTULO</TableCell>
                    <TableCell>TIPO</TableCell>
                    <TableCell>FECHA</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {resultadosData
                    .slice((page - 1) * rowsPerPage, page * rowsPerPage)
                    .map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <IconButton size="small" color="primary">
                          <FileDownloadIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              backgroundColor: '#e3f2fd',
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <FileDownloadIcon sx={{ fontSize: 16, color: '#1976d2' }} />
                          </Box>
                          {row.archivo}
                        </Box>
                      </TableCell>
                      <TableCell>{row.tipo}</TableCell>
                      <TableCell>{row.fecha}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            
            {/* Footer con información de paginación */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
              <Typography variant="body2" color="textSecondary">
                Showing 1 to {Math.min(rowsPerPage, resultadosData.length)} of {resultadosData.length} entries
              </Typography>
              
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size="small"
                showFirstButton
                showLastButton
              />
            </Box>
          </TabPanel>

          {/* Tab Panel - Indicaciones */}
          <TabPanel value={valueTap} index={2}>
            {/* Filtros y barra de acciones */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>Mes</InputLabel>
                <Select
                  value={mesFilter}
                  label="Mes"
                  onChange={(e) => setMesFilter(e.target.value)}
                >
                  <MenuItem value="">Mes</MenuItem>
                  <MenuItem value="enero">Enero</MenuItem>
                  <MenuItem value="febrero">Febrero</MenuItem>
                  <MenuItem value="marzo">Marzo</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>Año</InputLabel>
                <Select
                  value={anoFilter}
                  label="Año"
                  onChange={(e) => setAnoFilter(e.target.value)}
                >
                  <MenuItem value="">Año</MenuItem>
                  <MenuItem value="2025">2025</MenuItem>
                  <MenuItem value="2024">2024</MenuItem>
                  <MenuItem value="2023">2023</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={estadoFilter}
                  label="Estado"
                  onChange={(e) => setEstadoFilter(e.target.value)}
                >
                  <MenuItem value="">Estado</MenuItem>
                  <MenuItem value="activa">Activa</MenuItem>
                  <MenuItem value="completada">Completada</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={tipoFilter}
                  label="Tipo"
                  onChange={(e) => setTipoFilter(e.target.value)}
                >
                  <MenuItem value="">Tipo</MenuItem>
                  <MenuItem value="medicamento">Medicamento</MenuItem>
                  <MenuItem value="dieta">Dieta</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ minWidth: 200, ml: 2 }}>
                <TextField size="small" placeholder="Buscar" fullWidth />
              </Box>
              <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                <Button variant="outlined" size="small" startIcon={<FileDownloadIcon />}>Export</Button>
                <Button variant="contained" size="small" startIcon={<AddIcon />}>+ Subir Indicaciones</Button>
              </Box>
            </Box>
            {/* Selector de filas por página */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <FormControl size="small" sx={{ minWidth: 60 }}>
                <Select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  sx={{ '& .MuiSelect-select': { py: 1 } }}
                >
                  <MenuItem value={5}>5</MenuItem>
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                </Select>
              </FormControl>
            </Box>
            {/* Tabla de indicaciones */}
            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ACCIÓN</TableCell>
                    <TableCell>NOMBRE DEL ARCHIVO O TÍTULO</TableCell>
                    <TableCell>TIPO</TableCell>
                    <TableCell>FECHA</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {indicacionesData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <IconButton size="small">
                          <MessageIcon />
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              backgroundColor: '#f5f5f5',
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <FileDownloadIcon sx={{ fontSize: 16, color: '#757575' }} />
                          </Box>
                          {row.titulo}
                        </Box>
                      </TableCell>
                      <TableCell>{row.tipo}</TableCell>
                      <TableCell>{row.fecha}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default DetalleClienteDialog;