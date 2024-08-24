'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import { GetClienteByEmpresaid, GetEmpresasByEmpresaid } from '@/libs/UserData'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import CustomTextField from '@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

type optionsClientes = {
  clienteid: number
  nombre: string
  rnc: string
}[]

type optionsEmpresas = {
  empresaid: number
  nombre: string
  rnc: string
}[]

type DatosClienteTicketsProps = {
  clienteid: number
  empresaid: number
}

const DatosClienteTickets = ({ clienteid, empresaid }: DatosClienteTicketsProps) => {
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const optionsClientes = UseFidelizacionHook(GetClienteByEmpresaid, Values.empresaId).data as optionsClientes
  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, Values.empresaId).data as optionsEmpresas

  const [cliente, Setcliente] = useState<number>(clienteid)
  const [empresa, SetEmpresa] = useState<number>(empresaid)
  const params = useParams()

  useEffect(() => {
    Setcliente(clienteid)
  }, [clienteid])

  useEffect(() => {
    SetEmpresa(empresaid)
  }, [empresaid])

  return (
    <Card style={{ width: 700 }}>
      <CardHeader
        title={TraduccionPages(params)?.Tickets.CardAuditoria.Titulo3}
        action={<Typography variant='subtitle2' color='text.disabled'></Typography>}
      />
      <CardContent className='flex justify-between flex-wrap gap-4'>
        <Grid container spacing={4}>
          <Grid item xs={6} md={5} className='flex gap-4 items-center'>
            <CustomTextField
              select
              label={TraduccionPages(params)?.Tickets.CardAuditoria.Empresa}
              value={empresa}
              className='is-[1200px]'
              disabled
            >
              {optionsEmpresas.map(option => (
                <MenuItem key={option.empresaid} value={option.empresaid}>
                  {option.nombre}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={6} md={5} className='flex gap-4 items-center'>
            <CustomTextField
              label={TraduccionPages(params)?.Tickets.CardAuditoria.Cliente}
              select
              value={cliente}
              className='is-[1000px]'
              disabled
            >
              {optionsClientes.map(option => (
                <MenuItem key={option.clienteid} value={option.clienteid}>
                  {option.nombre}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default DatosClienteTickets
