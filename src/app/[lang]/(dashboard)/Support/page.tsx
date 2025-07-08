import SolicitudesProveedoresPage from '@/components/support/SolicitudesProveedor'
import TableSolicitudesComponent from '@/components/support/TableSolicitudesComponent'
import React from 'react';

const Solicitudes = () => {
  let tipoUsuario = null;

  if (typeof window !== 'undefined') {
    const values = localStorage.getItem('Values');
    
    tipoUsuario = values ? JSON.parse(values).tipoUsuario : null;
  }

  return tipoUsuario === 'c' ? <TableSolicitudesComponent /> : <SolicitudesProveedoresPage />;
}

export default Solicitudes
