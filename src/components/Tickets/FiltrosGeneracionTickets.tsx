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
import { useState } from 'react'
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

type ParametrosPostAttributes = 'clienteid' | 'empresaid'

const FiltrosGeneracionTickets = ({
  FiltroChange
}: {
  FiltroChange: <K extends ParametrosPostAttributes>(key: K, value: number) => void
}) => {
  const Values = JSON.parse(localStorage.getItem('Values')!)
  const params = useParams()

  const optionsClientes = UseFidelizacionHook(GetClienteByEmpresaid, Values.empresaId).data as optionsClientes
  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, Values.empresaId).data as optionsEmpresas

  const [cliente, Setcliente] = useState<number>(optionsClientes[0]?.clienteid)
  const [empresa, SetEmprea] = useState<number>(optionsEmpresas[0]?.empresaid)

  const handleInputChange = <K extends ParametrosPostAttributes>(key: K, value: number) => {
    FiltroChange(key, value)
    if (key === 'clienteid') Setcliente(value)
    if (key === 'empresaid') SetEmprea(value)
  }

  return (
    <Card style={{ width: 700 }}>
      <CardHeader
        title={TraduccionPages(params)?.Tickets.CardAuditoria.Titulo2}
        action={<Typography variant='subtitle2' color='text.disabled'></Typography>}
      />
      <CardContent className='flex justify-between flex-wrap gap-4'>
        <Grid container spacing={4}>
          <Grid item xs={6} md={5} className='flex gap-4 items-center'>
            <CustomTextField
              select
              label={TraduccionPages(params)?.Tickets.CardAuditoria.Empresa}
              value={empresa}
              onChange={e => handleInputChange('empresaid', Number(e.target.value))}
              className='is-[1200px]'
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
              onChange={e => handleInputChange('clienteid', Number(e.target.value))}
              className='is-[1000px]'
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

export default FiltrosGeneracionTickets
