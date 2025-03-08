'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

import TablePagination from '@mui/material/TablePagination'


//import type { TextFieldProps } from '@mui/material/TextField'

// Third-party Imports

import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// Type Imports
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import { TraduccionPages } from '@/utils/TraduccionPages'

import React from 'react'

import OptionMenu from '@/@core/components/option-menu'
import Button from '@mui/material/Button'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import Buttonexport from '@/components/utils/Buttonexport'

import ConsumoGPSCards from './Cards/ConsumoGPSCards'
import { type ConsumoGPS, type SubGrupo, type Empresas, type Grupo, type ClienteGPS, type Operario, type SucursalGPS, type Terminal, type TarjetaHabiente } from '@/types/apps/LineaDeCredito/Reportes';



import { GetConsumosGPS, GetConsumosGPSCards, GetConsumosReportes } from '@/libs/CreditcLine/reportes'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ClienteWithAction = ConsumoGPS & {
  action?: string
}
export type optionsEmpresas = {
  empresaid: number
  nombre: string
  rnc: string
}[]

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
  return itemRank.passed
}


const columnHelper = createColumnHelper<ClienteWithAction>()

const ConsumoGPS = () => {
  const [sucursales, setSucursales] = useState<SucursalGPS[]>([]);

  const [terminales, setTerminales] = useState<Terminal[]>([]);
  const [operarios, setOperarios] = useState<Operario[]>([]);
  const [tarjetasHabientes, setTarjetasHabientes] = useState<TarjetaHabiente[]>([]);
  const [clientes, setClientes] = useState<ClienteGPS[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [empresas, setEmpresas] = useState<Empresas[]>([]);
  const [subGrupos, setSubgrupos] = useState<SubGrupo[]>([]);

  const [fechaInicio, setFechaInicio] = useState<Date>(new Date());
  const [fechaTermino, setFechaTermino] = useState<Date>(new Date());
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [cards, setCards] = useState<{
    total: number[],
    totalDispo:
    {
      balance: number,
      total_credito: number,
      total_prepago: number
    }
    ,
    productos: number,
    impuesto: number[],
  }>({
    total: [0.00],
    totalDispo:
    {
      balance: 0.0,
      total_credito: 0.0,
      total_prepago: 0.0
    }
    ,
    productos: 0,
    impuesto: [0.0],
  })

  const [filtros, setFiltros] = useState({
    sucursal: 'Todos',
    terminal: 0,
    operario: 0,
    tarjetaHabienteId: 0,
    grupo: 0,
    cliente: 0,
    empresa: valor.rnc,
    fechaInicio: '',
    fechaTermino: '',
    busqueda: '',
    subGrupo: 0,
    consumoxPagina: 30,
    formaPago: '0',
    tipoConsumo: 0,
    status: '0'
  })

  const [rowSelection, setRowSelection] = useState({})


  const [data, setData] = useState<ConsumoGPS[]>([])

  const [globalFilter, setGlobalFilter] = useState('')

  const [clienteId, setClienteId] = useState<number>(0)

  const getConsumosGPS = async () => {
    try {
      if (filtros.empresa == '0') filtros.empresa = valor.rnc

      const res = await GetConsumosGPS(filtros);
      const cards = await GetConsumosGPSCards({ empresa: filtros.empresa });

      setData(res as ConsumoGPS[]);
      setCards(cards);

    } catch (error) {
      console.error(error)
    }
  }

  const getConsumosFiltros = async () => {
    try {
      const res = await GetConsumosReportes({ rnc: valor.rnc, empresaid: valor.empresaId, clienteid: clienteId });

      setSucursales(res.sucursales || [])
      setClientes(res.clientes || [])
      setOperarios(res.operarios || [])
      setGrupos(res.grupos || [])
      setTerminales(res.terminales || [])
      setTarjetasHabientes(res.tarjetasHabiente || [])
      setEmpresas(res.empresas || [])
      setSubgrupos(res.subgrupos || [])

    } catch (error) {
      console.error(error)
    }
  }

  const getFiltrosByCliente = async () => {
    try {
      const res = await GetConsumosReportes({ rnc: valor.rnc, empresaid: valor.empresaId, clienteid: clienteId });

      const tarjetas = res.tarjetasHabiente as TarjetaHabiente[] || []
      const sGrupos = res.subGrupos as SubGrupo[] || []

      setTarjetasHabientes(tarjetas)
      setSubgrupos(sGrupos)

      filtros.tarjetaHabienteId = tarjetas[0].tarjetahabienteid
      filtros.subGrupo = sGrupos[0].subgrupoid

    } catch (error) {
      console.error(error)
    }
  }


  useEffect(() => {
    setData([])
    getConsumosFiltros();
    getConsumosGPS();
  }, [])


  useEffect(() => {
    getFiltrosByCliente()
  }, [filtros.cliente])



  const columns = useMemo<ColumnDef<ClienteWithAction, any>[]>(
    () => [
      columnHelper.accessor('numero', {
        header: 'NÚMERO',
        cell: ({ row }) => (
          <div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <OptionMenu
                iconClassName='text-[22px] text-textSecondary'
                options={[
                  {
                    text: ' Detalle Cliente',
                    icon: 'tabler-calendar text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                      }

                    }
                  }
                ]}
              />
            </div>
            <div style={{ display: 'inline-block' }}>
              <Typography className='font-medium' color='text.primary'>
                {row.original.numero}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha', {
        header: 'FECHA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('rnc_empresa', {
        header: 'RNC',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.rnc_empresa}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('referencia', {
        header: 'REFERENCIA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.referencia}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tarjetahabiente', {
        header: 'TARJETA HABIENTE',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tarjetahabiente}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('identificacion', {
        header: 'IDENTIFICACIÓN',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.identificacion}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tarjetaid', {
        header: 'TARJETA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tarjetaid}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('producto', {
        header: 'PRODUCTO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.producto}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('balanceAnterior', {
        header: 'BLC. ANTERIOR',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.balanceAnterior}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: 'CANTIDAD DESPACHADA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cantidad}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('lecturaGps', {
        header: 'LECTURA GPS',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.lecturaGps}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('monto', {
        header: 'MONTO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.monto}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('itbis', {
        header: 'IMPUESTO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.itbis}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('total', {
        header: 'TOTAL',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.total}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('terminal_nombre', {
        header: 'TERMINAL',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.terminal_nombre}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('grupo_terminal', {
        header: 'GRUPO TERMINAL',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.grupo_terminal}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('operario', {
        header: 'OPERARIO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.operario}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('grupo', {
        header: 'GRUPO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.grupo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('vehiculo', {
        header: 'VEHICULO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.vehiculo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('placa', {
        header: 'PLACA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.placa}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('kilometraje', {
        header: 'KILOMETRAJE',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.kilometraje}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('est', {
        header: 'EST',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.est}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('zona', {
        header: 'ZONA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.zona}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: 'STATUS',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.status}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('rendimiento', {
        header: 'RENDIMIENTO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.rendimiento}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('visible_tarjeta_cero', {
        header: 'VISIBLE TARJETA CERO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.visible_tarjeta_cero}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tarjeta_cero', {
        header: 'TARJETA CERO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tarjeta_cero}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  return (
    <>
      <Grid container>
        <ConsumoGPSCards dataC={cards} />
      </Grid>

      <br />
      <Card>
        <Grid container direction='row' justifyContent='space-between' alignItems='center'>

          <Grid item>
            <CardContent>
              <Typography variant='h2' component='h2'>
                Consumos y Lectura GPS
              </Typography>
            </CardContent>
          </Grid>

          {/* Icono alineado a la derecha */}

          <Grid item>
            <CardContent>
              <Button
                size='medium'
                variant='contained'
                onClick={() => {
                }}
              >
                <i className='tabler-refresh text-xl' />
              </Button>

            </CardContent>
          </Grid>
        </Grid>


        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={filtros.empresa}
                fullWidth
                label='Empresa'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    empresa: e.target.value
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                {empresas?.map(option => (
                  <MenuItem key={option.empresaid} value={option.rnc_empresa}>
                    {option.nombreEmpresa}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={filtros.sucursal}
                fullWidth
                label='Sucursal'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    sucursal: e.target.value
                  }))
                }}
              >
                <MenuItem key={'Todos'} value={'Todos'}>
                  Todos
                </MenuItem>
                {sucursales?.map(option => (
                  <MenuItem key={option.rncSucursal} value={option.rncSucursal}>
                    {option.sucursal}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={filtros.cliente}
                fullWidth
                label='Cliente'
                onChange={(e) => {
                  setClienteId(Number(e.target.value))
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    cliente: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                {clientes?.map(option => (
                  <MenuItem key={option.clienteId} value={option.clienteId}>
                    {option.clienteN}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.operario}
                fullWidth
                label='Operario'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    operario: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                {operarios?.map(option => (
                  <MenuItem key={option.operarioId} value={option.operarioId}>
                    {option.operario}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <AppReactDatepicker
                placeholderText='Ingrese la fecha de Inicio'
                selected={fechaInicio}
                boxProps={{ className: 'is-full' }}
                id='payment-date'
                onChange={(e) => {
                  setFechaInicio(e as Date)

                  setFiltros((prevValue) => ({
                    ...prevValue,
                    fechaInicio: String(e)
                  }))
                }}
                customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <AppReactDatepicker
                placeholderText='Ingrese la fecha de Termino'
                selected={fechaTermino}
                boxProps={{ className: 'is-full' }}
                id='payment-date'
                onChange={(e) => {
                  setFechaTermino(e as Date)

                  setFiltros((prevValue) => ({
                    ...prevValue,
                    fechaTermino: String(e)
                  }))
                }}
                customInput={<CustomTextField fullWidth label='Fecha de Termino' />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                value={filtros.busqueda}
                placeholder='Ingrese su busqueda'
                fullWidth
                label='Busqueda'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    busqueda: e.target.value
                  }))
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.status}
                fullWidth
                label='Estatus'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    status: e.target.value
                  }))
                }}
              >
                <MenuItem key={0} value={'0'}>
                  Todos
                </MenuItem>
                <MenuItem key={1} value={'1'}>
                  Sin Facturar
                </MenuItem>
                <MenuItem key={2} value={'2'}>
                  Facturados
                </MenuItem>
                <MenuItem key={3} value={'3'}>
                  Anulados
                </MenuItem>

              </CustomTextField>
            </Grid>


            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.grupo}
                fullWidth
                label='Grupo'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    grupo: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                {grupos?.map(option => (
                  <MenuItem key={option.idGrupo} value={option.idGrupo}>
                    {option.grupo}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.subGrupo}
                fullWidth
                label='SubGrupo'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    subGrupo: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                {subGrupos?.map(option => (
                  <MenuItem key={option.subgrupoid} value={option.subgrupoid}>
                    {option.subGrupo}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>


            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.tarjetaHabienteId}
                fullWidth
                label='Tarjeta Habiente'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    tarjetaHabienteId: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                {tarjetasHabientes?.map(option => (
                  <MenuItem key={option.tarjetahabienteid} value={option.tarjetahabienteid}>
                    {option.tarjeta}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.formaPago}
                fullWidth
                label='Tipo de consumo'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    formaPago: e.target.value
                  }))
                }}
              >
                <MenuItem key={0} value={'0'}>
                  Todos
                </MenuItem>
                <MenuItem key={1} value={'C'}>
                  Crédito
                </MenuItem>
                <MenuItem key={1} value={'P'}>
                  Prepago
                </MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.tipoConsumo}
                fullWidth
                label='Forma de consumir'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    tipoConsumo: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                <MenuItem key={1} value={1}>
                  Tarjeta
                </MenuItem>
                <MenuItem key={2} value={2}>
                  Tickets
                </MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.terminal}
                fullWidth
                label='Terminal'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    terminal: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={0} value={0}>
                  Todos
                </MenuItem>
                {terminales.map(option => (
                  <MenuItem key={option.idTerminal} value={option.idTerminal}>
                    {option.terminal}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={filtros.consumoxPagina}
                fullWidth
                label='Consumos por página'
                onChange={(e) => {
                  setFiltros((prevValue) => ({
                    ...prevValue,
                    consumoxPagina: Number(e.target.value)
                  }))
                }}
              >
                <MenuItem key={1} value={30}>
                  30
                </MenuItem>
                <MenuItem key={2} value={50}>
                  50
                </MenuItem>
                <MenuItem key={3} value={100}>
                  100
                </MenuItem>
                <MenuItem key={4} value={200}>
                  200
                </MenuItem>
                <MenuItem key={5} value={300}>
                  300
                </MenuItem>
              </CustomTextField>
            </Grid>
          </Grid>
        </CardContent>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={(e) => {
                  table.setPageSize(Number(e.target.value))
                }
                }
                className='is-[70px]'
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
              </CustomTextField>
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={() => { getConsumosGPS() }}>
              Buscar
            </Button>
            <Buttonexport data={data} />
            <Button
              size='medium'
              variant='contained'
              onClick={() => {
              }}
            >
              Crear Cliente
            </Button>
          </div>
        </CardContent>

        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <>
                          <div
                            className={classnames({
                              'flex items-center': header.column.getIsSorted(),
                              'cursor-pointer select-none': header.column.getCanSort()
                            })}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {{
                              asc: <i className='tabler-chevron-up text-xl' />,
                              desc: <i className='tabler-chevron-down text-xl' />
                            }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                          </div>
                        </>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            {table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    No data available
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table
                  .getRowModel()
                  .rows.slice(0, table.getState().pagination.pageSize)
                  .map(row => {
                    return (
                      <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                        ))}
                      </tr>
                    )
                  })}
              </tbody>
            )}
          </table>
        </div>
        <TablePagination
          component={() =>
            <TablePaginationComponentv2
              table={table}
              total={Number(7)}
              onChange={() => {
                //params.page = e
              }}
              selectedPage={1}
            />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
            page
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </>
  )
}

export default ConsumoGPS;

