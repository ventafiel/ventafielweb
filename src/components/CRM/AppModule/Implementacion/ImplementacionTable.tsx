'use client'

// React Imports
import { useState, useMemo, useEffect } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Chip from '@mui/material/Chip'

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

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'
import TablePaginationComponent from '@components/TablePaginationComponent'
import Buttonexport from '@/components/utils/Buttonexport'
import OptionMenu from '@/@core/components/option-menu'
import CambiarAccion from './CambiarAccion'
import CustomSelectVendedoresVF from '../../CustomSelectVendedoresVF'

// API Imports
import { GetSupervisionImplementacion } from '@/libs/CRMApi/ImplementacionRequests'

// Type Imports
import type { ThemeColor } from '@core/types'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// Tipo de cada fila de la tabla de implementación.
// TODO: alinear estos campos con el DTO del backend cuando exista el endpoint.
export interface ImplementacionRow {
  number: number
  name: string
  client: string
  product: string
  implementationResponsible: string
  seller: string
  sellerPhoto: string
  customerServiceName: string
  customerServicePhoto: string
  implementationPercent: number
  currentStatus: string
  commitmentDate: string | null
  pendingDays: number
}

// Subconjunto del DTO del listado de implementación (ganadas) que consume esta pantalla.
interface CotizacionDTO {
  number: number
  description: string
  clientProspectName: string
  sellerName: string
  sellerPhoto: string
  phase: string
  closeDate: string | null
  porcentajeImplementacion: number
  product: string
  customerServiceName: string
  customerServicePhoto: string
}

// Calcula los días pendientes desde hoy hasta la fecha de compromiso (0 si no hay fecha).
const getPendingDays = (closeDate: string | null): number => {
  if (!closeDate) return 0

  const target = new Date(closeDate)

  if (isNaN(target.getTime())) return 0

  const today = new Date()

  today.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)

  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

// Mapea el DTO del listado a la fila de la tabla de implementación.
// Responsable de Implementación aún no viene del backend: va vacío.
const mapCotizacionToRow = (dto: CotizacionDTO): ImplementacionRow => ({
  number: dto.number,
  name: dto.description,
  client: dto.clientProspectName,
  product: dto.product,
  implementationResponsible: '',
  seller: dto.sellerName,
  sellerPhoto: dto.sellerPhoto,
  customerServiceName: dto.customerServiceName ?? '',
  customerServicePhoto: dto.customerServicePhoto ?? '',
  implementationPercent: dto.porcentajeImplementacion ?? 0,
  currentStatus: dto.phase,
  commitmentDate: dto.closeDate,
  pendingDays: getPendingDays(dto.closeDate)
})

// Lee el sellerId del usuario logueado desde localStorage (con padding de un dígito, igual que en Negociaciones).
const readDefaultSellerId = (): string => {
  try {
    const v = JSON.parse(localStorage.getItem('Values')!)

    return String(v && String(v.sellerId).length === 1 ? `0${v.sellerId}` : v.sellerId)
  } catch {
    return ''
  }
}

const columnHelper = createColumnHelper<ImplementacionRow>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

// Color del Chip según el porcentaje de implementación.
const getPercentColor = (percent: number): ThemeColor => {
  if (percent >= 100) return 'success'
  if (percent >= 75) return 'primary'
  if (percent >= 50) return 'info'
  if (percent >= 25) return 'warning'

  return 'secondary'
}

// Color del Chip según el estado actual.
const getStatusColor = (status: string): ThemeColor => {
  const map: Record<string, ThemeColor> = {
    'Sin iniciar': 'secondary',
    'En proceso': 'info',
    'Completado': 'success',
    'Ganadas': 'success',
    'Atrasado': 'error'
  }

  return map[status] || 'secondary'
}

// Comentado junto con la columna "Fecha Compromiso" (oculta por ahora).
// const formatDate = (date: string | null): string => {
//   if (!date) return 'Sin fecha'
//
//   const parsed = new Date(date)
//
//   if (isNaN(parsed.getTime())) return 'Sin fecha'
//
//   return parsed.toISOString().split('T')[0]
// }

const ImplementacionTable = () => {
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})

  // Intercambio de vista (tabla <-> "Cambiar acción") dentro de la misma pantalla.
  const [openCambiarAccion, setOpenCambiarAccion] = useState(false)
  const [selectedRow, setSelectedRow] = useState<ImplementacionRow | null>(null)

  // Datos reales (phaseID 6 = Ganadas) y filtros de vendedor y estado.
  const [data, setData] = useState<ImplementacionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSellerId, setSelectedSellerId] = useState<string>(readDefaultSellerId)
  const [selectedSupport, setSelectedSupport] = useState<string>('')
  const [selectedProduct, setSelectedProduct] = useState<string>('')

  // Opciones del filtro "Soporte": nombre + foto únicos de customerServiceName presentes en los datos.
  const supportOptions = useMemo(() => {
    const map = new Map<string, string>()

    data.forEach(d => {
      if (d.customerServiceName && !map.has(d.customerServiceName)) {
        map.set(d.customerServiceName, d.customerServicePhoto)
      }
    })

    return Array.from(map, ([name, photo]) => ({ name, photo })).sort((a, b) => a.name.localeCompare(b.name))
  }, [data])

  // Opciones del filtro "Producto": valores únicos de product presentes en los datos.
  const productOptions = useMemo(() => {
    const set = new Set<string>()

    data.forEach(d => {
      if (d.product) set.add(d.product)
    })

    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [data])

  // Filtro de soporte y producto en cliente (vacío = todos).
  const filteredData = useMemo(
    () =>
      data.filter(
        d =>
          (!selectedSupport || d.customerServiceName === selectedSupport) &&
          (!selectedProduct || d.product === selectedProduct)
      ),
    [data, selectedSupport, selectedProduct]
  )

  const fetchData = async () => {
    try {
      setLoading(true)
      const response: CotizacionDTO[] = await GetSupervisionImplementacion(Number(selectedSellerId) || 0, 0)

      setData((response || []).map(mapCotizacionToRow))
    } catch (error) {
      console.error('Error cargando ganadas de implementación:', error)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSellerId])

  const handleSellerSelected = (sellerId: string) => {
    setSelectedSellerId(sellerId)
  }

  const columns = useMemo<ColumnDef<ImplementacionRow, any>[]>(
    () => [
      columnHelper.display({
        id: 'action',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => (
          <OptionMenu
            iconClassName='text-[22px] text-textSecondary'
            options={[
              {
                text: 'Cambiar acción',
                icon: 'tabler-checklist text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary',
                  onClick: () => {
                    setSelectedRow(row.original)
                    setOpenCambiarAccion(true)
                  }
                }
              }
            ]}
          />
        )
      }),
      columnHelper.accessor('number', {
        header: 'Número',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.number}
          </Typography>
        )
      }),
      columnHelper.accessor('client', {
        header: 'Nombre',
        cell: ({ row }) => (
          <Typography
            className='font-medium'
            color='text.primary'
            sx={{ whiteSpace: 'normal', overflowWrap: 'break-word', maxWidth: 220 }}
            title={row.original.client}
          >
            {row.original.client}
          </Typography>
        )
      }),
      columnHelper.accessor('product', {
        header: 'Cliente',
        cell: ({ row }) => (
          <Typography
            className='font-medium'
            color='text.primary'
            sx={{ whiteSpace: 'normal', overflowWrap: 'break-word', maxWidth: 260 }}
            title={row.original.product}
          >
            {row.original.product}
          </Typography>
        )
      }),

      // columnHelper.accessor('implementationResponsible', {
      //   header: 'Responsable',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <CustomAvatar size={34}>{row.original.implementationResponsible?.charAt(0)}</CustomAvatar>
      //       <Typography className='font-medium' color='text.primary'>
      //         {row.original.implementationResponsible}
      //       </Typography>
      //     </div>
      //   )
      // }),
      columnHelper.accessor('seller', {
        header: 'Vendedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <CustomAvatar src={row.original.sellerPhoto} size={34} />
            <Typography className='font-medium' color='text.primary'>
              {row.original.seller}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('customerServiceName', {
        header: 'Soporte',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <CustomAvatar src={row.original.customerServicePhoto} size={34} />
            <Typography className='font-medium' color='text.primary'>
              {row.original.customerServiceName}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('implementationPercent', {
        header: () => <div className='text-center w-full'>% Implementación</div>,
        cell: ({ row }) => (
          <div className='flex justify-center'>
            <Chip
              label={`${row.original.implementationPercent}%`}
              color={getPercentColor(row.original.implementationPercent)}
              variant='tonal'
              size='small'
            />
          </div>
        )
      }),
      columnHelper.accessor('currentStatus', {
        header: () => <div className='text-center w-full'>Estado Actual</div>,
        cell: ({ row }) => (
          <div className='flex justify-center'>
            <Chip
              label={row.original.currentStatus}
              color={getStatusColor(row.original.currentStatus)}
              variant='tonal'
              size='small'
            />
          </div>
        )
      }),

      // columnHelper.accessor('commitmentDate', {
      //   header: 'Fecha Compromiso',
      //   cell: ({ row }) => (
      //     <Typography className='font-medium' color='text.primary'>
      //       {formatDate(row.original.commitmentDate)}
      //     </Typography>
      //   )
      // }),
      // columnHelper.accessor('pendingDays', {
      //   header: () => <div className='text-center w-full'>Días Pendientes</div>,
      //   cell: ({ row }) => {
      //     const isOverdue = row.original.pendingDays <= 0
      //
      //     return (
      //       <div className='flex justify-center'>
      //         <Typography
      //           className='font-medium'
      //           sx={{ color: isOverdue ? '#F44336' : 'text.primary', fontWeight: isOverdue ? 700 : 500 }}
      //         >
      //           {row.original.pendingDays}
      //         </Typography>
      //       </div>
      //     )
      //   }
      // })
    ],
    []
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, globalFilter },
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  // Vista "Cambiar acción": reemplaza la tabla dentro de la misma pantalla (con botón Volver).
  if (openCambiarAccion) {
    return <CambiarAccion row={selectedRow} onClose={() => setOpenCambiarAccion(false)} />
  }

  return (
    <Card>
      <CardContent>
        <Typography variant='h5' className='mb-6'>
          Implementación
        </Typography>

        <div className='flex justify-between items-center'>
          <div className='flex items-center gap-4'>
            <CustomTextField
              placeholder='Buscar'
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value)}
              className='is-[250px]'
            />
            <CustomSelectVendedoresVF label='' onSellerSelect={handleSellerSelected} />
            <CustomTextField
              select
              value={selectedSupport}
              onChange={e => setSelectedSupport(e.target.value)}
              className='is-[220px]'
              placeholder='Soporte'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Todos los soportes</MenuItem>
              {supportOptions.map(opt => (
                <MenuItem key={opt.name} value={opt.name}>
                  <div className='flex items-center gap-2'>
                    <CustomAvatar src={opt.photo} size={22} />
                    <span>{opt.name}</span>
                  </div>
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              select
              value={selectedProduct}
              onChange={e => setSelectedProduct(e.target.value)}
              className='is-[220px]'
              placeholder='Producto'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Todos los productos</MenuItem>
              {productOptions.map(product => (
                <MenuItem key={product} value={product}>
                  {product}
                </MenuItem>
              ))}
            </CustomTextField>
          </div>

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
              <MenuItem value='100'>100</MenuItem>
            </CustomTextField>

            <Buttonexport data={filteredData} />
          </div>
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
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          {loading ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  Cargando...
                </td>
              </tr>
            </tbody>
          ) : table.getFilteredRowModel().rows.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  No hay datos
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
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
  )
}

export default ImplementacionTable
