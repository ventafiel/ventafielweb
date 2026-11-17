'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Chip from '@mui/material/Chip'
import CardHeader from '@mui/material/CardHeader'
import type { TextFieldProps } from '@mui/material/TextField'

import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'
import { useParams } from 'next/navigation'

import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'
import TablePaginationComponent from '@/components/TablePaginationComponent'
import OptionMenu from '@/@core/components/option-menu'
import { TraduccionPages } from '@/utils/TraduccionPages'
import EditBannerDialog from './EditBannerDialog'
import { GetBanners, DeleteBanner } from '@/libs/ShoppingApi/BannersRequest'
import type { BannerApi, BannerRow, BannerStatus } from '@/types/apps/Shopping/BannerTypes'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

function formatDateOnly(iso: string): string {
  try {
    const d = new Date(iso)

    return d.toLocaleDateString('es-DO', { day: '2-digit', month: '2-digit', year: 'numeric' })
  } catch {
    return iso
  }
}

const ESTADOS_VALIDOS: BannerStatus[] = ['Activo', 'Inactivo', 'Programado']

function mapBannerApiToRow(b: BannerApi): BannerRow {
  const estadoApi = b.estado?.trim()
  let estado: BannerStatus =
    ESTADOS_VALIDOS.includes(estadoApi as BannerStatus) ? (estadoApi as BannerStatus) : b.activo ? 'Activo' : 'Inactivo'

  if (!b.estado && b.activo) {
    const ahora = new Date()
    const desde = new Date(b.fechaDesde)

    if (desde > ahora) estado = 'Programado'
  }

  const programacion = `${b.horaInicio || '00:00'} - ${b.horaFin || '23:59'}`
  const vigencia = `${formatDateOnly(b.fechaDesde)} - ${formatDateOnly(b.fechaHasta)}`

  const titulo =
    b.titulo ?? (b.descripcion?.slice(0, 50) || `Banner ${b.id}`) + (b.descripcion && b.descripcion.length > 50 ? '...' : '')

  return {
    id: b.id,
    titulo,
    descripcion: b.descripcion || '',
    imageUrl: b.imagenUrl || '',
    estado,
    programacion,
    vigencia,
    raw: b
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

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
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value, debounce, onChange])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const columnHelper = createColumnHelper<BannerRow>()

const BannerTable = () => {
  const params = useParams()
  const lang = Array.isArray(params?.lang) ? params.lang[0] : params?.lang
  const valor = typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('Values') || '{}') : {}
  const empresaId = valor?.empresaId ?? 0
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))
  const showSucursalFilter = !isBranchLimited

  const uiText =
    lang === 'es'
      ? {
        cardTitle: 'Banners Promocionales',
        search: 'Buscar',
        createBanner: 'Crear Banner',
        edit: 'Editar',
        delete: 'Eliminar',
        statusActive: 'Activo',
        statusScheduled: 'Programado',
        statusInactive: 'Inactivo'
      }
      : {
        cardTitle: 'Promotional Banners',
        search: 'Search',
        createBanner: 'Create Banner',
        edit: 'Edit',
        delete: 'Delete',
        statusActive: 'Active',
        statusScheduled: 'Scheduled',
        statusInactive: 'Inactive'
      }

  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<BannerRow[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedBanner, setSelectedBanner] = useState<BannerRow | null>(null)
  const [loading, setLoading] = useState(true)

  const [sucursales, setSucursales] = useState<{ empresaid: number; nombre: string }[]>([])
  const [selectedSucursalFilter, setSelectedSucursalFilter] = useState<string>(() => isBranchLimited ? String(valor.userSucursal) : 'all')

  const filteredBanners = useMemo(() => {
    if (selectedSucursalFilter === 'all') return data

    return data.filter(b => {
      if (b.raw.sucursales && b.raw.sucursales.length > 0) {
        return b.raw.sucursales.some(s => String(s.sucursalid) === selectedSucursalFilter)
      }

      return String(b.raw.sucursalId) === selectedSucursalFilter
    })
  }, [data, selectedSucursalFilter])

  const loadBanners = useCallback(async () => {
    if (!empresaId) return
    setLoading(true)

    try {
      const list = await GetBanners({ empresaid: empresaId })
      const rows = Array.isArray(list) ? list.map((b: BannerApi) => mapBannerApiToRow(b)) : []

      setData(rows)
    } catch (e) {
      console.error(e)
      setData([])
    } finally {
      setLoading(false)
    }
  }, [empresaId])

  useEffect(() => {
    loadBanners()
  }, [loadBanners])

  useEffect(() => {
    if (!valor?.rnc) return
    GetSucursales({ rnc: valor.rnc, status: 'ACT' })
      .then((list: any[]) => {
        let mapped = Array.isArray(list)
          ? list.map((s: any) => ({ empresaid: s.empresaid ?? s.id, nombre: s.nombre || '' }))
          : []

        if (isBranchLimited) {
          mapped = mapped.filter(s => Number(s.empresaid) === Number(valor.userSucursal))
          setSelectedSucursalFilter(String(valor.userSucursal))
        }

        setSucursales(mapped)
      })
      .catch(err => {
        console.error('Error al obtener sucursales para el filtro:', err)
      })
  }, [valor?.rnc, isBranchLimited, valor?.userSucursal])

  const handleGlobalFilterChange = useCallback((value: string | number) => {
    setGlobalFilter(String(value))
  }, [])

  const handleOpenEditDialog = useCallback((banner: BannerRow | null) => {
    setSelectedBanner(banner)
    setIsEditDialogOpen(true)
  }, [])

  const handleCloseEditDialog = useCallback(() => {
    setIsEditDialogOpen(false)
    setSelectedBanner(null)
  }, [])

  const handleDeleteBanner = useCallback(
    async (row: BannerRow) => {
      try {
        await DeleteBanner({ empresaId, id: row.id })
        setData(prev => prev.filter(b => b.id !== row.id))
      } catch (e) {
        console.error(e)
      }
    },
    [empresaId]
  )



  const columns = useMemo<ColumnDef<BannerRow, any>[]>(
    () => [
      {
        id: 'acciones',
        header: () => (
          <div className='w-full flex justify-center uppercase font-semibold text-textSecondary text-[13px] border-r border-[#EAEAEA]'>
            {TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Acciones}
          </div>
        ),
        cell: ({ row }) => (
          <div className='flex items-center justify-center'>
            <PermisosAcciones
              options={[
                {
                  text: uiText.edit,
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.EDITAR_BANNER,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => handleOpenEditDialog(row.original)
                  }
                },
                {
                  text: uiText.delete,
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_BANNER,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => handleDeleteBanner(row.original)
                  }
                }
              ]}
            >
              {filteredOptions =>
                filteredOptions.length > 0 ? (
                  <OptionMenu iconClassName='text-[22px] text-textSecondary' options={filteredOptions} />
                ) : null
              }
            </PermisosAcciones>
          </div>
        )
      },

      columnHelper.accessor('descripcion', {
        header: () => (
          <div className='w-full text-left uppercase font-semibold text-textSecondary text-[13px] border-r border-[#EAEAEA] pl-3'>
            CONTENIDO
          </div>
        ),
        cell: ({ row }) => (
          <div className='flex items-center gap-4 py-1.5'>
            {row.original.imageUrl ? (
              <img
                src={row.original.imageUrl}
                alt={row.original.titulo}
                className='w-[140px] h-[75px] rounded-md object-cover'
              />
            ) : (
              <div className='w-[140px] h-[75px] rounded-md bg-actionSelected flex items-center justify-center'>
                <i className='tabler-photo text-2xl text-textSecondary' />
              </div>
            )}
            <div className='flex flex-col items-start'>
              <Typography variant='subtitle2' className='font-semibold text-textPrimary leading-tight mb-0.5' sx={{ fontSize: '16px' }}>
                {row.original.titulo}
              </Typography>
              <Typography variant='body2' color='text.secondary' className='leading-tight' sx={{ fontSize: '14px' }}>
                {row.original.descripcion}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('estado', {
        header: () => (
          <div className='w-full flex justify-center uppercase font-semibold text-textSecondary text-[13px] border-r border-[#EAEAEA]'>
            ESTADO
          </div>
        ),
        cell: ({ row }) => (
          <div className='flex justify-center w-full'>
            <Chip
              label={
                row.original.estado === 'Activo'
                  ? uiText.statusActive
                  : row.original.estado === 'Programado'
                    ? uiText.statusScheduled
                    : uiText.statusInactive
              }
              color={
                row.original.estado === 'Activo'
                  ? 'success'
                  : row.original.estado === 'Programado'
                    ? 'info'
                    : 'default'
              }
              size='small'
              variant='tonal'
              className='rounded-md font-medium px-2'
              sx={{ '& .MuiChip-label': { fontSize: '14px', py: 0.5 } }}
            />
          </div>
        )
      }),

      columnHelper.accessor('programacion', {
        header: () => (
          <div className='w-full flex justify-center uppercase font-semibold text-textSecondary text-[13px] border-r border-[#EAEAEA]'>
            PROGRAMACIÓN
          </div>
        ),
        cell: ({ row }) => (
          <div className='flex justify-center w-full'>
            <Typography variant='body2' color='text.secondary' sx={{ fontSize: '15px' }}>
              {row.original.programacion}
            </Typography>
          </div>
        )
      }),

      columnHelper.accessor('vigencia', {
        header: () => (
          <div className='w-full flex justify-center uppercase font-semibold text-textSecondary text-[13px]'>
            VIGENCIA
          </div>
        ),
        cell: ({ row }) => (
          <div className='flex justify-center w-full'>
            <Typography variant='body2' color='text.secondary' sx={{ fontSize: '15px' }}>
              {row.original.vigencia}
            </Typography>
          </div>
        )
      })
    ],
    [
      handleDeleteBanner,
      handleOpenEditDialog,
      params,
      uiText.delete,
      uiText.edit,
      uiText.statusActive,
      uiText.statusScheduled,
      uiText.statusInactive
    ]
  )

  const table = useReactTable({
    data: filteredBanners,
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
    <Card className='mt-5'>
      <CardHeader title={uiText.cardTitle} />

      <CardContent className='flex justify-between flex-col items-start md:flex-row md:items-center gap-4'>
        <DebouncedInput
          value={globalFilter ?? ''}
          onChange={handleGlobalFilterChange}
          placeholder={uiText.search}
          className='is-full sm:is-auto'
        />

        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          {showSucursalFilter && (
            <CustomTextField
              select
              value={selectedSucursalFilter}
              onChange={e => setSelectedSucursalFilter(e.target.value)}
              className='min-w-[180px]'
            >
              <MenuItem value='all'>
                {lang === 'es' ? 'Todas las Sucursales' : 'All Branches'}
              </MenuItem>
              {sucursales.map(s => (
                <MenuItem key={s.empresaid} value={String(s.empresaid)}>
                  {s.nombre}
                </MenuItem>
              ))}
            </CustomTextField>
          )}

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

          <Button variant='contained' startIcon={<i className='tabler-plus' />} onClick={() => handleOpenEditDialog(null)}>
            {uiText.createBanner}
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

          {loading ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center py-8'>
                  Cargando...
                </td>
              </tr>
            </tbody>
          ) : table.getFilteredRowModel().rows.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  No hay banners
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {table
                .getRowModel()
                .rows.slice(0, table.getState().pagination.pageSize)
                .map(row => (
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
      />

      <EditBannerDialog
        open={isEditDialogOpen}
        onClose={handleCloseEditDialog}
        banner={selectedBanner}
        empresaId={empresaId}
        rnc={valor?.rnc}
        empresaName={valor?.empresaName}
        onSave={loadBanners}
      />
    </Card>
  )
}

export default BannerTable
