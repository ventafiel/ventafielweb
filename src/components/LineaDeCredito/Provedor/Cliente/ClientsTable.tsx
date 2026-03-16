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

import type { Cliente } from '@/types/apps/LineaDeCredito/Cliente'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import { TraduccionPages } from '@/utils/TraduccionPages'

import React from 'react'
import Alert from '@mui/material/Alert'


import InfoClienteTickets from '@/components/Tickets/InfoClienteTickets'
import OptionMenu from '@/@core/components/option-menu'
import Button from '@mui/material/Button'
import RecargaBalance from '@/components/Tickets/RecargaBalance'
import ModificarClienteDIalog from '@/components/Tickets/ModificarClienteDIalog'
import DisminuirBalanceCliente from '@/components/Tickets/DisminuirBalanceCliente'
import { GetClientesLc } from '@/libs/CreditcLine/ticketsClientes'

import FuncionPagoClientes from '@/components/Tickets/FuncionPagoClientes'
import AjusteCxC from '@/components/Tickets/AjusteCxC'

//import ChartPagesListClient from '@/components/Tickets/ChartPagesListClient'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetEmpresasByEmpresaid } from '@/libs/UserData'
import Buttonexport from '@/components/utils/Buttonexport'
import ButtonexportTarjetasHabientes from '@/components/utils/ButtonexportTarjetasHabientes'
import ButtonexportTickets from '@/components/utils/ButtonexportTickets'

//import { useParams } from 'next/navigation'
import { GetGruposClientes } from '@/libs/Tickets/TicketsMain'
import type { GrupoCliente } from '@/types/apps/Tickets/GrupoClientes'
import ChartPagesListClient from '@/components/Tickets/ChartPagesListClient'
import type { paramsNavigationLC } from './atoms'
import CreateNewClientDIalog from './CreateNewClientDIalog'
import GenerarUsuario from '@/components/Tickets/GenerarUsuario'

// Permisos imports
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'

//import spacing from '../../../../@core/theme/spacing';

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

/*const DebouncedInput = ({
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
*/
interface props {
  isTickets: boolean
  setTable: (visible: boolean) => void
  setClienteId?: (paramsNavigationLc: paramsNavigationLC) => void
}

const columnHelper = createColumnHelper<ClienteWithAction>()

const ClientsTable = ({ isTickets, setTable, setClienteId }: props) => {
  const [rowSelection, setRowSelection] = useState({})
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, valor.empresaId).data as optionsEmpresas

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [data, setData] = useState<Cliente[]>([])
  const [grupos, setgrupos] = useState<GrupoCliente[]>([])

  const [globalFilter, setGlobalFilter] = useState('')
  const [visible, setvisible] = useState(true)
  const [visibleinfo, setvisibleinfo] = useState(false)
  const [create, setCreate] = useState(false)
  const [modificar, setmodificar] = useState(false)
  const [recargabalance, setrecargabalance] = useState(false)
  const [disminuirbalance, setdisminuirbalance] = useState(false)

  const [pagos, setpagos] = useState(false)
  const [usuarioDialog, setUsuarioDialog] = useState(false)
  const [CxcDialog, setCxcDialog] = useState(false)
  const [dataDialog, setdataDialog] = useState<any>([])

  const [date, setDate] = useState<Date | null>();

  const [total, setTotal] = useState<number>(0);
  const [rows, setRows] = useState<number>(10);
  const [page, setPage] = useState<number>(1);

  const [dataCards, setDataCards] = useState<any>()

  const [params, setparams] = useState({
    empresaid: valor.empresaId,
    usuarioid: valor.usuarioid,
    cxcFilter: 2,
    estado: 'todos',
    fechaCreacion: null,
    Tipo: 'todos',
    clienteid: valor.clienteId,
    fechaCorteCxc: '',
    search: ''
  })

  const handleInputChange = (field: keyof any, value: string | number | boolean | Date) => {
    setparams(prevData => ({
      ...prevData,
      [field]: value
    }))

    if (field === 'fechaCorteCxc') {
      if (value == '' || value == null) {
        params.fechaCorteCxc = ''
        setDate(new Date('01-01-2001'))
      } else {
        params.fechaCorteCxc = String(value)
        setDate(new Date(String(value)))
      }
    }

    console.log(value, field, 'fuera del ')

    if (field == 'estado' && value == 'todos') {
      // removeParam('estado')
      setparams(prevData => ({
        ...prevData,
        [field]: 'todos'
      }))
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

      //disponible_distribuir: 0,
    }));

    try {

      const response = await GetClientesLc({
        empresaid: params.empresaid,
        usuarioid: params.usuarioid,
        cxcFilter: params.cxcFilter,
        estado: params.estado,
        fechaCreacion: params.fechaCreacion,
        Tipo: params.Tipo,
        clienteid: params.clienteid,
        fechaCorteCxc: params.fechaCorteCxc,
        rows: rows,
        page: page,
        search: params.search
      });

      setData(response.clientes);
      setDataCards(response);
      setTotal(response.count);

    } catch (error) {
      setData([]);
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

  }, [rows, page])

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
              <PermisosAcciones
                submoduloId={SUBMODULE_IDS.CLIENTES_LC}
                options={[
                  {
                    text: ' Detalle Cliente',
                    icon: 'tabler-calendar text-[22px]',
                    accionId: ACTION_IDS.DETALLE_CLIENTE,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {

                        if (isTickets) {
                          setdataDialog(row.original)
                          setvisible(false)
                          setvisibleinfo(true)
                        } else {

                          setTable(false);

                          if (setClienteId != undefined) {
                            setClienteId({
                              clienteId: Number(row.original.clienteid),
                              empresaId: Number(params.empresaid),
                              rnc_cliente: String(row.original.clienteRnc)
                            });
                          }
                        }


                      }

                    }
                  },
                  {
                    text: ' Editar',
                    icon: 'tabler-edit text-[22px]',
                    accionId: ACTION_IDS.EDITAR_CLIENTE,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setdataDialog(row.original)

                        setmodificar(true)
                      }
                    }
                  },
                  {
                    text: ' Recarga de Balance',
                    icon: 'tabler-users text-[22px]',
                    accionId: ACTION_IDS.RECARGA_BALANCE,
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
                    text: ' Disminuir Balance',
                    icon: 'tabler-settings text-[22px]',
                    accionId: ACTION_IDS.DISMINUIR_BALANCE,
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
                    text: ' Ajuste Cuenta por Cobrar',
                    icon: 'tabler-arrows-down-up text-[22px]',
                    accionId: ACTION_IDS.AJUSTE_CXC,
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
                    text: ' Realizar Cobro',
                    icon: 'tabler-currency-dollar text-[22px]',
                    accionId: ACTION_IDS.REALIZAR_COBRO,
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
                    text: ' Generar Usuario',
                    icon: 'tabler-user text-[22px]',
                    accionId: ACTION_IDS.GENERAR_USUARIO,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        setdataDialog(row.original)

                        setUsuarioDialog(true)
                      }
                    }
                  }

                ]}
              >
                {(filteredOptions) => (
                  <OptionMenu
                    iconClassName='text-[22px] text-textSecondary'
                    options={filteredOptions}
                  />
                )}
              </PermisosAcciones>
            </div>
            <div style={{ display: 'inline-block' }}>
              <Typography className='font-medium' color='text.primary'>
                {row.original.clienteid}
              </Typography>
            </div>
          </div>
        )
      }),

      // Modificado: El header cambia según el tipo de usuario - 'Cédula' para proveedores ('p'), 'RNC' para clientes ('c')
      columnHelper.accessor('clienteRnc', {
        header: valor.tipoUsuariO === 'p' ? 'Cédula' : 'RNC',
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

      // Modificado: Se cambió el nombre de la columna de 'TIPO' a 'CONSUMO'
      columnHelper.accessor('tipo', {
        header: 'CONSUMO',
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
        header: 'CREDITO TOTAL',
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
      
      // columnHelper.accessor('balance_tarjetas', {
      //   header: 'BALANCE TARJETAS',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.balance_tarjetas}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),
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

      // columnHelper.accessor('termino', {
      //   header: 'TERMINOS',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.termino}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),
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
    _getClientes();
  }

  const handleFinish = () => {
    setCreate(false)
    _getClientes();

  }

  const handleClosemodificar = () => {
    setmodificar(false)
    setdataDialog([])
    _getClientes()
  }

  const handleCloseUsuarioD = () => {
    setUsuarioDialog(false)
    setdataDialog([])
    _getClientes();
  }


  const listTipoCXC = [
    {
      name: 'CXC > 0 ',
      valor: 1,
      key: '0'
    },

    {
      name: 'CXC = 0 ',
      valor: 0,
      key: '1'
    },

    {
      name: 'Todos',
      valor: 2,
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

      <CreateNewClientDIalog open={create} onClose={handleClose} onFinish={handleFinish} />
      <ModificarClienteDIalog dataDialog={dataDialog} open={modificar} onClose={handleClosemodificar} />
      <GenerarUsuario dataDialog={dataDialog} open={usuarioDialog} onClose={handleCloseUsuarioD} />
      <FuncionPagoClientes
        dataDialog={dataDialog}
        open={pagos}
        onClose={() => {
          setpagos(false)
          setdataDialog([])
          _getClientes()
        }}
      />
      <DisminuirBalanceCliente
        dataDialog={dataDialog}
        open={disminuirbalance}
        onClose={() => {
          setdisminuirbalance(false)
          setdataDialog([])
          _getClientes()
        }}
      />
      <RecargaBalance
        dataDialog={dataDialog}
        open={recargabalance}
        onClose={() => {
          setrecargabalance(false);
          setdataDialog([]);
          _getClientes();
        }}
      />
      <AjusteCxC
        dataDialog={dataDialog}
        open={CxcDialog}
        onClose={() => {
          setCxcDialog(false);
          setdataDialog([]);
          _getClientes();
        }}
      />
      <Grid container spacing={6}>
        <ChartPagesListClient
          data={dataCards}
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

          {/* Comentado: Botón de refrescar (tabler-refresh) - No es necesario ya que la tabla se actualiza automáticamente */}
          {/* <Grid item>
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

            </CardContent>
          </Grid> */}
        </Grid>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                select
                value={params.empresaid}
                onChange={e =>  {handleInputChange('empresaid', Number(e.target.value));
                _getClientes();
                }}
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
                onChange={
                  e => {handleInputChange('grupo', String(e.target.value));
                  _getClientes();
                }}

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
                value={params.cxcFilter}
                onChange={
                  e => {
                    handleInputChange('cxcFilter', e.target.value);
                    _getClientes();
                  }
                }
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
                value={params.estado}
                onChange={
                  e => {handleInputChange('estado', String(e.target.value));
                  _getClientes();
                }
              }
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
                  _getClientes();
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
                onChange={(date: Date | null) => 
                  {handleInputChange('fechaCorteCxc', (date) ? date.toISOString() : '');
                    _getClientes();
                  }
                }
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
                  setRows(Number(e.target.value))
                  setPage(1)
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
            <div className='mt-3 flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>

            
            {/* <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={() => { setPage(1); _getClientes(); }}>
              Buscar
            </Button> */}
            
            <Grid item xs={12} sm={6} md={4} mt={-4}>
              <Grid container spacing={-4}></Grid>     
              <CustomTextField
                value={params.search}
                onChange={(e) => {
                  handleInputChange('search', e.target.value);
                  _getClientes();
                }}
                fullWidth
                placeholder='Ingrese una busqueda'
                label='Buscar'

              />

            </Grid>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR}>
              <ButtonexportTarjetasHabientes 
                empresaid={params.empresaid} 
                rnc_empresa={params.search} 
              />
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR}>
              <ButtonexportTickets empresaid={params.empresaid} />
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_CLIENTE}>
              <Button
                size='medium'
                variant='contained'
                onClick={() => {
                  setCreate(true)
                }}
              >
                Crear Cliente
              </Button>
            </AccionPermisoWrapper>
            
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
              total={Number(total)}
              onChange={(e) => {
                setPage(Number(e))
              }}
              selectedPage={page}
            />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
            setPage(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </>
  ) : (
    <InfoClienteTickets visible={visibleinfo} handlerback={handlerback} dataDialog={() => { }} />
  )
}

export default ClientsTable;

