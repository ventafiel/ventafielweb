'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'

import CardContent from '@mui/material/CardContent'

import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import OptionMenu from '@core/components/option-menu'

import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

import DialogCreatePremio from '@/components/Sorteo/DialogModificarPremio'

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

import {
  GetPremiosInstantaneos,
  DeletePremiosInstantaneos,
  GetEmpresaAcceso
} from '@/libs/Sorteo/PremiosIntantaneoRequest'

import type { PremiosInstaType, selectEmpresaItems } from '@/types/apps/Sorteo/PremiosInsta'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { useTour } from '@reactour/tour'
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

type PremioInstaTypeWithAction = PremiosInstaType & {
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

// Column Definitions
const columnHelper = createColumnHelper<PremioInstaTypeWithAction>()

const UserListTable = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(8)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const params = useParams()

  const tableData: PremiosInstaType[] = []
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(tableData)
  const [type, setType] = useState<number>(0)

  const [deleteTrigger, setDeleteTrigger] = useState(false)
  const [updateTrigger, setUpdateTrigger] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [dataPremioInsta, setDataPremioInsta] = useState<PremiosInstaType>()

  const handleClickOpen = (rowdata: any, type: number) => {
    setType(type)
    setDataPremioInsta(rowdata)
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = () => {
    setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
    setOpenCreate(false)
  }

  const [empresaId, setEmpresaId] = useState<String>(valor.empresaId)

  const [menuItems, setMenuItems] = useState<selectEmpresaItems[]>([])

  useEffect(() => {
    GetEmpresaAcceso(empresaId).then(reponse => {
      setMenuItems(reponse)
    })
  }, [])

  useEffect(() => {
    GetPremiosInstantaneos(empresaId).then(response => {
      setData(response)
    })
  }, [deleteTrigger, empresaId, updateTrigger])

  const columns = useMemo<ColumnDef<PremioInstaTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('premioid', {
        header: TraduccionPages(params)?.Sorteo.PremiosInstaTable.codigo,
        cell: ({ row }) => <Typography>{row.original.premioid}</Typography>
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)?.Sorteo.PremiosInstaTable.nombre,
        cell: ({ row }) => <Typography>{row.original.nombre}</Typography>
      }),
      columnHelper.accessor('grupoid', {
        header: TraduccionPages(params)?.Sorteo.PremiosInstaTable.grupoTerminal,
        cell: ({ row }) => <Typography>{row.original.grupoid}</Typography>
      }),
      columnHelper.accessor('cantidad', {
        header: TraduccionPages(params)?.Sorteo.PremiosInstaTable.cantidad,
        cell: ({ row }) => <Typography>{row.original.cantidad}</Typography>
      }),
      columnHelper.accessor('action', {
        header: TraduccionPages(params)?.Sorteo.PremiosInstaTable.action,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              options={[
                {
                  text: 'Modificar',
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.MODIFICAR_PREMIO_INSTANTANEO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1)
                    }
                  }
                },
                {
                  text: 'Eliminar',
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_PREMIO_INSTANTANEO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      const { premioid, empresaid } = row.original

                      await DeletePremiosInstantaneos({ premioid, empresaid, usuarioid: valor.usuarioid })
                      setDeleteTrigger(prevDeleteTrigger => !prevDeleteTrigger) // Invierte el valor actual del estado
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-12'
                  tourProps={12}
                  tourClass='step-13'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        ),
        enableSorting: false
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as PremiosInstaType[],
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

  // const getAvatar = (params: Pick<UsersType, 'avatar' | 'fullName'>) => {
  //   const { avatar, fullName } = params

  //   if (avatar) {
  //     return <CustomAvatar src={avatar} size={34} />
  //   } else {
  //     return <CustomAvatar size={34}>{getInitials(fullName as string)}</CustomAvatar>
  //   }
  // }

  return (
    <>
      <Card>
        {/* <TableFilters setData={setData} tableData={tableData} /> */}
        <DialogCreatePremio
          open={openCreate}
          onClose={handleClose}
          onCloseUpdate={handleCloseUpdate}
          data={dataPremioInsta}
          type={type}
        />
        <CardContent>
          <Grid container spacing={6}>
            <Grid item xs={12} sm={4}>
              <CustomTextField
                select
                fullWidth
                className='step-9'
                id='select-plan'
                value={empresaId}
                onChange={e => setEmpresaId(e.target.value)}
                SelectProps={{ displayEmpty: true }}
              >
                {/* <MenuItem value='8'>Tennos Business</MenuItem> */}

                {menuItems.map(item => (
                  <MenuItem key={item.empresaId} value={item.empresaId}>
                    {item.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>
        </CardContent>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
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
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(useParams())!.Sorteo.PremiosInstaTable.buscar}
              className='is-full sm:is-auto'
            />
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_PREMIOS_INSTANTANEOS}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_PREMIO_INSTANTANEO}>
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                onClick={() => handleClickOpen(null, 0)}
                className='is-full sm:is-auto step-10'
              >
                {TraduccionPages(useParams())!.Sorteo.PremiosInstaTable.botonCrear}
              </Button>
            </AccionPermisoWrapper>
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
                    No se encontro ningun registro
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
        />
      </Card>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default UserListTable
