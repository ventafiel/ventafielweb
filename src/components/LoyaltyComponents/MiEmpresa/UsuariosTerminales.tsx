'use client'
import MyCompany from '@/components/LoyaltyComponents/MiEmpresa/UserComponentStyle'
import { GetUsuariosTerminales } from '@/libs/MiEmpresaApi/UserTerminales'
import TableUsuariosTerminal from '@components/LoyaltyComponents/MiEmpresa/TableUsuariosTerminal'
import { useParams } from 'next/navigation'

const UsuariosTerminales = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  return (
    <MyCompany
      Fetch={GetUsuariosTerminales}
      ParamsValue={valor.rnc}
      TableParams={TableUsuariosTerminal}
      params={useParams()}
    />
  )
}

export default UsuariosTerminales
