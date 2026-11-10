'use client'

// React Imports
import { useCallback, useEffect, useState, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import AddCategoryDrawer, { extractSucursalIds } from '@/components/E-Commerce/Categoria/AddCategoryDrawer'

// Third-party Imports

import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import React from 'react'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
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
import type { CategoriaTypes/*, subCategoryTypes*/ } from '@/types/apps/Shopping/CategoriaTypes'

// Component Imports
//import AddUserDrawer from './AddUserDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { /*Checkbox,*/ Avatar, CircularProgress, Switch } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import ButtonCrear from './ButtonCrear'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'

// api
import { GetAllCategories, DeleteCategory, UpdateCategory } from '@/libs/Ecommerce/CategoriaRequestApi'
import OptionMenu from '@/@core/components/option-menu'
import { useTour } from '@reactour/tour'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'

//import { Values } from '../../../types/apps/UserInfo'
//import Accesos from '../../LoyaltyComponents/MiEmpresa/RolesAccesos'
import type { SnackbarCloseReason } from '@mui/material/Snackbar'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CategoriaTypeWithAction = CategoriaTypes & {
  action?: string
}

type StatusFilter = 'all' | 'active' | 'inactive'

// La API puede devolver isEnable como boolean, numero o texto.
// Este helper evita que valores como "false" se interpreten como activos por Boolean("false").
const isCategoryEnabled = (value: unknown) => {
  if (typeof value === 'boolean') return value

  if (typeof value === 'number') return value === 1

  if (typeof value === 'string') {
    const normalizedValue = value.trim().toLowerCase()

    return normalizedValue === 'true' || normalizedValue === '1' || normalizedValue === 'activo'
  }

  return false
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

const TablaCategoria = () => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const { setCurrentStep } = useTour()
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')

  const [data, setData] = useState<CategoriaTypes[]>([])
  const [updated, setUpdateTable] = useState(false)
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(false)
  const [isSucursalesLoading, setIsSucursalesLoading] = useState(false)
  const [sucursales, setSucursales] = useState<SucursalesTypes[]>([])
  const [selectedSucursal, setSelectedSucursal] = useState<string>(() => isBranchLimited ? String(valor.userSucursal) : '0')
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all')
  const showSucursalFilter = !isBranchLimited && (isSucursalesLoading || sucursales.length > 0)

  const [open, setOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<CategoriaTypes | null>(null)

  // Si el usuario elige una sucursal, las categorias se consultan/guardan con el empresaid de esa sucursal.
  // "Todas las sucursales" usa la empresa principal; no combina categorias de todas las sucursales.
  const selectedEmpresaId = selectedSucursal !== '0' ? Number(selectedSucursal) : valor.empresaId

  const updateTable = () => {
    setUpdateTable(updated => !updated)
  }

  // Filtra las categorias ya cargadas por estado sin hacer otra llamada al API.
  // El helper isCategoryEnabled permite que funcione aunque isEnable venga como boolean, numero o texto.
  const filteredData = useMemo(() => {
    if (selectedStatus === 'all') return data

    return data.filter(category => {
      const isEnabled = isCategoryEnabled(category.isEnable)

      return selectedStatus === 'active' ? isEnabled : !isEnabled
    })
  }, [data, selectedStatus])

  const handleClickOpen = useCallback((rowdata: CategoriaTypes) => {
    setOpen(true)

    setSelectedCategory(rowdata)
    console.log('DATOS A EDITAR', rowdata)
  }, [])

  const [deleteErroropen, setDeleteErrorOpen] = useState(false)
  const [TypeMessage, setTypeMessage] = useState<'error' | 'warning' | 'info' | 'success'>('info')

  const [ErrorMessage, setErrorMessage] = useState('')

  // const handleClick = () => {
  //   setOpen(true)
  // }

  const handleClose = (event?: React.SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return
    }

    setDeleteErrorOpen(false)
  }

  useEffect(() => {
    if (!valor?.rnc) return

    let isActive = true

    setIsSucursalesLoading(true)

    // Carga las sucursales activas de cualquier proveedor usando su RNC.
    // Este listado puede incluir sucursales internas que la app cliente oculte con otros filtros.
    GetSucursales({ rnc: valor.rnc, status: 'ACT' })
      .then(response => {
        if (!isActive) return

        let sucursalesDisponibles = Array.isArray(response) ? response : []

        if (isBranchLimited) {
          sucursalesDisponibles = sucursalesDisponibles.filter(s => Number(s.empresaid) === Number(valor.userSucursal))
          setSucursales(sucursalesDisponibles)
          setSelectedSucursal(String(valor.userSucursal))
        } else {
          setSucursales(sucursalesDisponibles)
          setSelectedSucursal('0')
        }
      })
      .catch(error => {
        if (!isActive) return

        console.error('Error fetching sucursales:', error)
        setSucursales([])
        setSelectedSucursal(isBranchLimited ? String(valor.userSucursal) : '0')
      })
      .finally(() => {
        if (!isActive) return

        setIsSucursalesLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [valor?.rnc, isBranchLimited, valor?.userSucursal])

  useEffect(() => {
    if (isSucursalesLoading) return

    let isActive = true

    setIsCategoriesLoading(true)
    const isSpecificBranch = selectedSucursal !== '0'
    const soloEstaSucursal = Boolean(isSpecificBranch)

    // Recarga la tabla cada vez que cambia la sucursal seleccionada o se crea/edita una categoria.
    GetAllCategories({ empresaId: selectedEmpresaId, soloEstaSucursal })
      .then(response => {
        if (!isActive) return

        setData(Array.isArray(response) ? response as CategoriaTypes[] : [])
      })
      .catch(error => {
        if (!isActive) return

        console.error('Error fetching categories:', error)
        setData([])
      })
      .finally(() => {
        if (!isActive) return

        setIsCategoriesLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [updated, selectedEmpresaId, selectedSucursal, isSucursalesLoading])

  const handleEnableCategory = useCallback(async (row: CategoriaTypes) => {
    try {
      const nuevoEstado = !isCategoryEnabled(row.isEnable)
      const isCategoriaPrincipal = Boolean(row.isCategoria_principal)

      const originEmpresaId = Number(row.empresaId ?? (row as any).empresaid ?? valor.empresaId)

      const hasSucursalesInRow =
        row.sucursales !== undefined ||
        (row as any).sucursalIds !== undefined ||
        (row as any).empresaIds !== undefined ||
        row.empresaId !== undefined ||
        (row as any).empresaid !== undefined

      const payload: any = {
        id: row.id,
        usuarioid: valor.usuarioid,
        empresaId: originEmpresaId,
        nombre: row.nombre,
        descripcion: row.descripcion,
        imagenUrl: row.imagenUrl ?? null,
        isEnable: nuevoEstado,
        isCategoria_principal: isCategoriaPrincipal,
        ...(hasSucursalesInRow ? { sucursales: extractSucursalIds(row) } : {})
      }

      if (!isCategoriaPrincipal) {
        payload.categoria_principal = row.categoria_principal
      }

      await UpdateCategory(payload)

      setData(prevData =>
        (prevData as CategoriaTypes[]).map(item =>
          item.id === row.id ? { ...item, isEnable: nuevoEstado } : item
        )
      )
    } catch (error: any) {
      console.error('Error al actualizar el estado de la categoria:', error)
      
      const defaultError =
        TraduccionPages(params)?.Compras?.CategoriaTabla?.errorOperacion || 'No pudo realizarse la operación'

      setTypeMessage('error')
      setErrorMessage(defaultError)
      setDeleteErrorOpen(true)
    }
  }, [selectedEmpresaId, valor.usuarioid])

  const columns = useMemo<ColumnDef<CategoriaTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('acciones', {
        header: TraduccionPages(params).Compras.CategoriaTabla.acciones,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              options={[
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit,
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.EDITAR_CATEGORIA_ECOMMERCE,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original)
                      setCurrentStep(21)
                    }
                  }
                },
                {
                  text: TraduccionPages(params)?.Compras.ComprasSubMenu.Funciones.Eliminar,
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_CATEGORIA_ECOMMERCE,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      const categoryEmpresaId = row.original.empresaId || (row.original as any).empresaid || selectedEmpresaId || valor.empresaId
                      const respFromDeleting = DeleteCategory({ empresaId: categoryEmpresaId, id: row.original.id, usuarioid: valor.usuarioid })

                      let Respuesta: any

                      respFromDeleting.then(resp => {
                        console.log('resp: ', resp)
                        Respuesta = resp
                        console.log('Respuesta: ', Respuesta)

                        if (Respuesta.from === 'success') {
                          setTypeMessage(Respuesta.from)
                          setErrorMessage(Respuesta.error)
                          setDeleteErrorOpen(true)
                          location.reload()
                        } else if (Respuesta.from === 'error') {
                          setTypeMessage(Respuesta.from)
                          setErrorMessage(Respuesta.error)
                          setDeleteErrorOpen(true)
                        }
                      })

                      //location.reload()
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-20'
                  tourProps={20}
                  tourClass='step-21'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        )


      }),

      columnHelper.accessor('isEnable', {
        header: TraduccionPages(params).Compras.CategoriaTabla.estado,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <AccionPermisoWrapper accionId={ACTION_IDS.EDITAR_CATEGORIA_ECOMMERCE}>
              <Switch
                checked={isCategoryEnabled(row.original.isEnable)}
                onChange={() => handleEnableCategory(row.original)}
              />
            </AccionPermisoWrapper>
          </div>
        )
      }),

      columnHelper.accessor('nombre', {
        header: TraduccionPages(params).Compras.CategoriaTabla.categoria,
        cell: ({ row }) => {
          return (
            <div className='flex flex-wrap items-center gap-3 is-full'>
              <Avatar
                src={row.original.imagenUrl || undefined}
                alt={row.original.nombre}
                variant='rounded'
                sx={{ width: 44, height: 44 }}
              >
                {row.original.nombre?.charAt(0).toUpperCase()}
              </Avatar>
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {row.original.nombre}
                </Typography>
                <Typography variant='body2'>{row.original.descripcion}</Typography>
              </div>
            </div>
          )
        }
      }),

      columnHelper.accessor('cantidadProducto', {
        header: TraduccionPages(params).Compras.CategoriaTabla.totalProductos,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.cantidadProducto}
          </Typography>
        )
      }),
      columnHelper.accessor('totalGanacias', {
        header: TraduccionPages(params).Compras.CategoriaTabla.totalGanacias,
        cell: ({ row }) => (
          <Typography className='capitalize justify-center' color='text.primary'>
            {row.original.totalGanacias ?? 0}$
          </Typography>
        )
      }),

    ],
    [handleClickOpen, handleEnableCategory, params, selectedEmpresaId, setCurrentStep, valor.usuarioid]
  )

  const table = useReactTable({
    data: filteredData as any,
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
    getExpandedRowModel: getExpandedRowModel(),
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
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={deleteErroropen}
        autoHideDuration={6000}
        onClose={handleClose}
      >
        <Alert onClose={handleClose} severity={TypeMessage} variant='filled' sx={{ width: '100%' }}>
          {ErrorMessage}
        </Alert>
      </Snackbar>
      <Card className='step-16'>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <div className='flex flex-col sm:flex-row is-full md:is-auto items-start sm:items-center gap-4'>
            {showSucursalFilter && (
              <CustomTextField
                select
                id='select-sucursal'
                className='is-full sm:is-[250px]'
                SelectProps={{ displayEmpty: true }}
                value={selectedSucursal}
                disabled={isSucursalesLoading || isCategoriesLoading}
                onChange={e => setSelectedSucursal(e.target.value)}
              >
                <MenuItem value='0'>
                  {isSucursalesLoading ? 'Cargando sucursales...' : 'Todas las sucursales'}
                </MenuItem>
                {sucursales.map(sucursal => (
                  <MenuItem key={sucursal.empresaid} value={String(sucursal.empresaid)}>
                    {sucursal.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            )}

            <CustomTextField
              select
              id='select-status'
              className='is-full sm:is-[180px]'
              value={selectedStatus}
              disabled={isCategoriesLoading}
              onChange={e => setSelectedStatus(e.target.value as StatusFilter)}
            >
              <MenuItem value='all'>Todas</MenuItem>
              <MenuItem value='active'>Activas</MenuItem>
              <MenuItem value='inactive'>Inactivas</MenuItem>
            </CustomTextField>

            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(params).Compras.CategoriaTabla.buscarCategoria}
              className='is-full sm:is-auto'
              disabled={isCategoriesLoading}
            />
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

            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_CATEGORIAS_ECOMMERCE}>
              <Buttonexport data={filteredData} />
            </AccionPermisoWrapper>
            <div className='step-17'>
              <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_NUEVA_CATEGORIA}>
                <ButtonCrear
                  buttonTitle={TraduccionPages(params).Compras.CategoriaDrawer.tituloAgregar}
                  Dialog={AddCategoryDrawer}
                  updateTable={updateTable}

                  // El drawer de crear hereda la sucursal seleccionada para guardar en el lugar correcto.
                  dialogProps={{ empresaId: selectedEmpresaId }}
                />
              </AccionPermisoWrapper>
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
            {isCategoriesLoading || isSucursalesLoading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    <div className='flex items-center justify-center gap-3 py-8'>
                      <CircularProgress size={24} />
                      <Typography color='text.secondary'>
                        {isSucursalesLoading ? 'Cargando sucursales...' : 'Cargando categorias...'}
                      </Typography>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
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
                      <React.Fragment key={row.id}>
                        <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          ))}
                        </tr>

                      </React.Fragment>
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
      <AddCategoryDrawer
        open={open}
        data={selectedCategory}
        titulo={TraduccionPages(params)?.Reseervaciones.ConfiguracionDropDown.modificar}
        setOpen={value => setOpen(value)}
        updateTable={updateTable}

        // El drawer de editar tambien usa la sucursal filtrada para no actualizar la empresa principal por error.
        empresaId={selectedEmpresaId}
      />
    </>
  )
}

export default TablaCategoria
