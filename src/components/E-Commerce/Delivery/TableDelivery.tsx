'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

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
import type { DeliveryType } from '@/types/apps/Shopping/DeleveryType'
import CustomAvatar from '@core/components/mui/Avatar'

// Component Imports
//import AddUserDrawer from './AddUserDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { Button, CircularProgress } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

// import ButtonCrear from './ButtonCrear'

// api
import { GetDelivery, DeleteDelivery } from '@/libs/Ecommerce/DeleveryRequestApi'
import { GetEmpresasTiendaByMarketplace, GetMarketplacesByTienda } from '@/libs/CRMApi/AppsRequests'
import OptionMenu from '@/@core/components/option-menu'
import DialogDelivery from './DialogDelivery'
import { formatDate } from '@/utils/Formatter'
import Alert from '@mui/material/Alert'
import Chip from '@mui/material/Chip'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'


declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CategoriaTypeWithAction = DeliveryType & {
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

// Vars

// Column Definitions
const columnHelper = createColumnHelper<CategoriaTypeWithAction>()

const getDeliveryAppName = (delivery: DeliveryType) =>
  delivery.appName || delivery.nombreApp || delivery.appDeliveryName || delivery.nombreAppDelivery || ''

const getEmpresaId = (item: any) => Number(item?.cliente_tiendaID ?? item?.empresaid ?? item?.empresaId ?? item?.id)

const getEmpresaName = (item: any) =>
  String(item?.nombre ?? item?.appName ?? item?.clientName ?? item?.empresaName ?? item?.Nombre ?? 'Sin nombre')

const uniqueDeliveryRows = (deliveryRows: DeliveryType[]) => {
  const rowsByKey = new Map<string, DeliveryType>()

  deliveryRows.forEach(row => {
    rowsByKey.set(`${row.id}-${row.empresaid}`, row)
  })

  return Array.from(rowsByKey.values())
}

const TableDelivery = () => {

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [ViewModal, SetViewModal] = useState(false)

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')
  const valueslocal = JSON.parse(localStorage.getItem('Values')!)
  const [data, setData] = useState<DeliveryType[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [empresaNamesById, setEmpresaNamesById] = useState<Record<number, string>>({})

  const deliverySearchParams = {
    empresaid: valor.empresaId,
    incluirAsociadosMarketplace: true
  }

  const loadDeliveryRows = async () => {
    // Incluye deliverys propios y los de tiendas/marketplaces relacionados para mostrar la app origen.
    const ownDeliveryResponse = await GetDelivery(deliverySearchParams)
    const ownDelivery = Array.isArray(ownDeliveryResponse) ? ownDeliveryResponse : await GetDelivery(valor.empresaId)
    const currentAppName = valor.empresaName ?? valor.empresa ?? valor.nombreEmpresa ?? ''

    const marketplaceStores = await GetEmpresasTiendaByMarketplace({ empresaIdMarketplace: valor.empresaId }).catch(() => [])

    const relatedMarketplaces =
      Array.isArray(marketplaceStores) && marketplaceStores.length > 0
        ? []
        : await GetMarketplacesByTienda({ tiendaId: valor.empresaId }).catch(() => [])

    const relatedMarketplaceName =
      Array.isArray(relatedMarketplaces) && relatedMarketplaces.length > 0 ? getEmpresaName(relatedMarketplaces[0]) : ''

    const namesById: Record<number, string> = {}

    ;[marketplaceStores, relatedMarketplaces].forEach(group => {
      if (!Array.isArray(group)) return

      group.forEach(item => {
        const empresaId = getEmpresaId(item)

        if (empresaId > 0) namesById[empresaId] = getEmpresaName(item)
      })
    })

    setEmpresaNamesById(namesById)

    const deliveryRows = (Array.isArray(ownDelivery) ? ownDelivery : []).map((delivery: DeliveryType) => ({
      ...delivery,
      appName: relatedMarketplaceName || getDeliveryAppName(delivery) || currentAppName
    }))

    if (!Array.isArray(marketplaceStores) || marketplaceStores.length === 0) {
      return uniqueDeliveryRows(deliveryRows)
    }

    const storeDeliveryGroups = await Promise.all(
      marketplaceStores.map(async store => {
        const storeId = getEmpresaId(store)

        if (!storeId || storeId <= 0) return []

        const storeName = getEmpresaName(store)

        try {
          const storeDelivery = await GetDelivery(storeId)

          return Array.isArray(storeDelivery)
            ? storeDelivery.map((delivery: DeliveryType) => ({
                ...delivery,
                appName: getDeliveryAppName(delivery) || storeName
              }))
            : []
        } catch {
          return []
        }
      })
    )

    return uniqueDeliveryRows([...deliveryRows, ...storeDeliveryGroups.flat()])
  }

  const getDeliveryDisplayAppName = (delivery: DeliveryType) => {
    const deliveryEmpresaId = Number(delivery.empresaid)
    const currentEmpresaId = Number(valor.empresaId)

    if (deliveryEmpresaId === currentEmpresaId) {
      return getDeliveryAppName(delivery) || (deliveryEmpresaId > 0 ? empresaNamesById[deliveryEmpresaId] : '')
    }

    return (deliveryEmpresaId > 0 ? empresaNamesById[deliveryEmpresaId] : '') || getDeliveryAppName(delivery)
  }

  const [dataupdate, Setdataupdate] = useState<DeliveryType>({
    id: 0,
    name: '',
    phone: '',
    sexo: '',
    photo: '',
    empresaid: valueslocal.empresaId,
    status: '',
    placa: '',
    trackerId: ''
  })


  useEffect(() => {
    const loadDelivery = async () => {
      setIsLoading(true)

      try {
        setData(await loadDeliveryRows())
      } catch (error) {
        console.error('Error loading delivery:', error)
        setData([])
      } finally {
        setIsLoading(false)
      }
    }

    loadDelivery()
  }, [])


  const OncloseHandler = () => {
    SetViewModal(false)
    Setdataupdate({
      id: 0,
      name: '',
      phone: '',
      sexo: '',
      photo: '',
      empresaid: valueslocal.empresaId,
      status: '',
      placa: '',
      trackerId: ''
    })
  }

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const Refrescardata = () => {
    setData([])
    setIsLoading(true)

    loadDeliveryRows().then(deliveryResponse => {
      setTimeout(() => {
        setData(deliveryResponse)
        setIsLoading(false)
        setAlert(null)
      }, 300)
    }).catch(error => {
      console.error('Error refreshing delivery:', error)
      setData([])
      setIsLoading(false)
    })


  }

  const columns = useMemo<ColumnDef<CategoriaTypeWithAction, any>[]>(
    () => [

      columnHelper.accessor('name', {
        header: TraduccionPages(params).Compras.CategoriaTabla.categoria,
        cell: ({ row }) => (
          <div className='flex flex-wrap justify-between items-center gap-x-4 gap-y-1 is-full'>
            <PermisosAcciones
              options={[
                {
                  text: 'Modificar Delivery',
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.MODIFICAR_DELIVERY,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    onClick: () => {
                      SetViewModal(true)

                      Setdataupdate(row.original)
                    }
                  }
                },
                {
                  text: 'Eliminar Delivery',
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_DELIVERY,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    onClick: () => {
                      DeleteDelivery({
                        id: row.original.id,
                        usuarioid: valueslocal.usuarioid
                      }).then(resp => {
                        setAlert({ message: resp, severity: 'success' })
                        Refrescardata()
                      }).catch(error => {
                        setAlert({ message: error, severity: 'error' })

                      })
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-11'
                  tourClass='step-12'
                  tourProps={11}
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        )
      }),
      columnHelper.accessor('name', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.AñadirProducto.Nombre,
        cell: ({ row }) => (

          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.photo })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.name}
              </Typography>
            </div>
          </div>

        )
      }),
      columnHelper.accessor('phone', {
        header: TraduccionPages(params).Compras.telefono,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.phone}
          </Typography>
        )
      }),
      columnHelper.accessor('sexo', {
        header: TraduccionPages(params).Compras.sexo,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.sexo}
          </Typography>
        )
      }),
      columnHelper.accessor('trackerId', {
        header: TraduccionPages(params).Compras.Trackerid,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.trackerId}
          </Typography>
        )
      }),
      columnHelper.accessor('placa', {
        header: TraduccionPages(params).Compras.placa,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.placa}
          </Typography>
        )
      }),
      columnHelper.accessor('createdDate', {
        header: TraduccionPages(params).Compras.fechaCreacion,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {formatDate(row.original.createdDate)}
          </Typography>
        )
      }),

      columnHelper.accessor('status', {
        header: 'Estatus',
        cell: ({ row }) => (
          <Typography color='text.primary' className='font-medium'>
            <Chip
              label={row.original.status}
              style={{
                backgroundColor: row.original.status === 'Disponible' ? '#e8f5e9' : '#fdecea',
                color: row.original.status === 'Disponible' ? '#4caf50' : '#f44336',
                borderRadius: '4px',
                padding: '2px 8px',
                fontWeight: 'bold'
              }}
              size='small'
              variant='filled'
            />
          </Typography>


        )
      }),
      columnHelper.accessor(row => getDeliveryDisplayAppName(row), {
        id: 'deliveryAppName',
        header: 'Tienda/App',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {getDeliveryDisplayAppName(row.original) || 'N/A'}
          </Typography>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [empresaNamesById]
  )

  const table = useReactTable({
    data: data as any,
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



  return (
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

      <DialogDelivery
        Refrescardata={Refrescardata}
        open={ViewModal}
        onClose={OncloseHandler}
        params={useParams()}
        dataupdate={dataupdate}
      />
      <Card className='step-16'>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder={TraduccionPages(params).Compras.buscarDelivery}
            className='is-full sm:is-auto'
          />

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

            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_DELIVERY}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_NUEVO_DELIVERY}>
              <Button onClick={() => {
                SetViewModal(true)

              }} size='large' variant='contained' color='primary'  >{TraduccionPages(params).Compras.tituloDialogCrear}</Button>
            </AccionPermisoWrapper>
            <div className='step-17'>

            </div>
          </div>
        </div>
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
                              asc: <i className="tabler-chevron-up text-xl" />,
                              desc: <i className="tabler-chevron-down text-xl" />
                            }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                          </div>
                        </>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            {table.getFilteredRowModel().rows.length === 0 ? isLoading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                    <CircularProgress disableShrink />
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                    No hay datos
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
                    );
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
        />
      </Card>

    </>
  )
}

export default TableDelivery
