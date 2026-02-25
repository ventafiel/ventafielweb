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

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import { GetReferimientos } from '@/libs/ReferimientosAPi/ReferimientosRequest'

//import { Grid } from '@mui/material'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import type { ComisionesTableTypes, Sale, filtroSupervisores } from '@/types/apps/CRM/ComisionesTableTypes'

import { GetComisionesReportList, GetDetalleComisionPorMes } from '@/libs/CRMApi/ComisionesRequestApi'
import CustomAvatar from '@/@core/components/mui/Avatar'

import DetalleComisionDrawer from './DetalleComisionDrawer'
import CustomSelectVendedores from '../CustomSelectVendedores'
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

type ProductsTypesWithAction = ComisionesTableTypes & {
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
  const [CodeProductSales, setCodeProductSales] = useState('0')
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const { setSupSellerId } = DataSupSellerState();

  const [globalFilter, setGlobalFilter] = useState('')
  const [supervisores, setSupervisores] = useState<Array<filtroSupervisores>>([])
  const [supervisorId, setSupervisorId] = useState<number>(0)
  const [year, setYear] = useState(new Date().getFullYear().toString())
  const [open, setOpen] = useState(false)
  const [total, setTotal] = useState(0)
  const [totalComision, setTotalComision] = useState(0)
  const [mes, setMes] = useState(0)

  const defaultSellerId = valor.sellerId == '4' ? '0' : (String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId)
  const [seller, setSeller] = useState(defaultSellerId)

  const [data, setData] = useState<Array<ComisionesTableTypes>>([])

  //const [dataFiltered, setDataFiltered] = useState<Array<ComisionesTableTypes>>([])

  const [firstData, setFirstData] = useState<Array<ComisionesTableTypes>>([])

  const [dataDatail, setDataDetail] = useState<Array<Sale>>([])
  const [searchTerm, setSearchTerm] = useState('');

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

  useEffect(() => {
    const params = {
      year: year,
      seller: seller == 0 && valor.sellerId != '4' ? (valor.sellerId.length == 1 ? `0${valor.sellerId}` : valor.sellerId) : seller, // TODO agregar logica para esto en el backend
      CodeProductSales: CodeProductSales
    }

    GetComisionesReportList(params).then(response => {
      if (Array.isArray(response)) {
        setData(response)

        if (firstData.length == 0) {
          setFirstData(response)
        }
      }
    })
  }, [year, seller, CodeProductSales])


  // Filtro Por supervisor, Trae todas las comisiones de los vendedores que son supervisados por el supervisor seleccionado
  /* useEffect(() => {
    if (supervisorId != 0) {
      const comisionesFiltradas: ComisionesTableTypes[] = []

      data.forEach(item => {

        const supervisorDataSelected = supervisores.find(item => item.supervisorData.sellerId == supervisorId)

        supervisorDataSelected?.sellerIdSupervisados.map(s => {
          if (s == Number(item.sellerId)) {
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

  const handleClickOpen = (row: ComisionesTableTypes, month: number) => {
    const sellerId = String(row.sellerId).padStart(2, '0')

    setCodeProductSales(newCodeProductSales => {
      const parametros = {
        year: year,
        month: month,
        sellerId: sellerId,
        CodeProductSales: newCodeProductSales
      }

      setTotalComision(row.totals)
      setMes(month)

      GetDetalleComisionPorMes(parametros).then(response => {
        setDataDetail(response.ventas)
        setTotal(response.total_sales)
        setOpen(prev => !prev)
      })

      return newCodeProductSales;
    });
  }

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

              {/* <Typography className='font-medium' color='text.secundary'></Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('enero', {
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
                {row.original.enero != 0 ? row.original.enero : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('febrero', {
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
                {row.original.febrero != 0 ? row.original.febrero : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('marzo', {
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
                {row.original.marzo != 0 ? row.original.marzo : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('abril', {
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
                {row.original.abril != 0 ? row.original.abril : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('mayo', {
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
                {row.original.mayo != 0 ? row.original.mayo : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('junio', {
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
                {row.original.junio != 0 ? row.original.junio : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('julio', {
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
                {row.original.julio != 0 ? row.original.julio : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('agosto', {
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
                {row.original.agosto != 0 ? row.original.agosto : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('septiembre', {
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
                {row.original.septiembre != 0 ? row.original.septiembre : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('octubre', {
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
                {row.original.octubre != 0 ? row.original.octubre : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('noviembre', {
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
                {row.original.noviembre != 0 ? row.original.noviembre : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('diciembre', {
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
                {row.original.diciembre != 0 ? row.original.diciembre : ''}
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
    data: data as ComisionesTableTypes[],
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
    <>
      <DetalleComisionDrawer
        open={open}
        data={dataDatail}
        total={total}
        titulo='Detalle de la Comision'
        setOpen={setOpen}
        totalComision={totalComision}
        mes={mes}
      />

      <div>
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
                {/* <CustomTextField select value={seller} onChange={e => setSeller(e.target.value)} className='is-[250px]'>
                  <MenuItem key={'0'} value={'0'}>
                    Vendedores
                  </MenuItem>
                  {firstData.map(option => (
                    <MenuItem key={option.sellerId} value={String(option.sellerId)}>
                      {option.sellerName}
                    </MenuItem>
                  ))}
                </CustomTextField> */}
                <CustomTextField
                  select
                  value={CodeProductSales}
                  onChange={e => {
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
                <CustomSelectVendedores label="" supervisor={supervisorId} onSellerSelect={handleSellerSelect} />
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
    </>
  )
}

export default TableVentas
