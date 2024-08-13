// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
//import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'

// Type Imports
import type { FiltroVertificacionDeTicketsType } from '@/components/Tickets/VerificacionDeTickets/FiltroDeVerificacionDeTickets/FiltroVertificacionDeTicketsType'
import { CardContent, Button } from '@mui/material'

import DialogValidarTicket from '@/components/Tickets/VerificacionDeTickets/DialogValidarTicket'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetSucursales /*GetOperators,*/ } from '@/libs/Sorteo/GanadoresSorteoInstantaneosRequest'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

type SucursalSchema = {
  rnc?: string
  nombre?: string
  empresaid?: number
  direccion1?: string
  direccion2?: string
  direccion3?: string
  status?: string
  country?: string
  estado?: string
  city?: string
}

const FiltroVerificacionDeTickets = ({ TicketsAValidar }: { TicketsAValidar: any }) => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const ActualCompany = {
    realRNC: valor.rnc,
    companyName: valor.empresaName
  }

  // States valor actual de filtros
  const [empresa, setEmpresa] = useState<FiltroVertificacionDeTicketsType['empresas']>(null)
  const [cliente, setClientes] = useState<FiltroVertificacionDeTicketsType['clientes']>(null)
  const [busqueda, setBusqueda] = useState<FiltroVertificacionDeTicketsType['busqueda']>(null)

  // Listados de opciones de filtros
  const [sucursales, setSucursal] = useState<SucursalSchema[]>([])

  // calling filters options datas
  const SucursalesRequest = UseFidelizacionHook(GetSucursales, ActualCompany)
  const [modalOpen, setModalOpen] = useState(false)

  // const OperatorsRequest = UseFidelizacionHook(GetOperators, ActualCompany)

  useEffect(() => {
    if (SucursalesRequest.data) {
      setSucursal(SucursalesRequest.data)
    }
  }, [SucursalesRequest])

  // useEffect(() => {
  //   setOperators(OperatorsRequest.data as OperatorsSchema)
  // }, [OperatorsRequest])

  return (
    <>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-2'>
        <Grid container spacing={6}>
          <Grid item xs={12} sm={6} md={3} lg={3.4}>
            <CustomTextField
              select
              fullWidth
              label={TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.empresa}
              required
              id='select-company'
              value={empresa}
              onChange={e => setEmpresa(e.target.value)}
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=' '>GULFSTREAM PETROLEUM DOMINICANA SRL</MenuItem>
              {sucursales.map(sucursal => {
                return (
                  <MenuItem key={sucursal.empresaid} value={sucursal.empresaid}>
                    {sucursal.nombre}
                  </MenuItem>
                )
              })}
            </CustomTextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3} lg={3.4}>
            <CustomTextField
              select
              fullWidth
              label={TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.cliente}
              required
              id='select-company'
              value={cliente}
              onChange={e => setClientes(e.target.value)}
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Selecciona Terminal</MenuItem>
              {sucursales.map(sucursal => {
                return (
                  <MenuItem key={sucursal.empresaid} value={sucursal.empresaid}>
                    {sucursal.nombre}
                  </MenuItem>
                )
              })}
            </CustomTextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4.4}>
            <CustomTextField
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              fullWidth
              required
              id='ticketNumber'
              label={TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.busqueda}
              placeholder={TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.busquedaPlaceholder}
              defaultValue=''
              InputProps={{
                startAdornment: <i className='tabler-info-circle' />
              }}
            />
          </Grid>
        </Grid>
      </CardContent>
      <CardContent className='flex justify-between'>
        <Button variant='contained' size='medium' onClick={() => TicketsAValidar(busqueda)}>
          {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.busqueda}
        </Button>

        <Button
          variant='contained'
          size='medium'
          onClick={() => {
            setModalOpen(true)
          }}
        >
          {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.validarTicket}
        </Button>
      </CardContent>
      <DialogValidarTicket open={modalOpen} setOpen={setModalOpen} />
    </>
  )
}

export default FiltroVerificacionDeTickets
