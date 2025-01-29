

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
import TablePaginationComponent from '@components/TablePaginationComponent'

import type { Cliente, Filtros } from '@/types/apps/LineaDeCredito/Cliente'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'

import React from 'react'
import Alert from '@mui/material/Alert'

// import { GetClientes } from '@/libs/Tickets/TicketsMain.js'
// import { useParams } from 'next/navigation'
import InfoClienteTickets from '@/components/Tickets/InfoClienteTickets'
import OptionMenu from '@/@core/components/option-menu'
import Button from '@mui/material/Button'
import CreateNewClientDIalog from '@/components/Tickets/CreateNewClientDIalog'
import RecargaBalance from '@/components/Tickets/RecargaBalance'
import ModificarClienteDIalog from '@/components/Tickets/ModificarClienteDIalog'
import DisminuirBalanceCliente from '@/components/Tickets/DisminuirBalanceCliente'
import { GetClientes } from '@/libs/CreditcLine/ticketsClientes'

import FuncionPagoClientes from '@/components/Tickets/FuncionPagoClientes'
import AjusteCxC from '@/components/Tickets/AjusteCxC'

import ChartPagesListClient from '@/components/Tickets/ChartPagesListClient'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetEmpresasByEmpresaid } from '@/libs/UserData'
import Buttonexport from '@/components/utils/Buttonexport'
import { useParams } from 'next/navigation'
import { GetGruposClientes } from '@/libs/Tickets/TicketsMain'
import type { GrupoCliente } from '@/types/apps/Tickets/GrupoClientes'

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


const columnHelper = createColumnHelper<ClienteWithAction>()

interface ClientsTableProps {
  isTickets: boolean;
}

const ClientsTable = ({ isTickets }: ClientsTableProps) => {
  const [rowSelection, setRowSelection] = useState({})
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const param = useParams();

  // const datacustomers = UseFidelizacionRequestApi(GetStatusAccount, params)
  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, valor.empresaId).data as optionsEmpresas

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [data, setData] = useState<Cliente[]>([])
  const [grupos, setgrupos] = useState<GrupoCliente[]>([])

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

  type paramsType = {
    empresaid: number,
    usuarioid: number,
    cxcFilter: string,
    estado: string | null,
    fechaCorteCxc: string,
    tipo: string
  }
  const [date, setDate] = useState<Date | null>();

  const [params, setparams] = useState<paramsType>({
    empresaid: valor.empresaId || 0,
    usuarioid: 0,
    cxcFilter: '',
    estado: null,
    fechaCorteCxc: '',
    tipo: valor.Tipo || ''
  })

  const [ValoresFiltro, setValoresFiltro] = useState<Filtros>({
    grupo: '',
    tipo: '',
    status: '',
    fecha_limite: null,
    balance_cxc: ''
  });

  const handleInputChange = (field: keyof any, value: string | number | boolean | Date) => {
    if (field == 'fecha_limite' && (value == '' || value == null)) {
      setValoresFiltro((prevData) => ({
        ...prevData,
        fecha_limite: String(value)
      }));
      setDate(new Date())
    }

    if (value != null && value != '') {
      setparams(prevData => ({
        ...prevData,
        [field]: value
      }))

      //CxC
      if (field == 'cxcFilter' && value == 'todos') {
        // removeParam('cxcFilter')
        setfiltroCXC(value)

        setparams(prevData => ({
          ...prevData,
          [field]: null
        }))

      }

      if (field == 'cxcFilter') field = 'balance_cxc'

      if (field == 'fecha_limite') {

        setparams(prevData => ({
          ...prevData,
          fechaCorteCxc: String(new Date(Date.parse(String(value))))
        }))

        setDate(new Date(Date.parse(String(value))));

      }


      if (field == 'estado' && value == 'todos') {
        // removeParam('estado')
        setparams(prevData => ({
          ...prevData,
          fechaCorteCxc: String(new Date(value))
        }))
        setstatus(value)
      }


      setValoresFiltro((prevData) => ({
        ...prevData,
        [field]: String(value)
      }));
    }


  }

  const _getClientes = async () => {
    try {
      const response = await GetClientes(params);

      setData(response.clientes);

      // setOldData(response.clientes || []);
    } catch (error) {
      console.error(error);
    }
  };

  const _getGrupoClientes = async () => {
    try {
      const response = await GetGruposClientes(params);

      setgrupos(response as GrupoCliente[]);

    } catch (error) {
      console.error(error);
    }
  };


  useEffect(() => {
    _getClientes();
    _getGrupoClientes();

  }, [])
  setTimeout(() => {
    setAlert(null)
  }, 8000)


  const columns = useMemo<ColumnDef<ClienteWithAction, any>[]>(
    () => [
      columnHelper.accessor('clienteid', {
        header: 'ID',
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
      columnHelper.accessor('clienteRnc', {
        header: 'RNC',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.clienteRnc}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('nombreCliente', {
        header: 'NOMBRE',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombreCliente}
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
                {row.original.nombreCliente}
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

      columnHelper.accessor('tipo', {
        header: 'TIPO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: 'ESTADO',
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
        header: 'LIMITE CREDITO',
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
        header: 'PREPAGO',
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
        header: 'CREDITO',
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
        header: 'TOTAL DISPONIBLE',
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
        header: 'BALANCE TARJETAS',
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
        header: 'POR DISTIBUIR',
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
      columnHelper.accessor('balance_cxc', {
        header: 'TOTAL CxC',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.balance_cxc}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('termino', {
        header: 'TERMINOS',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.termino}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha_limite', {
        header: 'FECHA LIMITE',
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

  function hasFilters<T>(comprobantes: T[], values: string[], property: string[]) {
    const data = comprobantes.filter(item =>
      property.every((property, index) =>
        (item as Record<string, string>)[property]?.trim() === values[index]
      )
    );

    return data;
  }

  async function filterData(data: Cliente[]): Promise<Cliente[]> {
    const filters: string[] = []
    const filtersProp: string[] = []


    if (ValoresFiltro?.status != 'todos' && ValoresFiltro?.status.trim() != '') {
      if (!filters.includes(ValoresFiltro.status)) {
        filters.push(ValoresFiltro.status.trim())
        filtersProp.push('status')
      }
    }

    if (ValoresFiltro?.tipo != 'todos' && ValoresFiltro?.tipo.trim() != '') {
      if (!filters.includes(ValoresFiltro.tipo)) {
        filters.push(ValoresFiltro.tipo.trim())
        filtersProp.push('tipo')
      }
    }

    if (ValoresFiltro?.grupo != 'todos' && ValoresFiltro?.grupo.trim() != '') {
      if (!filters.includes(ValoresFiltro.grupo)) {
        filters.push(ValoresFiltro.grupo.trim())
        filtersProp.push('grupo')
      }
    }

    if (ValoresFiltro?.balance_cxc != 'todos' && ValoresFiltro?.balance_cxc.trim() != '') {
      if (ValoresFiltro.balance_cxc == '0') {
        data = data.filter(x => x.balance_cxc == 0)
      }

      if (ValoresFiltro.balance_cxc == '1') {
        data = data.filter(x => x.balance_cxc > 0)
      }
    }

    if (ValoresFiltro?.fecha_limite != null && ValoresFiltro?.fecha_limite.trim() != '') {
      data = data.filter(
        x => moment(x.fecha_limite).format('DD-MM-YYYY')
          == moment(ValoresFiltro.fecha_limite).format('DD-MM-YYYY'))
    }


    if (
      (ValoresFiltro.status == 'todos' || ValoresFiltro.status == '')
      && (ValoresFiltro.grupo == 'todos' || ValoresFiltro.grupo == '')
      && (ValoresFiltro.tipo == 'todos' || ValoresFiltro.tipo == '')
      && (ValoresFiltro.balance_cxc == 'todos' || ValoresFiltro.balance_cxc == '')
      && (ValoresFiltro.fecha_limite == null)
    ) {
      return data;
    }

    return hasFilters<Cliente>(data, filters, filtersProp);

  }


  const handleClick = async () => {

    const res = await GetClientes(params);

    const filteredRes = await filterData(res.clientes);

    setData(filteredRes);
  }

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
      valor: 'todos',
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

        <ChartPagesListClient
          isTickets={isTickets}
        />
      </Grid>

      <br />
      <Card>
        <Grid container direction='row' justifyContent='space-between' alignItems='center'>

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
                  GetClientes(params).then(resp => {
                    console.log(resp)
                    setData(resp.clientes)
                  })
                }}
              >
                <i className='tabler-refresh text-xl' />
              </Button>
              {/* <IconButton sx={{ backgroundColor: '#3f51b5', color: '#fff' }}>
                <RefreshIcon />
              </IconButton> */}

            </CardContent>
          </Grid>
        </Grid >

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
                value={grupos}
                onChange={e => handleInputChange('grupo', String(e.target.value))}
                fullWidth
                label='Grupo de Clientes'
              >
                {grupos?.map(item => (
                  <MenuItem key={item.Id} value={item.Id}>
                    {item.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                label='Filtro Cuentas por Cobrar'
                fullWidth
                select
                value={filtroCXC}
                onChange={e => handleInputChange('balance_cxc', e.target.value)}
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
                onChange={e => handleInputChange('status', String(e.target.value))}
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
                value={params.tipo}
                onChange={(e) => {
                  handleInputChange('tipo', e.target.value);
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
                selected={(date === null) ? new Date() : date}
                boxProps={{ className: 'is-full' }}
                id='payment-date'
                onChange={(date: Date | null) => handleInputChange('fecha_limite', date || '')}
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
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[70px]'
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
              </CustomTextField>
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={handleClick}>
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
            <TablePaginationComponent
              total={130}
              table={table}
              onChange={() => { }}
              selectedPage={2}
            />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card >
    </>
  ) : (
    <InfoClienteTickets visible={visibleinfo} handlerback={handlerback} dataDialog={dataDialog} />
  )
}

export default ClientsTable;

