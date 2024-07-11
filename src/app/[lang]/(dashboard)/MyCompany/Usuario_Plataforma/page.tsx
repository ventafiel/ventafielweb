'use client'
import MyCompany from '@/components/LoyaltyComponents/MiEmpresa/UserComponentStyle'
import { GetUsuariosPlataforma } from '@/libs/MiEmpresaApi/UserTerminales'
import TableUsuariosPlataforma from '@components/LoyaltyComponents/MiEmpresa/TableUsuariosPlataforma'
import { useParams } from 'next/navigation'

const UsuariosTerminales = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  return (
    <MyCompany
      Fetch={GetUsuariosPlataforma}
      ParamsValue={valor.rnc}
      TableParams={TableUsuariosPlataforma}
      params={useParams()}
    />
  )
}

export default UsuariosTerminales
