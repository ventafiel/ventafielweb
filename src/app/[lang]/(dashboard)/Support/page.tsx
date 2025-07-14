/**
 * Página de soporte (Support)
 *
 * Este componente determina el tipo de usuario (cliente o proveedor) leyendo el valor 'tipoUsuariO' desde localStorage.
 * Dependiendo del tipo:
 *   - Si el usuario es un cliente ('c'), se muestra la tabla de solicitudes del cliente (TableSolicitudesComponent).
 *   - Si el usuario es proveedor (cualquier otro valor), se muestra la página de solicitudes para proveedores (SolicitudesProveedoresPage).
 *
 * El valor de 'tipoUsuariO' se obtiene de localStorage bajo la clave 'Values', que debe ser un objeto JSON con la propiedad 'tipoUsuariO'.
 */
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

