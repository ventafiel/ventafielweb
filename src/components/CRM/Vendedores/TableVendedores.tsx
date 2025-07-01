'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'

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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { Employee, Permisos, VendedoresTableTypes } from '@/types/apps/CRM/VendedoresTableTypes'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'
import TextField from '@mui/material/TextField';

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { Alert, Button, Chip } from '@mui/material'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

import DialogNuevoVendedor from '@/components/CRM/Vendedores/DialogNuevoVendedor'
import DialogEditVendedor from '@/components/CRM/Vendedores/DialogEditVendedor'
import {
  DisableVendedor,
  GetAllSupervisor,
  GetEmpleadoByID,
  GetPermisosVendedor,
  GetVendedorBySellerId,
  GetVendedoresList
} from '@/libs/CRMApi/VendedoresRequest'
import CustomAvatar from '@/@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'
import { crearVendedorResponse, updateVendedor } from '@/components/Tutorial/atom'
import { useAtom } from 'jotai'
import CustomSelectVendedores from '../CustomSelectVendedores'
import type { filtroSupervisores } from '@/types/apps/CRM/ComisionesTableTypes'
import { DataSupSellerState } from '@/store/datafiltroStoreSupVen'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = VendedoresTableTypes & {
  action?: string
}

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

const columnHelper = createColumnHelper<ProductsTypesWithAction>()

type statusType = {
  mensaje: string
  statusColor: 'success' | 'error' | 'info' | 'warning'
}


const TableVendedores = () => {

  const params = useParams()
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const valor = JSON.parse(localStorage.getItem('Values')!)

  const [data, setData] = useState<Array<VendedoresTableTypes>>([])
  const [filterData, setFilterData] = useState<Array<VendedoresTableTypes>>([])
  const [supervisorId, setSupervisorId] = useState<number>(0)
  const [permisos, setPermisos] = useState<Permisos>({ puedeCrearVendedor: false, cantidadVendedores: 0 })
  const [stopCreate, setStopCreate] = useState<boolean>(false)
  const [estado, setEstado] = useState<string>('ACT')

  const [, setOpenGenerar] = useState<boolean>(false)
  const [openNuevo, setOpenNuevo] = useState<boolean>(false)
  const [openEdit, setOpenEdit] = useState<boolean>(false)

  const [dataEdit, setDataEdit] = useState<VendedoresTableTypes>()

  //const [dataFiltered, setDataFiltered] = useState<Array<VendedoresTableTypes>>([])

  const [dialogType /* setDialogType */] = useState<number>(0)
  const [responseVendedor] = useAtom(crearVendedorResponse)
  const [statusResponse, setStatusResponse] = useState<statusType>({ mensaje: "", statusColor: "info" })
  const [update, setUpdate] = useAtom(updateVendedor)
  const [supervisores, setSupervisores] = useState<Array<filtroSupervisores>>([])
  const [seller, setSeller] = useState(valor.sellerId)
  const [firstData, setFirstData] = useState<Array<VendedoresTableTypes>>([])
  const [searchTerm, setSearchTerm] = useState('');

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const { setSupSellerId } = DataSupSellerState();

  useEffect(() => {
    GetAllSupervisor().then(response => {
      setSupervisores(response)
    })
  }, [])
  useEffect(() => {
    setSupSellerId(String(supervisorId));
  }, [supervisorId])

  useEffect(() => {
    if (valor.sellerId !== '4') {

      setSupervisorId(valor.sellerId)
    }
  }, [valor.sellerId, supervisorId])

  const validatePermisos = () => {
    const cantidadVendedores = data.length

    if (permisos.cantidadVendedores == null || permisos.cantidadVendedores == undefined) {
      setStopCreate(false)
    } else if (permisos.cantidadVendedores == cantidadVendedores) {
      setStopCreate(true)
    } else if (cantidadVendedores < permisos.cantidadVendedores) {
      setStopCreate(false)
    } else if (cantidadVendedores > permisos.cantidadVendedores) {
      setStopCreate(true)
    }
  }

  useEffect(() => {
    validatePermisos()
  }, [update, data, permisos])

  useEffect(() => {
    GetPermisosVendedor(valor.usuarioid).then(response => {
      setPermisos({
        ...permisos,
        puedeCrearVendedor: response.PuedeCrearVendedor,
        cantidadVendedores: response.CantidadVendedores
      })
    })
  }, [])

  useEffect(() => {
    if (responseVendedor) {
      setAlert({ message: 'Vendedor creado correctamente', severity: 'success' })
      setUpdate(prev => !prev)
      setTimeout(() => {
        setAlert(null)
      }, 12000)
    }
  }, [responseVendedor])

  useEffect(() => {
    if (statusResponse.mensaje !== "") {

      if (statusResponse.mensaje == '') {
        setAlert({ message: `${statusResponse.mensaje}`, severity: `${statusResponse.statusColor}` })
      }
      else {
        setAlert({ message: `${statusResponse.mensaje}`, severity: `${statusResponse.statusColor}` })
      }

      setUpdate(prev => !prev)

      setTimeout(() => {
        setAlert(null)
      }, 12000)

      setStatusResponse({ statusColor: "info", mensaje: "" })
    }
  }, [statusResponse])

  const handleSellerSelect = (selectedSellerId: string) => {

    setSeller(selectedSellerId)

  }

  useEffect(() => {
    if ((seller == valor.sellerId || seller == "" || seller == "0") && valor.sellerId == '4') {
      GetVendedoresList(valor.sellerId).then(response => {


        if (Array.isArray(response)) {
          setData(response)

          if (firstData.length == 0) {
            setFirstData(response)
          }
        }
      })
    } else if (seller == "" || seller == "0" && valor.sellerId !== '4') {
      GetVendedoresList(valor.sellerId).then(response => {

        if (Array.isArray(response)) {
          setData(response)

          if (firstData.length == 0) {
            setFirstData(response)
          }
        }
      })
    }
    else {

      GetVendedorBySellerId(seller).then(response => {

        if (Array.isArray(response)) {
          setData(response)

          if (firstData.length == 0) {
            setFirstData(response)
          }
        }
      })
    }
  }, [update, seller])

  useEffect(() => {
    if (supervisorId == 0 && valor.sellerId == '4') {

      setSeller(valor.sellerId)

    }
    else {

      setSeller(valor.sellerId)

    }

    if (supervisorId == 0 && valor.sellerId !== '4') {

      setSeller("")

    } else {

      setSeller("")

    }

  }, [supervisorId])

  // Filtro Por supervisor, Trae todas las comisiones de los vendedores que son supervisados por el supervisor seleccionado
  /* useEffect(() => {
    if (supervisorId != 0) {
      const ventasFiltradas: VendedoresTableTypes[] = []

      data.forEach(item => {

        const supervisorDataSelected = supervisores.find(item => item.supervisorData.sellerId == supervisorId)

        supervisorDataSelected?.sellerIdSupervisados.map(s => {
          if (s == Number(item.SellerId)) {
            ventasFiltradas.push(item);
          }
        })

      })

      setDataFiltered(ventasFiltradas)
    } else {
      setDataFiltered(data)
    }

  }, [supervisorId, data]) */

  useEffect(() => {
    let filtrados = data;

    // Filtrar por supervisor si corresponde
    if (supervisorId !== 0) {
      filtrados = filtrados.filter(item => Number(item.superViserSellerId) === Number(supervisorId));
    }

    // Filtrar por estado si corresponde
    if (estado === 'ACT') {
      filtrados = filtrados.filter(item => item.status === 'ACT');
    } else if (estado === 'INA') {
      filtrados = filtrados.filter(item => item.status === 'INA');
    }
    // Si es 'TODOS', no se filtra por estado

    setFilterData(filtrados);
  }, [supervisorId, data, estado]);

  const [moreInfo, setMoreInfo] = useState<Employee>()

  const handleClickOpen = (row: VendedoresTableTypes, type: number) => {
    if (type == 0) {

      setDataEdit(row)
      setOpenEdit(true)
    } else if (type == 1) {
      GetEmpleadoByID(row.empleadoid).then(response => {
        setMoreInfo(response)
      })
      setDataEdit(row)
    }
  }

  useEffect(() => {
    if (moreInfo) {
      const params = {
        id: moreInfo?.id,
        usuarioid: dataEdit?.usuarioid,
        currentState: moreInfo?.status
      }

      DisableVendedor(params).then((response: string) => {

        setUpdate(prev => !prev)

        if (response == "Error") {
          const mensaje = params.currentState == 'ACT' ? 'inactivar' : 'activar'

          setStatusResponse({ mensaje: `error al ${mensaje} el vendedor`, statusColor: "error" })
        }
        else {
          const mensaje = params.currentState == 'ACT' ? 'inactivo' : 'activo'

          setStatusResponse({ mensaje: `El vendedor se ${mensaje} correctamente`, statusColor: 'success' })
        }
      })
    }
  }, [moreInfo])

  const handleNuevoOpen = () => {
    if (!stopCreate) {
      setOpenNuevo(true)
    } else {
      setAlert({ message: 'Ya alcanzaste el limite de vendedores que puedes crear', severity: 'warning' })
      setTimeout(() => {
        setAlert(null)
      }, 12000)
    }
  }

  const handleClose = () => {
    setOpenGenerar(false)
    setOpenNuevo(false)
    setOpenEdit(false)
  }

  const handleCloseUpdate = () => {
    setOpenGenerar(false)
    setOpenNuevo(false)
    setOpenEdit(false)
  }

  const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: '',
        cell: ({ row }) => (
          <OptionMenu
            iconClassName='text-[22px] text-textSecondary'
            options={
              permisos.puedeCrearVendedor
                ? [
                  {
                    text: 'Editar',
                    icon: 'tabler-edit text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-textSecondary',
                      onClick: async () => {
                        handleClickOpen(row.original, 0)
                      }
                    }
                  },
                  {
                    text: row.original.status == 'ACT' ? 'Inactivar' : 'Activar',
                    icon: 'tabler-eye text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-textSecondary',
                      onClick: async () => {
                        handleClickOpen(row.original, 1)
                      }
                    }
                  }
                ]
                : []
            }
          />
        ),
        enableSorting: false
      }),
      columnHelper.accessor('nombre', {
        header: 'Vendedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.foto })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>

              <Typography className='font-medium' color='text.secundary'>
                {row.original.correo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: 'Estado',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.status == 'ACT' ? (
              <Chip label={`${row.original.status}`} color='success' size='small' variant='tonal' />
            ) : (
              <Chip label={`${row.original.status}`} color='error' size='small' variant='tonal' />
            )}
          </Typography>
        )
      }),
      columnHelper.accessor('supervisados', {
        header: 'supervisados',
        cell: ({ row }) => (
          <div className='flex items-center gap-3' style={{ justifyContent: 'center' }}>
            <Typography className='font-medium' color='text.primary'>
              {row.original.supervisados}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('nombre_supervisor', {
        header: 'Supervisor',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.foto_supervisor })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre_supervisor}
              </Typography>
              <Typography className='font-medium' color='text.secundary'>
                {row.original.correo_supervisor}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('telefono', {
        header: 'telefono',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.telefono}
          </Typography>
        )
      }),
      columnHelper.accessor('pais', {
        header: 'Pais',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: row.original.bandera })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.pais}
              </Typography>

            </div>
          </div>
        )
      }),
      columnHelper.accessor('direccion', {
        header: 'Direccion',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.direccion}
          </Typography>
        )
      }),
      columnHelper.accessor('ciudad', {
        header: 'Ciudad',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.ciudad}
          </Typography>
        )
      })
    ],
    [permisos.puedeCrearVendedor]
  )

  const table = useReactTable({
    data: filterData as VendedoresTableTypes[],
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
    enableRowSelection: true, //enable row selection for all rows
    // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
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

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={22} />
  }

  const filteredSupervisors = supervisores.filter(option =>
    option.supervisorData.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );


  return (
    <div>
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

      <DialogNuevoVendedor open={openNuevo} onClose={handleClose} onCloseUpdate={handleCloseUpdate} type={dialogType} />
      <DialogEditVendedor
        open={openEdit}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        type={dialogType}
        dataProp={dataEdit}
      />
      <Card>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
                className='is-[180px]'
              />
              {
                valor.sellerId == '4' ? (
                  <CustomTextField select value={supervisorId} onChange={e => setSupervisorId(Number(e.target.value))} className='is-[250px]'
                    onInput={e => e.stopPropagation()}
                    onKeyDown={e => e.stopPropagation()}
                    onKeyDownCapture={e => e.stopPropagation()}
                    onKeyUp={e => e.stopPropagation()}
                    onKeyUpCapture={e => e.stopPropagation()}
                    SelectProps={{
                      MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                    }}
                  >
                    {/* Campo de búsqueda */}
                    <MenuItem>
                      <TextField
                        autoFocus
                        placeholder="Buscar..."
                        size="small"
                        fullWidth
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                        onMouseDown={e => e.stopPropagation()} // También evita el cierre
                      />
                    </MenuItem>
                    <MenuItem value={0} >
                      Todos los Supervisores
                    </MenuItem>
                    {filteredSupervisors.map(option => (
                      <MenuItem key={option.supervisorData.sellerId} value={option.supervisorData.sellerId}>
                        <div className='flex items-center'>
                          <div className='mr-2'>
                            {getFilterAvatar({ avatar: option.supervisorData.foto })}
                          </div>
                          <span>{option.supervisorData.nombre}</span>
                        </div>
                      </MenuItem>
                    ))}
                  </CustomTextField>) : (<div></div>)
              }
              <CustomSelectVendedores label="" supervisor={supervisorId} onSellerSelect={handleSellerSelect} />
              <CustomTextField
                select
                value={estado}
                className='is-[100px]'
                onChange={e => setEstado(e.target.value)}
              >
                <MenuItem value='TODOS'>Todos</MenuItem>
                <MenuItem value='ACT'>Activos</MenuItem>
                <MenuItem value='INA'>Inactivos</MenuItem>
              </CustomTextField>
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
            <div>
              {permisos.puedeCrearVendedor == false || valor.correo == "abalaguer@tennosbusiness.com" ? (
                <></>
              ) : (<p>Vendedores {data.length} / {permisos.cantidadVendedores} </p>)}
            </div>
            <Buttonexport data={data} />
            <Button
              variant='contained'
              color='primary'
              disabled={!permisos.puedeCrearVendedor}
              onClick={handleNuevoOpen}
            >
              <i className='tabler-plus text-[24px]'></i>Nuevo
            </Button>
            {/* <ButtonCrear
            buttonTitle={TraduccionPages(params).Referimiento.ReferidosTabla.nuevoReferido}
            Dialog={DialogNuevoReferido}
            updateTable={updateTable}
          /> */}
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
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </div>
  )
}

export default TableVendedores
