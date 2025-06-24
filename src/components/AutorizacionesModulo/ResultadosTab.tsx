import React from 'react';
import { Box, FormControl, InputLabel, Select, MenuItem, Button, TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Typography, Pagination } from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import AddIcon from '@mui/icons-material/Add';

interface ResultadosTabProps {
  resultadosData: { id: number; archivo: string; tipo: string; fecha: string }[];
  mesFilter: string;
  setMesFilter: (v: string) => void;
  anoFilter: string;
  setAnoFilter: (v: string) => void;
  estadoFilter: string;
  setEstadoFilter: (v: string) => void;
  tipoFilter: string;
  setTipoFilter: (v: string) => void;
  page: number;
  setPage: (v: number) => void;
  rowsPerPage: number;
  setRowsPerPage: (v: number) => void;
  totalPages: number;
  handlePageChange: (e: React.ChangeEvent<unknown>, v: number) => void;
}

const ResultadosTab: React.FC<ResultadosTabProps> = ({
  resultadosData,
  mesFilter,
  setMesFilter,
  anoFilter,
  setAnoFilter,
  estadoFilter,
  setEstadoFilter,
  tipoFilter,
  setTipoFilter,
  page,
  rowsPerPage,
  setRowsPerPage,
  totalPages,
  handlePageChange
}) => {
  const months = [
    { value: '1', label: 'Enero' },
    { value: '2', label: 'Febrero' },
    { value: '3', label: 'Marzo' },
    { value: '4', label: 'Abril' },
    { value: '5', label: 'Mayo' },
    { value: '6', label: 'Junio' },
    { value: '7', label: 'Julio' },
    { value: '8', label: 'Agosto' },
    { value: '9', label: 'Septiembre' },
    { value: '10', label: 'Octubre' },
    { value: '11', label: 'Noviembre' },
    { value: '12', label: 'Diciembre' }
  ];
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  return (
  <>
    {/* Filtros */}
    <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Mes</InputLabel>
        <Select value={mesFilter} label="Mes" onChange={e => setMesFilter(e.target.value)}>
          <MenuItem value="">Todos</MenuItem>
          {months.map(month => (
            <MenuItem key={month.value} value={month.value}>{month.label}</MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Año</InputLabel>
        <Select value={anoFilter} label="Año" onChange={e => setAnoFilter(e.target.value)}>
          <MenuItem value="">Todos</MenuItem>
          {years.map(year => (
            <MenuItem key={year} value={year}>{year}</MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Estado</InputLabel>
        <Select value={estadoFilter} label="Estado" onChange={e => setEstadoFilter(e.target.value)}>
          <MenuItem value="">Todos</MenuItem>
          <MenuItem value="completado">Completado</MenuItem>
          <MenuItem value="pendiente">Pendiente</MenuItem>
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Tipo</InputLabel>
        <Select value={tipoFilter} label="Tipo" onChange={e => setTipoFilter(e.target.value)}>
          <MenuItem value="">Todos</MenuItem>
          <MenuItem value="sangre">Análisis de Sangre</MenuItem>
          <MenuItem value="orina">Análisis de Orina</MenuItem>
        </Select>
      </FormControl>
      <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 1 }}>
        <Button variant="outlined" size="small" startIcon={<FileDownloadIcon />}>Export</Button>
        <Button variant="contained" size="small" startIcon={<AddIcon />}>Subir Resultados</Button>
      </Box>
    </Box>
    {/* Selector de filas por página */}
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      <FormControl size="small" sx={{ minWidth: 60 }}>
        <Select value={rowsPerPage} onChange={e => setRowsPerPage(Number(e.target.value))} sx={{ '& .MuiSelect-select': { py: 1 } }}>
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
            .map(row => (
              <TableRow key={row.id}>
                <TableCell>
                  <IconButton size="small" color="primary">
                    <FileDownloadIcon fontSize="small" />
                  </IconButton>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 24, height: 24, backgroundColor: '#e3f2fd', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
  </>
)};

export default ResultadosTab;
