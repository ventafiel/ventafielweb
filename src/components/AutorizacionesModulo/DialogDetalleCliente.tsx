import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  IconButton,
  Avatar,
  Typography,
  Grid,
  Tabs,
  Tab,
  Box,
  CardContent,
  MenuItem,
  CircularProgress,
  FormControl,
  Select,
} from '@mui/material';
import {
  Close as CloseIcon,
} from '@mui/icons-material';

import ResultadosTab from './ResultadosTab';
import IndicacionesTab from './IndicacionesTab';
import ServiciosTab from './ServiciosTab';
import DocumentosPerfilModal from './DocumentosPerfilModal';
import CustomTextField from '@/@core/components/mui/TextField';
import type { AutorizacionesType, SolicitudMedicaType } from '@/types/apps/MisReferidosType/MisReferidosType';
import { GetSolicitudesMedicasByPacienteId, GetArchivosMedicosByPacienteId, getAseguradorasByEmpresaId, updateAseguradoraPaciente } from '@/libs/Autorizaciones/AutorizacionesApi';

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
  data?: AutorizacionesType | null;
}

const DetalleClienteDialog: React.FC<DetalleClienteDialogProps> = ({
  open,
  onClose,
  data
}) => {
  // Función auxiliar para obtener IdProfile con diferentes variantes del nombre
  const getIdProfile = () => {
    if (!data) return undefined;

    return (data as any).IdProfile || (data as any).idProfile || (data as any).idPerfil || (data as any).IdPerfil || data.IdProfile;
  };

  const [valueTap, setValueTap] = useState(0);
  const [mesFilter, setMesFilter] = useState('');
  const [anoFilter, setAnoFilter] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [tipoFilter, setTipoFilter] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [serviciosData, setServiciosData] = useState<SolicitudMedicaType[]>([]);
  const [resultadosData, setResultadosData] = useState<any[]>([]);
  const [indicacionesData, setIndicacionesData] = useState<any[]>([]);
  const [loadingServicios, setLoadingServicios] = useState(false);
  const [aseguradoras, setAseguradoras] = useState<any[]>([]);
  const [selectedAseguradoraId, setSelectedAseguradoraId] = useState<number | ''>('');
  const [loadingAseguradoras, setLoadingAseguradoras] = useState(false);
  const [savingAseguradora, setSavingAseguradora] = useState(false);
  const [openDocumentosModal, setOpenDocumentosModal] = useState(false);
  const [tipoDocumentoInicial, setTipoDocumentoInicial] = useState<'ID' | 'Seguro Medico' | null>(null);

  // Cargar datos cuando se abre el dialog y hay un paciente seleccionado
  useEffect(() => {
    const idPaciente = data?.pacienteId || data?.Id

    if (open && idPaciente) {
      loadServicios();
      loadResultados();
      loadIndicaciones();
      loadAseguradoras();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, data?.pacienteId, data?.Id]);

  // Cargar aseguradoras disponibles y establecer la seleccionada
  useEffect(() => {
    if (open && aseguradoras.length > 0 && data?.aseguradora) {
      // Buscar la aseguradora por ID o por nombre
      let aseguradoraEncontrada;

      // Si aseguradora es un número, buscar por ID
      if (typeof data.aseguradora === 'number') {
        aseguradoraEncontrada = aseguradoras.find(
          (aseg) => aseg.aseguradoraID === data.aseguradora
        );
      } else {
        // Si es una cadena, buscar por nombre
        const aseguradoraNombre = String(data.aseguradora).toLowerCase();

        aseguradoraEncontrada = aseguradoras.find(
          (aseg) => aseg.nombreComercial?.toLowerCase() === aseguradoraNombre ||
                     aseg.razonSocial?.toLowerCase() === aseguradoraNombre
        );
      }

      if (aseguradoraEncontrada?.aseguradoraID) {
        setSelectedAseguradoraId(aseguradoraEncontrada.aseguradoraID);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, aseguradoras, data?.aseguradora]);

  const loadServicios = async () => {
    const idPaciente = data?.pacienteId || data?.Id

    if (!idPaciente) return

    setLoadingServicios(true)

    try {
      const response = await GetSolicitudesMedicasByPacienteId(idPaciente)

      setServiciosData(response || [])
    } catch (error) {
      setServiciosData([])
    } finally {
      setLoadingServicios(false)
    }
  }

  const loadResultados = async () => {
    const idPaciente = data?.pacienteId || data?.Id

    if (!idPaciente) return


    try {
      const response = await GetArchivosMedicosByPacienteId(idPaciente)

      // Filtrar por tipo = 1 (Resultados) y excluir los que tienen tipo null
      const filteredData = (response || []).filter((archivo: any) => archivo.tipo === 1)

      // Mapear los datos del API al formato esperado por el componente
      const mappedData = filteredData.map((archivo: any) => ({
        id: archivo.archivoMedicoId,
        titulo: archivo.titulo || '',
        fecha: archivo.fechaSubida || '', // Mantener la fecha original en formato ISO
        urlArchivo: archivo.urlArchivo || '',
        archivoMedicoId: archivo.archivoMedicoId,
        pacienteId: archivo.pacienteId,
        tipo: archivo.tipo,
        medicoId: archivo.medicoId || null
      }))

      setResultadosData(mappedData)
    } catch (error) {
      setResultadosData([])
    }
  }

  const loadIndicaciones = async () => {
    const idPaciente = data?.pacienteId || data?.Id

    if (!idPaciente) return


    try {
      const response = await GetArchivosMedicosByPacienteId(idPaciente)

      // Filtrar por tipo = 2 (Indicaciones) y excluir los que tienen tipo null
      const filteredData = (response || []).filter((archivo: any) => archivo.tipo === 2)

      // Mapear los datos del API al formato esperado por el componente
      const mappedData = filteredData.map((archivo: any) => ({
        id: archivo.archivoMedicoId,
        titulo: archivo.titulo || '',
        fecha: archivo.fechaSubida || '', // Mantener la fecha original en formato ISO
        urlArchivo: archivo.urlArchivo || '',
        archivoMedicoId: archivo.archivoMedicoId,
        pacienteId: archivo.pacienteId,
        tipo: archivo.tipo,
        medicoId: archivo.medicoId || null
      }))

      setIndicacionesData(mappedData)
    } catch (error) {
      setIndicacionesData([])
    }
  }

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValueTap(newValue);
  };

  const loadAseguradoras = async () => {
    setLoadingAseguradoras(true);

    try {
      const values = localStorage.getItem('Values');
      const empresaId = values ? JSON.parse(values).empresaId : 0;

      if (!empresaId) {
        setAseguradoras([]);

        return;
      }

      const response = await getAseguradorasByEmpresaId(empresaId);

      // Filtrar solo las aseguradoras activas
      const aseguradorasActivas = (response || []).filter((aseg: any) => aseg.estatus === 'ACT');

      setAseguradoras(aseguradorasActivas || []);
    } catch (error) {
      setAseguradoras([]);
    } finally {
      setLoadingAseguradoras(false);
    }
  };

  const handleAseguradoraChange = async (event: any) => {
    const value = event.target.value;
    const newAseguradoraId = value === '' ? null : Number(value);
    const idPaciente = data?.pacienteId || data?.Id;

    if (!idPaciente || !newAseguradoraId) return;

    setSavingAseguradora(true);

    try {
      await updateAseguradoraPaciente(idPaciente, newAseguradoraId);
      setSelectedAseguradoraId(newAseguradoraId);

      // Actualizar el dato local para reflejar el cambio

      if (data) {
        const aseguradoraSeleccionada = aseguradoras.find(
          (aseg) => aseg.aseguradoraID === newAseguradoraId
        );

        if (aseguradoraSeleccionada) {
          data.aseguradora = aseguradoraSeleccionada.nombreComercial;
        }
      }
    } catch (error) {
      alert('Error al actualizar la aseguradora del paciente');
      console.error('Error al actualizar aseguradora:', error);
    } finally {
      setSavingAseguradora(false);
    }
  };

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
            ID #{data?.pacienteId || data?.Id || 'N/A'}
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
              src={data?.foto || undefined}
              alt={data?.nombres || 'Usuario'}
            >
              {!data?.foto && data?.nombres ? data.nombres.charAt(0).toUpperCase() : 'U'}
            </Avatar>
          </Grid>
          {/* Datos principales */}

          <Grid item xs={12} md={10}>
            <div className="flex gap-3 mb-4">
              <div
                className="rounded-full w-10 h-10 flex items-center justify-center"
                style={{
                  backgroundColor: '#28C76F29',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.1)';
                  e.currentTarget.style.backgroundColor = '#28C76F40';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.backgroundColor = '#28C76F29';
                }}
                onClick={() => {
                  setTipoDocumentoInicial('ID');
                  setOpenDocumentosModal(true);
                }}
                title="Ver Cédula"
              >
                <i className="tabler-id" style={{ color: '#28C76F' }} />
              </div>

              <div
                className="rounded-full w-10 h-10 flex items-center justify-center"
                style={{
                  backgroundColor: '#00BAD129',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.1)';
                  e.currentTarget.style.backgroundColor = '#00BAD140';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.backgroundColor = '#00BAD129';
                }}
                onClick={() => {
                  setTipoDocumentoInicial('Seguro Medico');
                  setOpenDocumentosModal(true);
                }}
                title="Ver Seguro Médico"
              >
                <i className="tabler-id-badge" style={{ color: '#00BAD1' }} />
              </div>
            </div>

            <Grid container spacing={2}>

              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Nombre</Typography>
                <CustomTextField value={data?.nombres || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Correo Electrónico</Typography>
                <CustomTextField value={data?.correo || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Teléfono</Typography>
                <CustomTextField value={data?.telefono || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Cédula (ID)</Typography>
                <CustomTextField value={data?.cedula || ''} size="small" fullWidth disabled InputProps={{ readOnly: true }} sx={{ mt: 0.5 }} />
              </Grid>

              {/* Segunda fila: País, Estado, Ciudad, Aseguradora */}

              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>País</Typography>
                <CustomTextField
                  value={data?.pais || "República Dominicana"}
                  size="small"
                  fullWidth
                  disabled
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 0.5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Estado</Typography>
                <CustomTextField
                  value={data?.estado || "Santo Domingo"}
                  size="small"
                  fullWidth
                  disabled
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 0.5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Ciudad</Typography>
                <CustomTextField
                  value={data?.ciudad || "Santo Domingo"}
                  size="small"
                  fullWidth
                  disabled
                  InputProps={{ readOnly: true }}
                  sx={{ mt: 0.5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="subtitle2" color="textSecondary" sx={{ fontWeight: 'bold', fontSize: 14 }}>Aseguradora</Typography>
                {loadingAseguradoras ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                    <CircularProgress size={20} />
                  </Box>
                ) : (
                  <FormControl fullWidth size="small" sx={{ mt: 0.5 }}>
                    <Select
                      value={selectedAseguradoraId === '' ? '' : String(selectedAseguradoraId)}
                      onChange={handleAseguradoraChange}
                      disabled={savingAseguradora}
                      displayEmpty
                    >
                      <MenuItem value="">
                        <em>Seleccionar aseguradora</em>
                      </MenuItem>
                      {aseguradoras.map((aseguradora) => (
                        <MenuItem key={aseguradora.aseguradoraID} value={String(aseguradora.aseguradoraID)}>
                          {aseguradora.nombreComercial || aseguradora.razonSocial}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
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
            <ServiciosTab
              serviciosData={serviciosData}
              loading={loadingServicios}
              onRefresh={loadServicios}
            />
          </TabPanel>

          {/* Tab Panel - Resultados */}
          <TabPanel value={valueTap} index={1}>
            <ResultadosTab
              resultadosData={resultadosData}
              pacienteId={data?.pacienteId || data?.Id}
              IdProfile={getIdProfile()}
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
              onRefresh={loadResultados}
            />
          </TabPanel>

          {/* Tab Panel - Indicaciones */}
          <TabPanel value={valueTap} index={2}>
            <IndicacionesTab
              indicacionesData={indicacionesData}
              pacienteId={data?.pacienteId || data?.Id}
              IdProfile={getIdProfile()}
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
              onRefresh={loadIndicaciones}
            />
          </TabPanel>
        </Box>
      </CardContent>

      {/* Modal de Documentos del Perfil */}
      <DocumentosPerfilModal
        open={openDocumentosModal}
        onClose={() => {
          setOpenDocumentosModal(false);
          setTipoDocumentoInicial(null);
        }}
        idPerfil={data?.pacienteId || data?.Id || null}
        tipoDocumentoInicial={tipoDocumentoInicial}
      />
    </Dialog>
  );
};

export default DetalleClienteDialog;
