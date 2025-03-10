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
import moment from 'moment'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'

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

import type { Cliente } from '@/types/apps/Cliente'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'

import React from 'react'
import Alert from '@mui/material/Alert'

// import { GetClientes } from '@/libs/Tickets/TicketsMain.js'
// import { useParams } from 'next/navigation'
import InfoClienteTickets from './InfoClienteTickets'
import OptionMenu from '@/@core/components/option-menu'
import Button from '@mui/material/Button'
import CreateNewClientDIalog from '@/components/Tickets/CreateNewClientDIalog'
import RecargaBalance from '@/components/Tickets/RecargaBalance'
import ModificarClienteDIalog from '@/components/Tickets/ModificarClienteDIalog'
import DisminuirBalanceCliente from '@/components/Tickets/DisminuirBalanceCliente'
import { GetClientes } from '@/libs/Tickets/TicketsMain'

import FuncionPagoClientes from '@/components/Tickets/FuncionPagoClientes'
import AjusteCxC from '@/components/Tickets/AjusteCxC'
import ChartPagesListClient from '@/components/Tickets/ChartPagesListClient'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetEmpresasByEmpresaid } from '@/libs/UserData'
import Buttonexport from '../utils/Buttonexport'
import TablePaginationComponentv2 from '../TablePaginationComponentv2'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ClienteWithAction = Cliente & {
  action?: string
}
type optionsEmpresas = {
  empresaid: number
  nombre: string
  rnc: string
}[]

// type dataDialog={

//   empresaid: number
//   nombreEmpresa: string
//   rncCliente: string

// }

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

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  // States
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

type Props = {
  param: any
}

const columnHelper = createColumnHelper<ClienteWithAction>()

const TableClientes = ({ param }: Props) => {
  const [rowSelection, setRowSelection] = useState({})
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const datacustomers = UseFidelizacionRequestApi(GetStatusAccount, params)
  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, valor.empresaId).data as optionsEmpresas

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [data, setData] = useState<Cliente[]>([])

  //const [oldData, setOldData] = useState<Cliente[]>(data)

  const [globalFilter, setGlobalFilter] = useState('')
  const [visible, setvisible] = useState(true)
  const [visibleinfo, setvisibleinfo] = useState(false)
  const [create, setCreate] = useState(false)
  const [modificar, setmodificar] = useState(false)
  const [recargabalance, setrecargabalance] = useState(false)
  const [disminuirbalance, setdisminuirbalance] = useState(false)

  const [pagos, setpagos] = useState(false)
  const [CxcDialog, setCxcDialog] = useState(false)
  const [dataDialog, setdataDialog] = useState<any>([])
  const [filtroCXC, setfiltroCXC] = useState<any>()
  const [status, setstatus] = useState<any>()
  const [dataCards, setDataCards] = useState<any>()

  const [params, setparams] = useState({
    empresaid: valor.empresaId,
    usuarioid: valor.usuarioid,
    cxcFilter: null,
    estado: null,
    fechaCreacion: null,
    Tipo: valor.Tipo || null,
    rows: 10,
    page: 1,
    clienteid: valor.clienteId,
    total: ''
  })

  const handleInputChange = (field: keyof any, value: string | number | boolean | Date) => {
    setparams(prevData => ({
      ...prevData,
      [field]: value
    }))

    console.log(value, field, 'fuera del ')

    if (field == 'cxcFilter' && value == 'todos') {
      // removeParam('cxcFilter')
      setfiltroCXC(value)

      setparams(prevData => ({
        ...prevData,
        [field]: null
      }))

      // setparams(prevData => {
      //   const { ['cxcFilter']: removedKey, ...restParams } = prevData

      //   return prevData
      // })
      // console.log(value, field)
      // setparams(prevData => ({
      //   ...prevData,
      //   ['cxcFilter']: null
      // }))
    }

    if (field == 'estado' && value == 'todos') {
      // removeParam('estado')
      setparams(prevData => ({
        ...prevData,
        [field]: null
      }))
      setstatus(value)
    }
  }

  const _getClientes = async () => {

    setData(Array(10).fill({
      clienteid: 0,
      empresaid: 0,
      nombreCliente: "Cargando...",
      nombreEmpresa: "Cargando...",
      clienteRnc: "Cargando...",
      empresaRnc: "Cargando...",
      status: "Cargando...",
      balance_credito: 0,
      balance_prepago: 0,
      balance: 0,
      limite_credito: 0,
      fecha_limite: null,
      termino: "Cargando...",
      balance_cxc: 0,
      grupo: null,
      referencia: null,
      tipo: null,
      balance_tarjetas: 0,
      disponible_distribuir: 0,
    }));

    try {
      const response = await GetClientes(params);

      setData(response.clientes);
      setDataCards(response);

      // setOldData(response.clientes);
      params.total = response.count;

    } catch (error) {
      setData([]);
      console.error(error);
    }
  };




  useEffect(() => {
    // setAlert({
    //   message:
    //     'LOS CARD AUN NO ESTAN INTEGRADOS AL IGUAL QUE LOS FILTROS DE GRUPO CLIENTE Y TIPO CLIENTE, ESTAN EN PROCESO',
    //   severity: 'warning'
    // })

    _getClientes();

  }, [params.page, params.rows])
  setTimeout(() => {
    setAlert(null)
  }, 8000)



  /*const _filteredClientes = async (value: string) => {
    if (value !== undefined) {
      if (value === '0') {
        _getClientes();
      } else {
        const res = oldData.filter(c => c.tipo?.trim() === value.trim());

        setData(res);
      }

    }
  };*/


  const columns = useMemo<ColumnDef<ClienteWithAction, any>[]>(
    () => [
      columnHelper.accessor('clienteid', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.UsuarioID,
        cell: ({ row }) => (
          <div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <OptionMenu
                iconClassName='text-[22px] text-textSecondary'
                options={[
                  {
                    text: 'Informacion Cliente',
                    icon: 'tabler-info-circle text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setdataDialog(row.original)

                        setvisible(false)
                        setvisibleinfo(true)

                        // HandlerModificar(row.original)
                      }
                    }
                  },
                  {
                    text: TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Modificar,
                    icon: 'tabler-edit text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setdataDialog(row.original)

                        setmodificar(true)

                        // HandlerAsignarRol(row.original)
                      }
                    }
                  },
                  {
                    text: 'Recargar Balance',
                    icon: 'tabler-arrow-capsule text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setrecargabalance(true)
                        setdataDialog(row.original)

                        // HandlerDeleteUser(row.original)
                      }
                    }
                  },
                  {
                    text: 'Disminuir Balance',
                    icon: 'tabler-arrow-big-down text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setdisminuirbalance(true)
                        setdataDialog(row.original)

                        // ChangePasswordUserPlataforma(row.original, Values.empresaId).then(resp => {
                        //   setAlert({ message: resp, severity: 'warning' })
                        // })
                      }
                    }
                  },
                  {
                    text: 'Ajuste de CxC',
                    icon: 'tabler-arrows-down-up text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setdataDialog(row.original)
                        setCxcDialog(true)

                        // ChangePasswordUserPlataforma(row.original, Values.empresaId).then(resp => {
                        //   setAlert({ message: resp, severity: 'warning' })
                        // })
                      }
                    }
                  },
                  {
                    text: 'Realizar Cobro',
                    icon: 'tabler-currency-dollar text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setdataDialog(row.original)

                        setpagos(true)

                        // ChangePasswordUserPlataforma(row.original, Values.empresaId).then(resp => {
                        //   setAlert({ message: resp, severity: 'warning' })
                        // })
                      }
                    }
                  },
                  {
                    text: 'Generar Usuario',
                    icon: 'tabler-user text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        // ChangePasswordUserPlataforma(row.original, Values.empresaId).then(resp => {
                        //   setAlert({ message: resp, severity: 'warning' })
                        // })
                      }
                    }
                  }
                ]}
              />
            </div>
            <div style={{ display: 'inline-block' }}>
              <Typography className='font-medium' color='text.primary'>
                {row.original.clienteid}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('nombreCliente', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.Nombre,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombreCliente}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('clienteRnc', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.clienteRnc,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {moment(row.original.clienteRnc).format('DD-MM-YYYY')}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('status', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.Status,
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
      columnHelper.accessor('limite_credito', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.balance,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.limite_credito}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('balance_prepago', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.disponible_distribuir,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.balance_prepago}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('balance_credito', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.disponible_distribuir,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.balance_credito}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('balance', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.disponible_distribuir,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.balance}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('balance_tarjetas', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.disponible_distribuir,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.balance_tarjetas}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('disponible_distribuir', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.disponible_distribuir,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.disponible_distribuir}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha_limite', {
        header: TraduccionPages(param).Tickets.TablaTicketsClientes.disponible_distribuir,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {moment(row.original.fecha_limite).format('DD-MM-YYYY')}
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

  const handlerback = () => {
    setvisible(true)
    setvisibleinfo(false)
  }

  const handleClose = () => {
    setCreate(false)

    // setModificar(false)
  }

  const handleClosemodificar = () => {
    setmodificar(false)

    // setModificar(false)
  }

  // const handlerCloserecargabalance=()=>{

  // }
  // 1 > 0
  // 0 = 0

  const listTipoCXC = [
    {
      name: 'CXC > 0 ',
      valor: '1',
      key: '0'
    },

    {
      name: 'CXC = 0 ',
      valor: '0',
      key: '1'
    },

    {
      name: 'Todos',
      valor: 'todos',
      key: '2'
    }
  ]

  const listaStatus = [
    {
      name: ' Activo ',
      valor: 'ACT',
      key: '0'
    },

    {
      name: ' Inactivo ',
      valor: 'INA',
      key: '1'
    },

    {
      name: 'Todos',
      valor: 'todos',
      key: '2'
    }
  ]

  const listaTipoCliente = [
    {
      name: ' Todos ',
      valor: '0',
      key: '0'
    },

    {
      name: ' Consumo Ticket ',
      valor: 'Consumo Ticket',
      key: '1'
    },

    {
      name: ' Consumo Tarjeta ',
      valor: 'Consumo Tarjeta',
      key: '2'
    },

    {
      name: ' Consumo Tarjeta / Ticket',
      valor: 'Consumo Ticket / Tarjeta',
      key: '3'
    }
  ]

  return visible ? (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <CreateNewClientDIalog open={create} onClose={handleClose} />
      <ModificarClienteDIalog dataDialog={dataDialog} open={modificar} onClose={handleClosemodificar} />
      <FuncionPagoClientes
        dataDialog={dataDialog}
        open={pagos}
        onClose={() => {
          setpagos(false)
        }}
      />
      <DisminuirBalanceCliente
        dataDialog={dataDialog}
        open={disminuirbalance}
        onClose={() => {
          setdisminuirbalance(false)
        }}
      />
      <RecargaBalance
        dataDialog={dataDialog}
        open={recargabalance}
        onClose={() => {
          setrecargabalance(false)
        }}
      />
      <AjusteCxC
        dataDialog={dataDialog}
        open={CxcDialog}
        onClose={() => {
          setCxcDialog(false)
        }}
      />
      <Grid container spacing={6}>
        <ChartPagesListClient data={dataCards} isTickets={true} />
      </Grid>

      <br />
      <Card>
        <Grid container direction='row' justifyContent='space-between' alignItems='center'>
          {/* Título Clientes alineado a la izquierda */}
          <Grid item>
            <CardContent>
              <Typography variant='h2' component='h2'>
                Clientes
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
                  _getClientes();
                }}
              >
                <i className='tabler-refresh text-xl' />
              </Button>
              {/* <IconButton sx={{ backgroundColor: '#3f51b5', color: '#fff' }}>
                <RefreshIcon />
              </IconButton> */}
            </CardContent>
          </Grid>
        </Grid>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={params.empresaid}
                onChange={e => handleInputChange('empresaid', Number(e.target.value))}
                fullWidth
                label='Empresa'
              >
                {optionsEmpresas.map(option => (
                  <MenuItem key={option.empresaid} value={option.empresaid}>
                    {option.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={params.empresaid}
                onChange={e => handleInputChange('empresaid', Number(e.target.value))}
                fullWidth
                label='Grupo de Clientes'
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                label='Filtro Cuentas por Cobrar'
                fullWidth
                select
                value={filtroCXC}
                onChange={e => handleInputChange('cxcFilter', e.target.value)}
              >
                {listTipoCXC.map(item => (
                  <MenuItem key={item.key} value={item.valor}>
                    {item.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={status}
                onChange={e => handleInputChange('estado', String(e.target.value))}
                fullWidth
                label='Estatus'
              >
                {listaStatus.map(item => (
                  <MenuItem key={item.key} value={item.valor !== null ? item.valor : ''}>
                    {item.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={params.Tipo}
                onChange={(e) => {
                  handleInputChange('Tipo', e.target.value);

                  //_filteredClientes(e.target.value);
                  console.log(params);
                }}
                fullWidth
                label='Tipo de Cliente'
              >
                {listaTipoCliente?.map(item => (
                  <MenuItem key={item.key} value={item.valor}>
                    {item.name}
                  </MenuItem>
                ))}
              </CustomTextField>

            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <AppReactDatepicker
                boxProps={{ className: 'is-full' }}
                selected={params.fechaCreacion}
                id='payment-date'
                onChange={(date: Date) => handleInputChange('fechaCorteCxc', date)}
                customInput={<CustomTextField fullWidth label='Fecha Corte CXC' />}
              />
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
                  params.rows = Number(e.target.value)
                  params.page = 1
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
            <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={() => { _getClientes() }}>
              Buscar
            </Button>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(param).Empresa.EmpresaSubMenu.Funciones.Buscar}
              className='is-[250px]'
            />
            <Buttonexport data={data} />
            <Button
              size='medium'
              variant='contained'
              onClick={() => {
                // handlerback()
                setCreate(true)
              }}
            >
              Crear Clientes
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
              total={Number(params.total)}
              onChange={(e) => {
                params.page = e
              }}
              selectedPage={params.page}
            />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
            params.page = page
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </>
  ) : (
    <InfoClienteTickets visible={visibleinfo} handlerback={handlerback} dataDialog={dataDialog} />
  )
}

export default TableClientes
