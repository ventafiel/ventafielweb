// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
//import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'

// Type Imports
import type { FilterTicketsType } from '@/components/Tickets/TicketsMainTable/TicketsMainFilters/filterTicketsType'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { /*GetOperators,*/ GetTerminals } from '@/libs/Sorteo/GanadoresSorteoInstantaneosRequest'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { GetClientes } from '@/libs/Tickets/TicketsMain'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'

// import Sucursales from '../../home/Sucursales/page'
//import { data } from '../../../../../components/Comprobantes/TableComprobantes';

// import Sucursales from '../../home/Sucursales/page'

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

interface Client {
  clienteRnc: string
  clienteid: number
  nombreCliente: string
}

// type UsuarioListSchema = {
//   usuarioId?: number
//   usuario?: string
//   turno?: number
//   limite?: number
//   administrador?: string
//   recarga_celular?: number
// }

// type OperatorsSchema = {
//   usuariosList?: UsuarioListSchema[]
//   totalUsers?: number
//   usersAct?: number
//   usersIna?: number
// }
type TerminalsSchema = {
  terminalid?: number
  rnc?: string
  terminal?: string
  serie_Walk?: string
  modelo?: string
  status?: string
  direccion1?: string
  direccion2?: string
  direccion3?: string
  nombre?: string
  realiza_sorteos?: number
}

const FiltersTicketsMain = ({ FilterData }: { FilterData: any }) => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  console.log(valor)

  const ActualCompany = {
    rnc: valor.rnc,
    realRNC: valor.rnc,
    status: 'ACT'
  }

  // States valor actual de filtros
  //const [initDate, setinitDate] = useState<FilterTicketsType['initDate']>(() => new Date())
  //const [endDate, setendDate] = useState<FilterTicketsType['endDate']>(() => new Date())

  const [state, setstate] = useState<FilterTicketsType['state']>(null)
  const [branch, setbranch] = useState<FilterTicketsType['sucursals']>(null)
  const [clients, setclients] = useState<FilterTicketsType['clients']>(null)
  const [terminal, setterminal] = useState<FilterTicketsType['terminal']>(null)
  const [ticketNumber, setticketNumber] = useState<FilterTicketsType['ticketNumber']>(null)
  const [value, setvalue] = useState<FilterTicketsType['value']>(null)
  const [initSequence, setinitSequence] = useState<FilterTicketsType['initSequence']>(null)
  const [endSequence, setendSequence] = useState<FilterTicketsType['endSequence']>(null)
  const [ncf, setncf] = useState<FilterTicketsType['ncf']>(null)
  const [bill, setbill] = useState<FilterTicketsType['bill']>(null)
  const [mes, setMes] = useState<number>(new Date().getMonth() + 1)
  const [year, setYear] = useState<number>(new Date().getFullYear())

  //const [group, setgroup] = useState<FilterStateType['group']>('')
  const [filterCounter, setfilterCounter] = useState(0)

  // Listados de opciones de filtros
  const [sucursales, setSucursal] = useState<SucursalSchema[]>([])

  // const [operators, setOperators] = useState<OperatorsSchema>({})
  const [terminals, setTerminals] = useState<TerminalsSchema[]>([])

  const [clientsCall, setClientsCall] = useState<Client[]>([])

  // calling filters options datas
  const SucursalesRequest = UseFidelizacionHook(GetSucursales, ActualCompany)

  const parametros = {
    empresaid: valor.empresaId,
    estado: 'ACT'
  }

  const ClientesRequest: any = UseFidelizacionHook(GetClientes, parametros)

  // const OperatorsRequest = UseFidelizacionHook(GetOperators, ActualCompany)
  const TerminalsRequest = UseFidelizacionHook(GetTerminals, ActualCompany)

  useEffect(() => {
    if (SucursalesRequest.data) {
      setSucursal(SucursalesRequest.data)
    }
  }, [SucursalesRequest])
  useEffect(() => {
    if (Array.isArray(ClientesRequest.data.clientes)) {
      setClientsCall(ClientesRequest.data.clientes)

      // setClientsCall(data);
    } else {
      console.error('Data is not an array', ClientesRequest.data)
    }
  }, [ClientesRequest])

  // useEffect(() => {
  //   setOperators(OperatorsRequest.data as OperatorsSchema)
  // }, [OperatorsRequest])

  useEffect(() => {
    if (TerminalsRequest.data) {
      setTerminals(TerminalsRequest.data)
    }
  }, [TerminalsRequest])

  useEffect(() => {
    setfilterCounter(filterCounter + 1)

    callfilterData(filterCounter)
  }, [branch, mes, year, state, clients, terminal, ticketNumber, value, initSequence, endSequence, ncf, bill])

  function callfilterData(filterCounter: number) {
    FilterData(
      branch,
      mes,
      year,
      state,
      clients,
      terminal,
      ticketNumber,
      value,
      initSequence,
      endSequence,
      ncf,
      bill,
      filterCounter,

    )
  }

  useEffect(() => { }, [])

  // function onCompanyChange(value: string) {
  //   setcompany(value)
  // }

  //hay que activar esta funcion para hacer funcionar los filtros

  // useEffect(() => {
  //   const filteredData = tableData?.filter(user => {
  //     if (role && user.role !== role) return false
  //     if (plan && user.currentPlan !== plan) return false
  //     if (status && user.status !== status) return false

  //     return true
  //   })

  //   setData(filteredData)
  // }, [company, initDate, endDate, operator, group, terminal, tableData, setData])

  return (
    <Grid container spacing={6}>
      <Grid item xs={12} sm={6} md={3}>
        <CustomTextField
          value={ticketNumber}
          onChange={e => setticketNumber(e.target.value)}
          fullWidth
          required
          id='ticketNumber'
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.numeroTickets}
          defaultValue=''
        />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <CustomTextField
          value={value}
          onChange={e => setvalue(e.target.value)}
          fullWidth
          required
          id='value'
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.valor}
          defaultValue=''
        />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <CustomTextField
          value={initSequence}
          onChange={e => setinitSequence(e.target.value)}
          fullWidth
          required
          id='initSequence'
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.secuenciaInicio}
          defaultValue=''
        />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <CustomTextField
          value={endSequence}
          onChange={e => setendSequence(e.target.value)}
          fullWidth
          required
          id='endSequence'
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.secuenciaFin}
          defaultValue=''
        />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <CustomTextField
          value={ncf}
          onChange={e => setncf(e.target.value)}
          fullWidth
          required
          id='ncf'
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.nfc}
          defaultValue=''
        />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <CustomTextField
          value={bill}
          onChange={e => setbill(e.target.value)}
          fullWidth
          required
          id='bill'
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.factura}
          defaultValue=''
        />
      </Grid>
      <Grid item xs={12} sm={6} md={3} lg={3}>
        <CustomTextField
          select
          fullWidth
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.terminal}
          required
          id='select-terminal'
          value={terminal}
          onChange={e => setterminal(e.target.value)}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value=''>{TraduccionPages(params)?.Tickets.TicketsFiltro.seleccionaTerminal}</MenuItem>
          {terminals.map(trminal => {
            return (
              <MenuItem key={trminal.terminalid} value={trminal.terminalid}>
                {trminal.nombre}
              </MenuItem>
            )
          })}
        </CustomTextField>
      </Grid>
      <Grid item xs={12} sm={6} md={3} lg={3}>
        <CustomTextField
          select
          fullWidth
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.lugarConsumo}
          required
          id='select-company'
          value={branch}
          onChange={e => setbranch(e.target.value)}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value=''>{TraduccionPages(params)?.Tickets.TicketsFiltro.seleccionaTerminal}</MenuItem>
          {sucursales.map(sucursal => {
            return (
              <MenuItem key={sucursal.empresaid} value={sucursal.rnc}>
                {sucursal.nombre}
              </MenuItem>
            )
          })}
        </CustomTextField>
      </Grid>
      {/* <Grid item xs={12} sm={6} md={2} lg={2}>
        <CustomTextField
          select
          fullWidth
          id='select-Company'
          value={company}
          onChange={e => setcompany(e.target.value)}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value={ActualCompany.realRNC}>{ActualCompany.companyName}</MenuItem>
          {sucursales.map(sucursal => {
            return (
              <MenuItem key={sucursal.empresaid} value={sucursal.rnc}>
                {sucursal.nombre}
              </MenuItem>
            )
          })}
        </CustomTextField>
      </Grid> */}
      <Grid item xs={12} sm={6} md={3} lg={3}>
        {/*<AppReactDatepicker
          selected={initDate}
          id='select-initDate'
          onChange={(date: Date) => setinitDate(date)}
          placeholderText={TraduccionPages(params)?.Tickets.TicketsFiltro.seleccionaFechaInicio}
          customInput={
            <CustomTextField label={TraduccionPages(params)?.Tickets.TicketsFiltro.fechaInicio} required fullWidth />
          }
        />*/}
        <MonthSelector2 onMonthChange={(e) => { setMes(Number(e)) }} />

      </Grid>
      <Grid item xs={12} sm={6} md={3} lg={3}>
        {/*<AppReactDatepicker
          selected={endDate}
          id='select-endDate'
          onChange={(date: Date) => setendDate(date)}
          placeholderText={TraduccionPages(params)?.Tickets.TicketsFiltro.seleccionaFechaFin}
          customInput={
            <CustomTextField label={TraduccionPages(params)?.Tickets.TicketsFiltro.fechaFin} required fullWidth />
          }
        />*/}
        <YearSelector2 onYearChange={(e) => { setYear(Number(e)) }} />
      </Grid>
      {/* <Grid item xs={12} sm={6} md={2} lg={2}>
        <CustomTextField
          select
          fullWidth
          id='select-operator'
          value={operator}
          onChange={e => setoperator(e.target.value)}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value={''}>Selecciona Operario</MenuItem>
          {operators.usuariosList?.map(operator => {
            return (
              <MenuItem key={operator.usuarioId} value={operator.usuario}>
                {operator.usuario}
              </MenuItem>
            )
          })}
        </CustomTextField>
      </Grid> */}
      {/* <Grid item xs={12} sm={6} md={2} lg={2}>
        <CustomTextField
          select
          fullWidth
          id='select-group'
          value={group}
          onChange={e => setgroup(e.target.value)}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value=''>Selecciona Grupo</MenuItem>
          <MenuItem value='all'>Todos</MenuItem>
        </CustomTextField>
      </Grid> */}
      <Grid item xs={12} sm={6} md={3} lg={3}>
        <CustomTextField
          select
          fullWidth
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.estado}
          required
          id='select-state'
          value={state}
          onChange={e => setstate(e.target.value)}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value={undefined}>{TraduccionPages(params)?.Tickets.TicketsFiltro.todos}</MenuItem>
          <MenuItem value={''}>{TraduccionPages(params)?.Tickets.TicketsFiltro.disponible}</MenuItem>
          <MenuItem value={'ACT'}>{TraduccionPages(params)?.Tickets.TicketsFiltro.activo}</MenuItem>
          <MenuItem value={'INA'}>{TraduccionPages(params)?.Tickets.TicketsFiltro.inactivo}</MenuItem>
          <MenuItem value={'CON'}>{TraduccionPages(params)?.Tickets.TicketsFiltro.consumido}</MenuItem>
          <MenuItem value={'ANU'}>{TraduccionPages(params)?.Tickets.TicketsFiltro.cancelado}</MenuItem>
          {/* {terminals.map(terminal => {
            return (
              <MenuItem key={terminal.terminalid} value={terminal.terminal}>
                {terminal.nombre}
              </MenuItem>
            )
          })} */}
        </CustomTextField>
      </Grid>
      <Grid item xs={12} sm={6} md={3} lg={3}>
        <CustomTextField
          select
          fullWidth
          label={TraduccionPages(params)?.Tickets.TicketsFiltro.asignadoA}
          required
          id='select-state'
          value={clients}
          onChange={e => setclients(Number(e.target.value))}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value=''>{TraduccionPages(params)?.Tickets.TicketsFiltro.seleccionaTerminal}</MenuItem>
          {clientsCall.map(client => {
            return (
              <MenuItem key={client.clienteRnc} value={client.clienteid}>
                {client.nombreCliente}
              </MenuItem>
            )
          })}
        </CustomTextField>
      </Grid>
    </Grid>
  )
}

export default FiltersTicketsMain
