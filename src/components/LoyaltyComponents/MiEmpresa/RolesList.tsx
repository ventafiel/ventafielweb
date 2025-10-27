'use client'
import { Grid } from '@mui/material'
import TableRolessPlataforma from './TableRoles'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetRolesByCliente, GetRolesList } from '@/libs/MiEmpresaApi/UserList'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

export default function RolesList() {
  const Values = JSON.parse(localStorage.getItem('Values')!)
  const { tipoUsuariO } = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = (tipoUsuariO == 'c') ? UseFidelizacionHook(GetRolesByCliente, Values.clienteId) : UseFidelizacionHook(GetRolesList, Values.empresaId)

  const [Data, SetData] = useState([DataRequest])

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  const Refrescardata = () => {

    (tipoUsuariO == 'c') ? GetRolesByCliente(Values.clienteId) : GetRolesList(Values.empresaId).then(resp => {
      SetData([])
      setTimeout(() => {
        SetData(resp)
      }, 300)
    })

    // const DataRequest = UseFidelizacionHook(GetRolesList, Values.empresaId)

    // // const DataRequest = UseFidelizacionHook(GetRolesList, Values.empresaId)
    // if (DataRequest.data && typeof DataRequest.data === 'object') {
    //   SetData(...[DataRequest.data])
    // }

    // })
  }

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <TableRolessPlataforma
            UserTerminalesData={Data != null ? Data : []}
            params={useParams()}
            Refrescardata={Refrescardata}
          />
        </Grid>
      </Grid>
    </div>
  )
}
