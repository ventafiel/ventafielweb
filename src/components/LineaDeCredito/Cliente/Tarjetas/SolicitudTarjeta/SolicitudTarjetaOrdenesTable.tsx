'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import TablePagination from '@mui/material/TablePagination'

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

import CustomTextField from '@core/components/mui/TextField'
import OptionMenu from '@/@core/components/option-menu'
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetClienteEmpresaByUsuario } from '@/libs/CreditcLine/Cliente/Tarjeta'
import {
  actualizarOrdenTarjeta,
  eliminarOrdenTarjeta,
  listarEstatusOrdenTarjeta,
  listarOrdenesTarjetas
} from '@/libs/CreditcLine/Cliente/TarjetasOrden'
import type { TarjetaOrden, TarjetaOrdenEstatus } from '@/types/apps/LineaDeCredito/Cliente/TarjetasOrden'
import {
  TIPO_CONSUMO_OPTIONS,
  findEstatusIdByKeywords,
  getEstatusLabel,
  getEstatusOrdenValue,
  getTipoConsumoLabel,
  normalizeEstatusCatalog
} from './constants'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { getSolicitudTarjetaAccionId } from '@/const/actionIds'
import DialogNuevaSolicitudTarjeta from './DialogNuevaSolicitudTarjeta'
import DialogEditarSolicitudTarjeta from './DialogEditarSolicitudTarjeta'
import DialogVerSolicitudTarjeta from './DialogVerSolicitudTarjeta'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type EmpresaOption = { empresaid: number; nombre: string }

type OrdenRow = TarjetaOrden & {
  action?: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

const columnHelper = createColumnHelper<OrdenRow>()

type Props = {
  clienteIdFilter?: number
}

const SolicitudTarjetaOrdenesTable = ({ clienteIdFilter }: Props) => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const isProveedor = valor.tipoUsuariO === 'p'
  const solicitudAccionId = getSolicitudTarjetaAccionId(isProveedor)

  const [data, setData] = useState<TarjetaOrden[]>([])
  const [empresas, setEmpresas] = useState<EmpresaOption[]>([])
  const [estatusCatalog, setEstatusCatalog] = useState<TarjetaOrdenEstatus[]>([])
  const [selectedEmpresa, setSelectedEmpresa] = useState(String(valor.empresaId || ''))
  const [filtroEstatus, setFiltroEstatus] = useState('0')
  const [filtroTipo, setFiltroTipo] = useState('0')
  const [search, setSearch] = useState('')
  const [globalFilter, setGlobalFilter] = useState('')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(10)
  const [isLoading, setIsLoading] = useState(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'warning' } | null>(null)
  const [openNueva, setOpenNueva] = useState(false)
  const [editOrdenId, setEditOrdenId] = useState<number | null>(null)
  const [verOrdenId, setVerOrdenId] = useState<number | null>(null)

  const getEmpresaNombre = useCallback(
    (empresaId: number) => {
      const e = empresas.find(x => x.empresaid === empresaId)

      return e?.nombre ?? String(empresaId)
    },
    [empresas]
  )

  const loadData = async () => {
    setIsLoading(true)

    try {
      const query: { incluirEliminados: boolean; empresaId?: number; clienteId?: number } = {
        incluirEliminados: false
      }

      if (isProveedor) {
        query.empresaId = Number(valor.empresaId)

        if (clienteIdFilter) query.clienteId = clienteIdFilter
      } else {
        query.clienteId = valor.clienteId

        if (selectedEmpresa) query.empresaId = Number(selectedEmpresa)
      }

      const res = await listarOrdenesTarjetas(query)

      setData(Array.isArray(res) ? res : [])
    } catch {
      setData([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const init = async () => {
      try {
        const requests: Promise<unknown>[] = [listarEstatusOrdenTarjeta()]

        if (!isProveedor) {
          requests.unshift(
            GetClienteEmpresaByUsuario({
              clienteid: valor.clienteId,
              usuarioid: valor.usuarioid
            })
          )
        }

        const results = await Promise.all(requests)

        if (!isProveedor) {
          const empresasRes = results[0] as EmpresaOption[]

          setEmpresas(empresasRes || [])

          if (empresasRes?.length > 0 && !selectedEmpresa) {
            setSelectedEmpresa(String(empresasRes[0].empresaid))
          }

          setEstatusCatalog(normalizeEstatusCatalog(results[1]))
        } else {
          setEstatusCatalog(normalizeEstatusCatalog(results[0]))
        }
      } catch {
        setEstatusCatalog([])
      }
    }

    init()
  }, [isProveedor])

  useEffect(() => {
    loadData()
  }, [isProveedor, selectedEmpresa, clienteIdFilter])

  useEffect(() => {
    setGlobalFilter(search)
  }, [search])

  useEffect(() => {
    if (!alert) return

    const t = setTimeout(() => setAlert(null), 5000)

    return () => clearTimeout(t)
  }, [alert])

  const filteredData = useMemo(() => {
    return data.filter(row => {
      if (filtroEstatus !== '0' && String(row.estatus) !== filtroEstatus) return false
      if (filtroTipo !== '0' && String(row.tipoConsumo) !== filtroTipo) return false

      return true
    })
  }, [data, filtroEstatus, filtroTipo])

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rows))

  const handleEliminar = async (ordenId: number) => {
    if (!window.confirm('¿Eliminar esta solicitud?')) return

    try {
      await eliminarOrdenTarjeta(ordenId)
      setAlert({ message: 'Solicitud eliminada correctamente', severity: 'success' })
      loadData()
    } catch (e) {
      setAlert({
        message: e instanceof Error ? e.message : 'No se pudo eliminar',
        severity: 'error'
      })
    }
  }

  const handleAprobar = async (row: TarjetaOrden) => {
    if (!window.confirm('¿Aprobar esta solicitud?')) return

    const estatusAprobado = findEstatusIdByKeywords(estatusCatalog, ['En Proceso'])

    if (estatusAprobado == null) {
      setAlert({ message: 'No se encontró el estatus de aprobación en el catálogo', severity: 'error' })

      return
    }

    try {
      await actualizarOrdenTarjeta(row.ordenId, {
        estatus: estatusAprobado,
        fechaAprovacion: new Date().toISOString()
      })
      setAlert({ message: 'Solicitud aprobada correctamente', severity: 'success' })
      loadData()
    } catch (e) {
      setAlert({
        message: e instanceof Error ? e.message : 'No se pudo aprobar la solicitud',
        severity: 'error'
      })
    }
  }

  const handleRechazar = async (row: TarjetaOrden) => {
    if (!window.confirm('¿Rechazar esta solicitud?')) return

    const estatusRechazado = findEstatusIdByKeywords(estatusCatalog, ['Rechazada'])

    if (estatusRechazado == null) {
      setAlert({ message: 'No se encontró el estatus de rechazo en el catálogo', severity: 'error' })

      return
    }

    try {
      await actualizarOrdenTarjeta(row.ordenId, { estatus: estatusRechazado })
      setAlert({ message: 'Solicitud rechazada correctamente', severity: 'success' })
      loadData()
    } catch (e) {
      setAlert({
        message: e instanceof Error ? e.message : 'No se pudo rechazar la solicitud',
        severity: 'error'
      })
    }
  }

  const actionOptions = (row: TarjetaOrden) => {
    const verOption = {
      text: 'Ver',
      icon: 'tabler-eye text-[20px]',
      accionId: solicitudAccionId,
      linkProps: {
        className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
      },
      menuItemProps: {
        onClick: () => setVerOrdenId(row.ordenId)
      }
    }

    if (isProveedor) {
      return [
        verOption,
        {
          text: 'Aprobar',
          icon: 'tabler-check text-[20px]',
          accionId: solicitudAccionId,
          linkProps: {
            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
          },
          menuItemProps: {
            onClick: () => handleAprobar(row)
          }
        },
        {
          text: 'Rechazar',
          icon: 'tabler-x text-[20px]',
          accionId: solicitudAccionId,
          linkProps: {
            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
          },
          menuItemProps: {
            onClick: () => handleRechazar(row)
          }
        }
      ]
    }

    return [
      verOption,
      {
        text: 'Editar',
        icon: 'tabler-edit text-[20px]',
        accionId: solicitudAccionId,
        linkProps: {
          className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
        },
        menuItemProps: {
          onClick: () => setEditOrdenId(row.ordenId)
        }
      },
      {
        text: 'Eliminar',
        icon: 'tabler-trash text-[20px]',
        accionId: solicitudAccionId,
        linkProps: {
          className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
        },
        menuItemProps: {
          onClick: () => handleEliminar(row.ordenId)
        }
      }
    ]
  }

  const columns = useMemo<ColumnDef<OrdenRow, any>[]>(
    () => [
      {
        id: 'actions',
        header: () => 'ACCIÓN',
        cell: ({ row }) => (
          <div>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <PermisosAcciones options={actionOptions(row.original)}>
                {filteredOptions => (
                  <OptionMenu
                    iconClassName='text-[22px] text-textSecondary'
                    options={filteredOptions}
                  />
                )}
              </PermisosAcciones>
            </div>
          </div>
        )
      },
      columnHelper.accessor('ordenId', {
        header: 'NO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.ordenId}
            </Typography>
          </div>
        )
      }),
      columnHelper.display({
        id: 'proveedor',
        header: 'PROVEEDOR',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {getEmpresaNombre(row.original.empresaId)}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: 'CANTIDAD',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.cantidad}
            </Typography>
          </div>
        )
      }),
      columnHelper.display({
        id: 'tipo',
        header: 'TIPO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {getTipoConsumoLabel(row.original.tipoConsumo)}
            </Typography>
          </div>
        )
      }),
      columnHelper.display({
        id: 'estatus',
        header: 'ESTATUS',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {getEstatusLabel(getEstatusOrdenValue(row.original as Record<string, unknown>), estatusCatalog)}
            </Typography>
          </div>
        )
      }),
      columnHelper.display({
        id: 'fechaSolicitud',
        header: 'FECHA SOLICITUD',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.createdAt?.split('T')[0] ?? '—'}
            </Typography>
          </div>
        )
      }),
      columnHelper.display({
        id: 'fechaAprobacion',
        header: 'FECHA APROBACIÓN',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.fechaAprovacion?.split('T')[0] ?? '—'}
            </Typography>
          </div>
        )
      }),
      columnHelper.display({
        id: 'fechaEntrega',
        header: 'FECHA DE ENTREGA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.fechaEntrega?.split('T')[0] ?? '—'}
            </Typography>
          </div>
        )
      })
    ],
    [estatusCatalog, empresas, valor, getEmpresaNombre, isProveedor]
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { globalFilter },
    initialState: { pagination: { pageSize: 10 } },
    globalFilterFn: fuzzyFilter,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  return (
    <>
      <div>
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

        {!isProveedor && (
          <DialogNuevaSolicitudTarjeta
            open={openNueva}
            onClose={() => setOpenNueva(false)}
            empresas={empresas}
            estatusCatalog={estatusCatalog}
            defaultEmpresaId={selectedEmpresa}
            onSaved={() => {
              setAlert({ message: 'Solicitud creada correctamente', severity: 'success' })
              loadData()
            }}
          />
        )}

        {!isProveedor && (
          <DialogEditarSolicitudTarjeta
            open={editOrdenId != null}
            ordenId={editOrdenId}
            onClose={() => setEditOrdenId(null)}
            empresas={empresas}
            estatusCatalog={estatusCatalog}
            onSaved={() => {
              setAlert({ message: 'Solicitud actualizada correctamente', severity: 'success' })
              loadData()
            }}
          />
        )}

        <DialogVerSolicitudTarjeta
          open={verOrdenId != null}
          ordenId={verOrdenId}
          estatusCatalog={estatusCatalog}
          empresaNombre={
            verOrdenId != null
              ? getEmpresaNombre(data.find(d => d.ordenId === verOrdenId)?.empresaId ?? 0)
              : undefined
          }
          onClose={() => setVerOrdenId(null)}
        />

        <Card className='mt-5'>
          <CardContent className='mt-5 flex items-center justify-between'>
            <Typography variant='h2' component='h2'>
              {isProveedor ? 'Solicitudes de tarjetas (Proveedor)' : 'Solicitudes de tarjetas (Cliente)'}
            </Typography>
          </CardContent>

          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={2}>
              {valor.tipoUsuariO !== 'p' && !isProveedor && (
                <Grid item xs={12} sm={6} md={2.4}>
                  <CustomTextField
                    select
                    fullWidth
                    value={selectedEmpresa}
                    onChange={e => setSelectedEmpresa(e.target.value)}
                    label='Empresa'
                  >
                    <MenuItem value=''>Todas las Empresas</MenuItem>
                    {empresas.map(empresa => (
                      <MenuItem key={empresa.empresaid} value={empresa.empresaid.toString()}>
                        {empresa.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
              )}

              <Grid item xs={12} sm={6} md={2.4}>
                <CustomTextField
                  select
                  fullWidth
                  value={filtroEstatus}
                  onChange={e => setFiltroEstatus(e.target.value)}
                  label='Filtro Estatus'
                >
                  <MenuItem value='0'>Todos</MenuItem>
                  {estatusCatalog.map(e => (
                    <MenuItem key={e.id} value={String(e.id)}>
                      {e.estatus}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={6} md={2.4}>
                <CustomTextField
                  select
                  fullWidth
                  value={filtroTipo}
                  onChange={e => setFiltroTipo(e.target.value)}
                  label='Tipo'
                >
                  <MenuItem value='0'>Todos</MenuItem>
                  {TIPO_CONSUMO_OPTIONS.map(t => (
                    <MenuItem key={t.value} value={String(t.value)}>
                      {t.label}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              <Grid item xs={6} sm={2} md={1}>
                <CustomTextField
                  select
                  value={table.getState().pagination.pageSize}
                  onChange={e => {
                    table.setPageSize(Number(e.target.value))
                    setRows(Number(e.target.value))
                  }}
                  fullWidth
                >
                  <MenuItem value='10'>10</MenuItem>
                  <MenuItem value='25'>25</MenuItem>
                  <MenuItem value='50'>50</MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={0} sm={0} md={4.8} />

              <Grid item xs={12} sm={4} md={3}>
                <CustomTextField
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  fullWidth
                  placeholder={TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Buscar}
                />
              </Grid>

              <Grid item xs={6} sm={3} md={1.2}>
                <Buttonexport data={filteredData} />
              </Grid>

              {!isProveedor && (
                <Grid item xs={6} sm={3} md={2}>
                  <AccionPermisoWrapper accionId={solicitudAccionId}>
                    <Button variant='contained' fullWidth onClick={() => setOpenNueva(true)}>
                      + Nueva solicitud
                    </Button>
                  </AccionPermisoWrapper>
                </Grid>
              )}
            </Grid>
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
              {table.getFilteredRowModel().rows.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      {isLoading ? <CircularProgress disableShrink /> : 'No data'}
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {table
                    .getRowModel()
                    .rows
                    .map(row => (
                      <tr key={row.id}>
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
            component={() => (
              <TablePaginationComponentv2
                table={table}
                total={totalPages}
                onChange={e => setPage(Number(e))}
                selectedPage={page}
              />
            )}
            count={table.getFilteredRowModel().rows.length}
            rowsPerPage={table.getState().pagination.pageSize}
            page={table.getState().pagination.pageIndex}
            onPageChange={(_, pageIndex) => {
              table.setPageIndex(pageIndex)
              setPage(pageIndex + 1)
            }}
            onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
          />
        </Card>
      </div>
    </>
  )
}

export default SolicitudTarjetaOrdenesTable
