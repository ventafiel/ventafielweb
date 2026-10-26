'use client'

import { useAtomValue } from 'jotai'

import { paramsNavigationLc } from '@/components/LineaDeCredito/Provedor/Cliente/atoms'
import SolicitudTarjetaOrdenesTable from './SolicitudTarjetaOrdenesTable'

type Props = {
  /** En detalle de cliente (proveedor) filtra por el cliente seleccionado. En false muestra todas las solicitudes de la empresa. */
  filterByCliente?: boolean
}

const SolicitudTarjetaTab = ({ filterByCliente = true }: Props) => {
  const params = useAtomValue(paramsNavigationLc)
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const isProveedor = valor.tipoUsuariO === 'p'

  const clienteIdFilter =
    isProveedor && filterByCliente && params.clienteId ? params.clienteId : undefined

  return <SolicitudTarjetaOrdenesTable clienteIdFilter={clienteIdFilter} />
}

export default SolicitudTarjetaTab
