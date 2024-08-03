'use client'
import { Grid } from '@mui/material'
import TableUsuarios from './TableUsuarios'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetUserList } from '@/libs/MiEmpresaApi/UserList'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

export default function UsersList() {
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = UseFidelizacionHook(GetUserList, Values.empresaId)

  const [Data, SetData] = useState([DataRequest])

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  console.log(Data)

  const Refrescardata = () => {
    GetUserList(Values.empresaId).then(res => {
      SetData([])

      setTimeout(() => {
        SetData(res)
      }, 300)
    })
  }

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <TableUsuarios
            UserTerminalesData={Data != null ? Data : []}
            params={useParams()}
            Refrescardata={Refrescardata}
          />
        </Grid>
      </Grid>
    </div>
  )
}
