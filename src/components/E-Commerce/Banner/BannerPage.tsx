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

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type BannerStatus = 'Activo' | 'Programado' | 'Inactivo'

type BannerRow = {
  id: number
  titulo: string
  descripcion: string
  imageUrl: string
  estado: BannerStatus
  programacion: string
  vigencia: string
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

const bannerMockData: BannerRow[] = [
  {
    id: 1,
    titulo: 'Comelonch',
    descripcion: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    imageUrl: '/images/cards/1.png',
    estado: 'Activo',
    programacion: 'Lun, Vie | 09:00 - 18:00',
    vigencia: '8/08/2024 - 8/08/2024'
  },
  {
    id: 2,
    titulo: 'Martes y Jueves de 2x',
    descripcion: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    imageUrl: '/images/cards/2.png',
    estado: 'Programado',
    programacion: 'Mar, Jue | 00:00 - 23:59',
    vigencia: '8/08/2024 - 8/08/2024'
  },
  {
    id: 3,
    titulo: 'Preparar arroz con huevo',
    descripcion: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    imageUrl: '/images/cards/3.png',
    estado: 'Inactivo',
    programacion: 'Todos los días | 00:00 - 23:59',
    vigencia: '8/08/2024 - 8/08/2024'
  }
]

const columnHelper = createColumnHelper<BannerRow>()

const BannerTable = () => {
  const params = useParams()
  const lang = Array.isArray(params?.lang) ? params.lang[0] : params?.lang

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
  const [data] = useState<BannerRow[]>(bannerMockData)
  const [globalFilter, setGlobalFilter] = useState('')
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedBanner, setSelectedBanner] = useState<BannerRow | null>(null)

  const handleGlobalFilterChange = useCallback((value: string | number) => {
    setGlobalFilter(String(value))
  }, [])

  const handleOpenEditDialog = useCallback((banner: BannerRow) => {
    setSelectedBanner(banner)
    setIsEditDialogOpen(true)
  }, [])

  const handleCloseEditDialog = useCallback(() => {
    setIsEditDialogOpen(false)
    setSelectedBanner(null)
  }, [])

  const columns = useMemo<ColumnDef<BannerRow, any>[]>(
    () => [
      {
        id: 'acciones',
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Acciones,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: uiText.edit,
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => handleOpenEditDialog(row.original)
                  }
                },
                {
                  text: uiText.delete,
                  icon: 'tabler-trash text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => console.log('Eliminar banner', row.original.id)
                  }
                }
              ]}
            />
          </div>
        )
      },

      columnHelper.accessor('titulo', {
        header: 'CONTENIDO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <img src={row.original.imageUrl} alt={row.original.titulo} className='w-28 h-14 rounded object-cover' />
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.titulo}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {row.original.descripcion}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('estado', {
        header: 'ESTADO',
        cell: ({ row }) => (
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
          />
        )
      }),

      columnHelper.accessor('programacion', {
        header: 'PROGRAMACIÓN',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.programacion}
          </Typography>
        )
      }),

      columnHelper.accessor('vigencia', {
        header: 'VIGENCIA',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.vigencia}
          </Typography>
        )
      })
    ],
    [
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
    data,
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

          <Button variant='contained' startIcon={<i className='tabler-plus' />}>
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

      <EditBannerDialog open={isEditDialogOpen} onClose={handleCloseEditDialog} banner={selectedBanner} />
    </Card>
  )
}

export default BannerTable
