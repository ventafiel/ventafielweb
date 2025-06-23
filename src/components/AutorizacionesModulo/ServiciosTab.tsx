import React from 'react';
import { TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton } from '@mui/material';
import MessageIcon from '@mui/icons-material/Message';

interface ServiciosTabProps {
  serviciosData: { id: number; solicitud: string; tipo: string; fecha: string }[];
}

const ServiciosTab: React.FC<ServiciosTabProps> = ({ serviciosData }) => (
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
);

export default ServiciosTab;
