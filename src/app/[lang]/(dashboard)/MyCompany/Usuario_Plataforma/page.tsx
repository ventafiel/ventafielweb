'use client'
import MyCompany from '@/components/LoyaltyComponents/MiEmpresa/UserComponentStyle'
import {GetUsuariosPlataforma} from '@/libs/MiEmpresaApi/UserTerminales'
import TableUsuariosPlataforma from '@components/LoyaltyComponents/MiEmpresa/TableUsuariosPlataforma'

const UsuariosTerminales = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
    return (
        <MyCompany  Fetch={GetUsuariosPlataforma} ParamsValue={valor.rnc} TableParams={TableUsuariosPlataforma}/>
      )
}

export default UsuariosTerminales
