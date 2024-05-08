'use client'
import MyCompany from '@/components/LoyaltyComponents/MiEmpresa/UserComponentStyle'
import {GetUsuariosTerminales} from '@/libs/MiEmpresaApi/UserTerminales'
import TableUsuariosTerminal from '@components/LoyaltyComponents/MiEmpresa/TableUsuariosTerminal'

const UsuariosTerminales = () => {
    return (
        <MyCompany  Fetch={GetUsuariosTerminales} ParamsValue={"130159777"} TableParams={TableUsuariosTerminal}/>
      )
}

export default UsuariosTerminales
