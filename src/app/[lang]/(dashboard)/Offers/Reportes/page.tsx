'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import OptionMenu from '@core/components/option-menu'
import { GetOfferta, inactivarOfferta, activarOfferta, RemoveOfferta } from '@/libs/OffersApi/ofertaRequest'

import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

// import DialogCreatePremio from '@/components/Sorteo/DialogModificarPremio'
import DialogCreateOportunidad from '@/components/Offers/DialogCrearOportunidad'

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

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'
import type { SnackbarCloseReason } from '@mui/material'
import { Alert, CardContent, Snackbar } from '@mui/material'
import OptionMenu from '@/@core/components/option-menu'
import { useTour } from '@reactour/tour'
import Buttonexport from '@/components/utils/Buttonexport'

// Imports para permisos
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type OfertaItemsTypeWithAction = OfertaItemsType & {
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
  debounce = 200,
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
const columnHelper = createColumnHelper<OfertaItemsTypeWithAction>()

const UserListTable = () => {
  const { empresaId, usuarioid } = JSON.parse(localStorage.getItem('Values')!)
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(12)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const tableData: OfertaItemsType[] = []

  // States
  const [rowSelection, setRowSelection] = useState({})

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(tableData)

  const [updateTrigger, setUpdateTrigger] = useState(false)

  const [globalFilter, setGlobalFilter] = useState('')
  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [dataOfertas, setDataOfertas] = useState<OfertaItemsType>()
  const [type, setType] = useState(0)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [open, setOpen] = useState(false)

  // useEffect(() => {

  // }, [])
  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return
    }

    setOpen(false)
  }

  useEffect(() => {
    GetOfferta(empresaId).then(resp => {
      setData(resp)
    })
  }, [empresaId, updateTrigger])

  const handleClickOpen = (rowdata: any, type: number) => {
    setType(type)
    setDataOfertas(rowdata)
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = (type: number) => {
    setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
    setOpenCreate(false)

    setAlert({
      message: type == 1 ? 'Se ha modificado el contenido' : 'Se ha agregado un nuevo contenido',
      severity: 'success'
    })
    setOpen(true)
  }

  const columns = useMemo<ColumnDef<OfertaItemsTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              submoduloId={SUBMODULE_IDS.CONTENIDO}
              options={[
                {
                  text: 'Editar Contenido',
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.EDITAR_CATEGORIA_OFFERS,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1)
                    }
                  }
                },
                {
                  text: 'Eliminar Contenido',
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_CATEGORIA_OFFERS,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      await RemoveOfferta({ id: row.original.id, empresaId })

                      setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-17'
                  tourProps={17}
                  tourClass='step-18'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('nombre', {
        header: 'Titulo de Contenido',
        cell: ({ row }) => <Typography>{row.original.nombre}</Typography>
      }),
      columnHelper.accessor('renglon', {
        header: 'Renglon',
        cell: ({ row }) => <Typography>{row.original.renglon}</Typography>
      }),
      columnHelper.accessor('fecha_inicio', {
        header: 'Fecha de Inicio',
        cell: ({ row }) => <Typography>{row.original.fecha_inicio?.toString() ?? ''}</Typography>
      }),
      columnHelper.accessor('fecha_fin', {
        header: 'Fecha de Fin',
        cell: ({ row }) => <Typography>{row.original.fecha_fin?.toString() ?? ''}</Typography>
      }),
      columnHelper.accessor('descripcion', {
        header: 'Descripción',
        cell: ({ row }) => <Typography>{row.original.descripcion}</Typography>
      }),
      columnHelper.accessor('estado', {
        header: 'Estado',
        cell: ({ row }) => <Typography>{row.original.estado}</Typography>
      }),
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <AccionPermisoWrapper
              submoduloId={SUBMODULE_IDS.CONTENIDO}
              accionId={ACTION_IDS.EDITAR_CATEGORIA_OFFERS}
            >
              <Button
                className='step-16'
                onClick={async () => {
                  if (row.original.estado === 'ACT') {
                    await inactivarOfferta({ id: row.original.id, empresaId, usuarioid: usuarioid })
                  } else {
                    await activarOfferta({ id: row.original.id, empresaId, usuarioid: usuarioid })
                  }

                  setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
                }}
                style={{ color: row.original.estado === 'ACT' ? 'black' : 'gray' }}
              >
                <i
                  className={row.original.estado === 'ACT' ? 'tabler-eye text-[22px]' : 'tabler-eye-off text-[22px]'}
                ></i>
              </Button>
            </AccionPermisoWrapper>
          </div>
        ),
        enableSorting: false
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as OfertaItemsType[],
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
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={alert?.severity} variant='filled' sx={{ width: '100%' }}>
          {alert?.message}
        </Alert>
      </Snackbar>
      <DialogCreateOportunidad
        open={openCreate}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        data={dataOfertas}
        typeId={type}
      />
      <Grid container spacing={6} className='step-13'>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Grid container spacing={6}>
                <Typography fontSize={30} fontWeight={500} style={{ marginLeft: 15, marginTop: 10 }}>
                  Contenido
                </Typography>
              </Grid>
            </CardContent>
            <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder='Buscar Nombre'
                className='is-full sm:is-auto step-14'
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
                <AccionPermisoWrapper
                  submoduloId={SUBMODULE_IDS.CONTENIDO}
                  accionId={ACTION_IDS.EXPORTAR}
                >
                  <Buttonexport data={data} />
                </AccionPermisoWrapper>
                <AccionPermisoWrapper
                  submoduloId={SUBMODULE_IDS.CONTENIDO}
                  accionId={ACTION_IDS.CREAR_CONTENIDO}
                >
                  <Button
                    variant='contained'
                    startIcon={<i className='tabler-plus' />}
                    onClick={() => handleClickOpen(null, 0)}
                    className='is-full sm:is-auto'
                  >
                    Crear Contenido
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
        </Grid>
      </Grid>
    </>
  )
}

export default UserListTable
