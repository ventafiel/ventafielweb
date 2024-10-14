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

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { Alert, Button } from '@mui/material'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

import DialogNuevoVendedor from '@/components/CRM/Vendedores/DialogNuevoVendedor'
import DialogEditVendedor from '@/components/CRM/Vendedores/DialogEditVendedor'
import {
  DisableVendedor,
  GetEmpleadoByID,
  GetPermisosVendedor,
  GetVendedoresList
} from '@/libs/CRMApi/VendedoresRequest'
import CustomAvatar from '@/@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'
import { crearVendedorResponse, updateVendedor } from '@/components/Tutorial/atom'
import { useAtom } from 'jotai'
import CustomSelectVendedores from '../CustomSelectVendedores'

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


const TableVendedores = () => {

  const params = useParams()
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const valor = JSON.parse(localStorage.getItem('Values')!)

  const [data, setData] = useState<Array<VendedoresTableTypes>>([])
  const [filterData, setFilterData] = useState<Array<VendedoresTableTypes>>([])
  const [permisos, setPermisos] = useState<Permisos>({ puedeCrearVendedor: false, cantidadVendedores: 0 })
  const [stopCreate, setStopCreate] = useState<boolean>(false)
  const [estado, setEstado] = useState<string>('TODOS')

  //const [updated, setUpdateTable] = useState(false)
  const getIdVendedor = (vendorCode: string) => {

    setSeller(vendorCode);
  }

  const [, setOpenGenerar] = useState<boolean>(false)
  const [openNuevo, setOpenNuevo] = useState<boolean>(false)
  const [openEdit, setOpenEdit] = useState<boolean>(false)

  const [dataEdit, setDataEdit] = useState<VendedoresTableTypes>()
  const [dialogType /* setDialogType */] = useState<number>(0)
  const [responseVendedor] = useAtom(crearVendedorResponse)
  const [update, setUpdate] = useAtom(updateVendedor)
  const [seller, setSeller] = useState('0')
  const [firstData, setFirstData] = useState<Array<VendedoresTableTypes>>([])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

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
    GetVendedoresList(seller).then(response => {
      if (Array.isArray(response)) {
        setData(response)

        if (firstData.length == 0) {
          setFirstData(response)
        }
      }


    })
  }, [update, seller])

  useEffect(() => {
    if (estado == 'TODOS') {

      setFilterData(data)

    } else if (estado == 'ACT') {

      const filteredData = data.filter(item => item.status === 'ACT');

      setFilterData(filteredData)
    } else if (estado == 'INA') {

      const filteredData = data.filter(item => item.status === 'INA');

      setFilterData(filteredData)
    }
  }, [estado, data])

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

      DisableVendedor(params).then(() => {
        setUpdate(prev => !prev)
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
                    text: 'Modificar',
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
            {getAvatar({ avatar: row.original })}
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
      columnHelper.accessor('status', {
        header: 'Estado',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.status}
          </Typography>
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
      columnHelper.accessor('direccion', {
        header: 'Direccion',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.direccion}
          </Typography>
        )
      }),
      columnHelper.accessor('pais', {
        header: 'Pais',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.pais}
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
                className='is-[250px]'
              />
              <CustomSelectVendedores getIdVendedor={getIdVendedor} />
              <CustomTextField
                select
                value={estado}
                className='is-[150px]'
                onChange={e => setEstado(e.target.value)}
              >
                <MenuItem value='TODOS'>Todos</MenuItem>
                <MenuItem value='ACT'>Activos</MenuItem>
                <MenuItem value='INA'>Inactivos</MenuItem>
              </CustomTextField>
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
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
