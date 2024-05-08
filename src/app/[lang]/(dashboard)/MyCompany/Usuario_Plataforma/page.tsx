'use client'
import MyCompany from '@/components/LoyaltyComponents/MiEmpresa/UserComponentStyle'
import {GetUsuariosPlataforma} from '@/libs/MiEmpresaApi/UserTerminales'
import TableUsuariosPlataforma from '@components/LoyaltyComponents/MiEmpresa/TableUsuariosPlataforma'

const UsuariosTerminales = () => {
    return (
        <MyCompany  Fetch={GetUsuariosPlataforma} ParamsValue={"130159777"} TableParams={TableUsuariosPlataforma}/>
      )
}

export default UsuariosTerminales
