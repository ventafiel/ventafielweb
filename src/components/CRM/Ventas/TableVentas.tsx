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
import TextField from '@mui/material/TextField';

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

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import { GetReferimientos } from '@/libs/ReferimientosAPi/ReferimientosRequest'

import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import type { VentasTableTypes, ItemType } from '@/types/apps/CRM/VentasTableTypes'
import { GetSalesDetailsByMoths, GetVentasList } from '@/libs/CRMApi/VentasRequestApi'
import CustomAvatar from '@/@core/components/mui/Avatar'
import DetalleVentaDrawer from './DetalleVentaDrawer'
import CircularProgress from '@mui/material/CircularProgress'
import CustomSelectVendedores from '../CustomSelectVendedores'
import type { filtroSupervisores } from '@/types/apps/CRM/ComisionesTableTypes'
import { GetAllSupervisor } from '@/libs/CRMApi/VendedoresRequest'
import { DataSupSellerState } from '@/store/datafiltroStoreSupVen'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = VentasTableTypes & {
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

const TableVentas = () => {
  const params = useParams()
  const [rowSelection, setRowSelection] = useState({})
  const { setSupSellerId } = DataSupSellerState();

  const [globalFilter, setGlobalFilter] = useState('')
  const [year, setYear] = useState('2024')
  const [CodeProductSales, setCodeProductSales] = useState('0')
  const [supervisorId, setSupervisorId] = useState<number>(0)
  const [supervisores, setSupervisores] = useState<Array<filtroSupervisores>>([])
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [open, setOpen] = useState(false)

  const [data, setData] = useState<Array<VentasTableTypes>>([])

  //const [dataFiltered, setDataFiltered] = useState<Array<VentasTableTypes>>([])

  const [dataDatail, setDataDetail] = useState<Array<ItemType>>([])
  const [total, setTotal] = useState(0)
  const [mes, setMes] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [firstData, setFirstData] = useState<Array<VentasTableTypes>>([])

  const defaultSellerId = valor.sellerId == '4' ? '0' : (String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId)
  const [seller, setSeller] = useState(defaultSellerId)
  const [searchTerm, setSearchTerm] = useState('');


  useEffect(() => {
    const param = {
      CompanyId: valor.companycode,
      year: year,
      CodeProductSales: CodeProductSales,
      seller: seller == 0 && valor.sellerId != '4' ? (valor.sellerId.length == 1 ? `0${valor.sellerId}` : valor.sellerId) : seller, // TODO agregar logica para esto en el backend
    }

    GetVentasList(param).then(response => {
      setData(response)
      setIsLoading(false)

      if (firstData.length == 0) {
        setFirstData(response)
      }

    })
  }, [year, CodeProductSales, seller])

  useEffect(() => {
    GetAllSupervisor().then(response => {
      setSupervisores(response)
    })
  }, [])

  useEffect(() => {
    if (valor.sellerId !== '4') {
      setSupervisorId(valor.sellerId)
    }
  }, [valor.sellerId, supervisorId])

  // Filtro Por supervisor, Trae todas las comisiones de los vendedores que son supervisados por el supervisor seleccionado
  /* useEffect(() => {
    if (supervisorId != 0) {
      const comisionesFiltradas: VentasTableTypes[] = []

      data.forEach(item => {

        const supervisorDataSelected = supervisores.find(item => item.supervisorData.sellerId == supervisorId)

        supervisorDataSelected?.sellerIdSupervisados.map(s => {
          if (s == Number(item.sellerCode)) {
            comisionesFiltradas.push(item);
          }
        })

      })

      setDataFiltered(comisionesFiltradas)
    } else {
      setDataFiltered(data)
    }

  }, [supervisorId, data]) */

  useEffect(() => {

    setSeller(defaultSellerId)

  }, [supervisorId])

  const handleClickOpen = (row: VentasTableTypes, month: number) => {
    setCodeProductSales(newCodeProductSales => {
      const parametros = {
        year: year,
        month: month,
        sellerCode: row.sellerCode,
        CompanyId: valor.companycode,
        CodeProductSales: newCodeProductSales
      }

      setTotal(row.totals)
      setMes(month)

      GetSalesDetailsByMoths(parametros).then(response => {
        setDataDetail(response.items)
        setOpen(prev => !prev);
      })

      return newCodeProductSales;
    });

  };

  useEffect(() => {

    setSupSellerId(String(supervisorId));
  }, [supervisorId])


  const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
    () => [
      columnHelper.accessor('sellerName', {
        header: 'Vendedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.fotoVendedor })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sellerName}
              </Typography>
              <Typography className='font-medium' color='text.secundary'>
                {row.original.correoVendedor}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombreSupervisor', {
        header: 'Supervisor',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.fotoSupervisor })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombreSupervisor}
              </Typography>
              <Typography className='font-medium' color='text.secundary'>
                {row.original.correoSupervisor}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('january', {
        header: 'Enero',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 1)
                }}
              >
                {row.original.january != 0 ? row.original.january : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('february', {
        header: 'Febrero',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 2)
                }}
              >
                {row.original.february != 0 ? row.original.february : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('march', {
        header: 'Marzo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 3)
                }}
              >
                {row.original.march != 0 ? row.original.march : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('april', {
        header: 'Abril',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 4)
                }}
              >
                {row.original.april != 0 ? row.original.april : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('may', {
        header: 'Mayo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 5)
                }}
              >
                {row.original.may != 0 ? row.original.may : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('june', {
        header: 'Junio',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 6)
                }}
              >
                {row.original.june != 0 ? row.original.june : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('july', {
        header: 'Julio',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 7)
                }}
              >
                {row.original.july != 0 ? row.original.july : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('august', {
        header: 'Agosto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 8)
                }}
              >
                {row.original.august != 0 ? row.original.august : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('september', {
        header: 'Septiembre',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 9)
                }}
              >
                {row.original.september != 0 ? row.original.september : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('october', {
        header: 'Octubre',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 10)
                }}
              >
                {row.original.october != 0 ? row.original.october : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('november', {
        header: 'Noviembre',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 11)
                }}
              >
                {row.original.november != 0 ? row.original.november : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('december', {
        header: 'Diciembre',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography
                className='font-medium text-blue-500 cursor-pointer'
                onClick={() => {
                  handleClickOpen(row.original, 12)
                }}
              >
                {row.original.december != 0 ? row.original.december : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('totals', {
        header: 'Total',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.totals}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as VentasTableTypes[],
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

  function getYearsList() {
    const currentYear = new Date().getFullYear()

    const yearsList = []

    for (let i = 0; i < 11; i++) {
      yearsList.push(currentYear - i)
    }

    return yearsList
  }

  const yearsList = getYearsList()

  const handleSellerSelect = (selectedSellerId: string) => {

    setSeller(selectedSellerId)
  }

  const filteredSupervisors = supervisores.filter(option =>
    option.supervisorData.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <DetalleVentaDrawer
        open={open}
        data={dataDatail}
        total={total}
        titulo='Detalle de la Venta'
        setOpen={setOpen}
        mes={mes}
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
              <CustomTextField select value={year} className='is-[150px]' onChange={e => setYear(e.target.value)}>
                {yearsList.map((year, index) => (
                  <MenuItem key={index} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                select
                value={CodeProductSales}
                onChange={e => {
                  setIsLoading(true)
                  setData([])

                  setCodeProductSales(e.target.value)
                }}
                className='is-[200px]'
              >
                <MenuItem value='0'>Todos</MenuItem>
                <MenuItem value='41020805'>Licencias de App</MenuItem>
                <MenuItem value='41060000'>Ingresos App Ventafiel</MenuItem>
                <MenuItem value='41063000'>Transacciones Ventafiel</MenuItem>
              </CustomTextField>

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
              <CustomSelectVendedores label='' supervisor={supervisorId} onSellerSelect={handleSellerSelect} />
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
              isLoading ? (
                <tbody>
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      <CircularProgress disableShrink />
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      No hay datos
                    </td>
                  </tr>
                </tbody>
              )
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

export default TableVentas
