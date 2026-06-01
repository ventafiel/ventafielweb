'use client'

import { useEffect, useState, useMemo } from 'react'

import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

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

import tableStyles from '@core/styles/table.module.css'

import { CardContent, CircularProgress, Switch } from '@mui/material'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams, useRouter } from 'next/navigation'
import type { OperadoresType } from '@/types/apps/Reservaciones/OperadoresTypes'
import type { Locale } from '@/configs/i18n'
import OptionMenu from '@/@core/components/option-menu'
import { getLocalizedUrl } from '@/utils/i18n'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { DeleteOperador } from '@/libs/ReservacionesApi/OperadoresRequest'
import { UpdateReservacionDisponibleStatus } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { normalizeReservacionesSucursalOptions } from '../Localidades/sucursalContext'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import Swal from 'sweetalert2'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type UsersTypeWithAction = OperadoresType & {
  action?: string
}

/**
 * Filtro difuso global para busqueda en tabla con tanstack.
 */
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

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

const columnHelper = createColumnHelper<UsersTypeWithAction>()

/**
 * Props de la tabla de operadores.
 */
type TablaOperadoresProps = {
  tableData?: any[]
  isLoading?: boolean
}

/**
 * Tabla de operadores con acciones de edicion, eliminacion y estado.
 */
const TablaOperadores = ({ tableData, isLoading = false }: TablaOperadoresProps) => {
  const { lang: locale } = useParams()
  const params = useParams()
  const router = useRouter()

  // // States
  // const [addUserOpen, setAddUserOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<any[]>(tableData ?? [])
  const [globalFilter, setGlobalFilter] = useState('')
  const [sucursales, setSucursales] = useState<any[]>([])
  const [selectedSucursal, setSelectedSucursal] = useState<number | null>(null)

  /**
   * Mantiene ids de operadores con actualizacion de estado en curso
   * para bloquear doble click mientras se confirma la API.
   */
  const [pendingStatusIds, setPendingStatusIds] = useState<Set<number>>(new Set())
  const InfoUser = JSON.parse(localStorage.getItem("Values")!)

  /**
   * Aplica un cambio optimista local del switch de disponibilidad.
   *
   * @param operadorId Id del operador a actualizar.
   * @param nextStatus Nuevo estado de disponibilidad.
   */
  const patchOperadorStatus = (operadorId: number, nextStatus: boolean) => {
    setData((prevData: any[]) =>
      prevData.map((item: any) => item.Id === operadorId ? { ...item, isEnable: nextStatus } : item)
    )
  }

  /**
   * Elimina un operador confirmado por el usuario y sincroniza la tabla.
   */
  const EliminarOperador = async (row: any) => {
    const params = {
      EmpresaId: InfoUser.empresaId,
      OperadorId: row.Id,
      usuarioid: InfoUser.usuarioid
    }

    const result = await Swal.fire({
      title: 'Confirmacion',
      text: 'Estas seguro de eliminar este operador?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Si, eliminar',
      cancelButtonText: 'Cancelar'
    })

    if (!result.isConfirmed) {
      return
    }

    await DeleteOperador(params)

    await Swal.fire({
      text: 'Operador Eliminado correctamente',
      icon: 'success',
      confirmButtonText: 'Aceptar'
    })

    setData((prevData: any) => prevData.filter((item: any) => item.Id !== row.Id))
  }


  /**
    * Cambia disponibilidad con estrategia optimista:
    * 1) actualiza UI al instante,
    * 2) persiste en backend,
    * 3) revierte si la API falla.
   */
  const UpdateStatus = async (row: any) => {
    const operadorId = Number(row.Id)

    if (pendingStatusIds.has(operadorId)) return

    const previousStatus = Boolean(row.isEnable)
    const nextStatus = !previousStatus

    patchOperadorStatus(operadorId, nextStatus)
    setPendingStatusIds(prev => new Set(prev).add(operadorId))

    const params = {
      empresaid: InfoUser.empresaId,
      status: nextStatus,
      Reservacion: row.Id,
      usuarioid: InfoUser.usuarioid
    }

    try {
      await UpdateReservacionDisponibleStatus(params)
    } catch {
      patchOperadorStatus(operadorId, previousStatus)
    } finally {
      setPendingStatusIds(prev => {
        const next = new Set(prev)

        next.delete(operadorId)

        return next
      })
    }

    // const dataRequest = await GetReservaciones_Disponible(params.empresaid)

    // setData(dataRequest)
  }

  useEffect(() => {
    setData(tableData ?? [])
  }, [tableData, setData])

  // load sucursales
  useEffect(() => {
    let mounted = true

    const load = async () => {
      try {
        const InfoUser = JSON.parse(localStorage.getItem('Values') ?? '{}')

        const principalNombre =
          InfoUser.empresaName ?? InfoUser.empresa ?? InfoUser.nombreEmpresa ?? 'Sucursal principal'

        const fallback = {
          empresaId: Number(InfoUser.empresaId),
          rnc: InfoUser.rnc,
          nombre: principalNombre
        }

        const resp = await GetSucursales({ empresaId: InfoUser?.empresaId })

        if (!mounted) return

        const normalized = normalizeReservacionesSucursalOptions(resp, fallback)

        setSucursales(normalized)
      } catch {
        if (!mounted) return
        setSucursales([])
      }
    }

    void load()

    return () => {
      mounted = false
    }
  }, [])

  // Hooks
  // const { lang: locale } = useParams()

  //TODO: Agregar funcion de editar y eliminar
  const columns = useMemo<ColumnDef<UsersTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('Id', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.operadores,
        cell: ({ row }) => (
          <div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <PermisosAcciones
                submoduloId={SUBMODULE_IDS.OPERADORES}
                options={[
                  {
                    text: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.editar ?? 'Edit',
                    icon: 'tabler-edit text-[22px]',
                    accionId: ACTION_IDS.MODIFICAR_OPERARIO,
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      onClick: () => {
                        router.push(getLocalizedUrl(`/Reservaciones/Configuracion/AddOperarios?id=${row.original.Id}`, locale as Locale))
                      }
                    }
                  },
                  {
                    text: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.eliminar ?? 'Delete',
                    icon: 'tabler-trash text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      onClick: () => {
                        EliminarOperador(row.original)
                      }
                    }
                  }
                ]}
              >
                {(filteredOptions) => (
                  <OptionMenu
                    iconClassName='text-[22px] text-textSecondary'
                    options={filteredOptions}
                  />
                )}
              </PermisosAcciones>
            </div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <Typography color='text.primary' className='font-medium'>
                {row.original.Id}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Nombre', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.nombre ?? 'Name',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.Image_Url })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.Nombre}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Titulo', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.titulo ?? 'Title',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.Titulo}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Telefono', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.whatsapp,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.Telefono}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('FechaCreacion', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.fechaCreacion ?? 'Creation Date',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography className='capitalize' color='text.primary'>
                {row.original.FechaCreacion}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Id', {
        id: 'Sucursal',
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.sucursal ?? 'Branch',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {(() => {
                  const orig: any = row.original

                  if (orig.SucursalNombre) return orig.SucursalNombre
                  if (orig.sucursal && typeof orig.sucursal === 'string') return orig.sucursal
                  if (orig.Sucursal && typeof orig.Sucursal === 'string') return orig.Sucursal

                  const found = sucursales.find(s => Number(s.empresaId) === Number(orig.SucursalId))

                  if (found && (found.nombre || found.SucursalNombre)) return found.nombre || found.SucursalNombre

                  return orig.SucursalId ?? orig.empresaId ?? '-'
                })()}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('isEnable', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.disponibilidad,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Switch
                color='primary'
                onChange={() => UpdateStatus(row.original)}
                checked={row.original.isEnable}
                disabled={pendingStatusIds.has(Number(row.original.Id))}
              ></Switch>
            </div>
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: useMemo(() => {
      if (!selectedSucursal || selectedSucursal <= 0) return data as any[]

      return (data as any[]).filter(item => {
        const raw = item?.sucursal ?? item?.Sucursal ?? item?.SucursalId ?? item?.empresaId
        const id = Number(raw)

        return Number.isFinite(id) && id === Number(selectedSucursal)
      })
    }, [data, selectedSucursal]),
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

  /**
   * Renderiza el avatar del operador.
   */
  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  return (
    <>
      <Card>
        <CardHeader title={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.titulo} className='pbe-4' />
        {/* <TableFilters setData={setData} tableData={tableData} /> */}
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          {/* <FiltersGanadoresSorteo setData={setData} tableData={data} /> */}
        </CardContent>

        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <div className='flex items-end gap-3 w-full md:w-auto'>
            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1, visibility: 'hidden' }}>
                {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.sucursal ?? 'Branch'}
              </Typography>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.buscar}
                className='is-full sm:is-auto'
              />
            </div>

            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>
                {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.sucursal ?? 'Branch'}
              </Typography>
              <CustomTextField
                select
                value={selectedSucursal ?? 0}
                onChange={e => setSelectedSucursal(Number(e.target.value) || null)}
                className='is-[220px]'
              >
                <MenuItem value={0}>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.todos ?? 'All'}</MenuItem>
                {sucursales.map(s => (
                  <MenuItem key={s.empresaId} value={s.empresaId}>{s.nombre}</MenuItem>
                ))}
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

            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_OPERADORES}>
              <Button
                color='secondary'
                variant='tonal'
                startIcon={<i className='tabler-upload' />}
                className='is-full sm:is-auto'
              >
                {TraduccionPages(params)?.botonExportar}
              </Button>
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_OPERARIO}>
              <Button
                color='primary'
                startIcon={<i className='tabler-plus' />}
                variant='contained'
                className='is-full sm:is-auto'
                href='Configuracion/AddOperarios'
              >
                {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.botonCrear ?? 'Create Operator'}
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
            {isLoading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    <div className='flex items-center justify-center gap-2 py-3'>
                      <CircularProgress size={18} />
                      <span>Cargando datos...</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : table?.getFilteredRowModel().rows.length === 0 ? (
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
        />
      </Card>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default TablaOperadores

// function getAvatar(arg0: { avatar: string; fullName: any }): import("react").ReactNode {
//   throw new Error('Function not implemented.')
// }

