// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
//import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'

// Type Imports
import type { FilterStateType } from './FilterStates/AwardedPrisesFilterStates'

// Component Imports
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CustomTextField from '@core/components/mui/TextField'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetSucursales, GetOperators, GetTerminals } from '@/libs/Sorteo/GanadoresSorteoInstantaneosRequest'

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

type UsuarioListSchema = {
  usuarioId?: number
  usuario?: string
  turno?: number
  limite?: number
  administrador?: string
  recarga_celular?: number
}
type OperatorsSchema = {
  usuariosList?: UsuarioListSchema[]
  totalUsers?: number
  usersAct?: number
  usersIna?: number
}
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

const FiltersGanadoresSorteo = ({ FilterData }: { FilterData: any }) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const ActualCompany = {
    realRNC: valor.rnc,
    companyName: valor.empresaName
  }

  // States valor actual de filtros
  const [company, setcompany] = useState<FilterStateType['company']>(ActualCompany.realRNC)
  const [initDate, setinitDate] = useState<FilterStateType['initDate']>(() => new Date())
  const [endDate, setendDate] = useState<FilterStateType['endDate']>(() => new Date())
  const [operator, setoperator] = useState<FilterStateType['operator']>('')

  //const [group, setgroup] = useState<FilterStateType['group']>('')
  const [terminal, setterminal] = useState<FilterStateType['terminal']>(0)
  const [filterCounter, setfilterCounter] = useState(0)

  // Listados de opciones de filtros
  const [sucursales, setSucursal] = useState<SucursalSchema[]>([])
  const [operators, setOperators] = useState<OperatorsSchema>({})
  const [terminals, setTerminals] = useState<TerminalsSchema[]>([])

  // calling filters options datas
  const SucursalesRequest = UseFidelizacionHook(GetSucursales, ActualCompany)
  const OperatorsRequest = UseFidelizacionHook(GetOperators, ActualCompany)
  const TerminalsRequest = UseFidelizacionHook(GetTerminals, ActualCompany)

  useEffect(() => {
    if (SucursalesRequest.data) {
      setSucursal(SucursalesRequest.data)
    }
  }, [SucursalesRequest])

  useEffect(() => {
    setOperators(OperatorsRequest.data as OperatorsSchema)
  }, [OperatorsRequest])

  useEffect(() => {
    setTerminals(TerminalsRequest.data)
  }, [TerminalsRequest])

  useEffect(() => {
    setfilterCounter(filterCounter + 1)
    callfilterData(filterCounter)
  }, [company, initDate, endDate, operator, /*group,*/ terminal])

  function callfilterData(filterCounter: number) {
    FilterData(company, initDate, endDate, operator, /*group,*/ terminal, filterCounter)
  }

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
      <Grid item xs={12} sm={6} md={2} lg={2}>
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
      </Grid>
      <Grid item xs={12} sm={6} md={2} lg={2}>
        <AppReactDatepicker
          selected={initDate}
          id='select-initDate'
          onChange={(date: Date) => setinitDate(date)}
          placeholderText='Seleccione la fecha de inicio'
          customInput={<CustomTextField fullWidth />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={2} lg={2}>
        <AppReactDatepicker
          selected={endDate}
          id='select-endDate'
          onChange={(date: Date) => setendDate(date)}
          placeholderText='Seleccione la fecha de Fin'
          customInput={<CustomTextField fullWidth />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={2} lg={2}>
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
      </Grid>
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
      <Grid item xs={12} sm={6} md={2} lg={2}>
        <CustomTextField
          select
          fullWidth
          id='select-terminal'
          value={terminal}
          onChange={e => setterminal(Number(e.target.value))}
          SelectProps={{ displayEmpty: true }}
        >
          <MenuItem value={0}>Selecciona Terminal</MenuItem>
          {terminals.map(terminal => {
            return (
              <MenuItem key={terminal.terminalid} value={terminal.terminal}>
                {terminal.nombre}
              </MenuItem>
            )
          })}
        </CustomTextField>
      </Grid>
    </Grid>
  )
}

export default FiltersGanadoresSorteo
