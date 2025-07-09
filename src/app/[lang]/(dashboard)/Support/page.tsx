'use client'

import SolicitudesProveedoresPage from '@/components/support/SolicitudesProveedor'
import TableSolicitudesComponent from '@/components/support/TableSolicitudesComponent'
import React, { useEffect, useState } from 'react';

const Solicitudes = () => {
  const [tipoUsuariO, setTipoUsuariO] = useState<string | null>(null);

  useEffect(() => {
    const values = localStorage.getItem('Values');
    const tipo = values ? JSON.parse(values).tipoUsuariO : null;

    setTipoUsuariO(tipo);
  }, []);

  return tipoUsuariO === 'c'
    ? <TableSolicitudesComponent />
    : <SolicitudesProveedoresPage />;
}

export default Solicitudes;

