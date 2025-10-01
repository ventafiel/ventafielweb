'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'

import TablePagination from '@mui/material/TablePagination'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
    flexRender,
    getCoreRowModel,
    useReactTable,
    getFilteredRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFacetedMinMaxValues,
    getPaginationRowModel,
    getSortedRowModel,
    createColumnHelper
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import Buttonexport from '@/components/utils/Buttonexport'

import CustomTextField from '@core/components/mui/TextField'


import tableStyles from '@core/styles/table.module.css'


import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { Alert, CircularProgress } from '@mui/material'

import OptionMenu from '@/@core/components/option-menu'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { TarjetaInfo } from '@/types/apps/LineaDeCredito/Cliente/Tarjeta'
import { CancelarTarjeta, ReporteTarjetas } from '@/libs/CreditcLine/Cliente/Tarjeta'
import DialogTarjeta from './DialogTarjeta'
import DialogAppBalance from './DialogAppBalance'
import DialogAuditoriaEstado from './DialogAuditoriaEstado'
import { misTarjetasNavigation } from './atom'
import { useAtom } from 'jotai'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}



type TerminalsTypeWithAction = TarjetaInfo & {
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

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TarjetaTable = ({ visible }: { visible: (visible: boolean) => void }) => {
    const [rowSelection, setRowSelection] = useState({})

    //data
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const [data, setData] = useState<TarjetaInfo[]>([]);
    const [isDisminuir, setIsDisminuir] = useState(false)

    //pagination
    const [page, setPage] = useState(1)
    const [rows, setRows] = useState(10)

    const [search, setSearch] = useState('')
    const [total, setTotal] = useState(0)
    const [estado, setEstado] = useState('T')
    const [, setMisTarjetas] = useAtom(misTarjetasNavigation)

    const [tarjetaId, setTarjetaId] = useState<string>('')

    const [isLoading, setIsLoading] = useState<Boolean>(false)
    const [showCreateRecargaAutomatica, setShowCreateRecargaAutomatica] = useState(false)
    const [showAppBalance, setShowAppBalance] = useState(false)
    const [showAuditoriaEstado, setShowAuditoriaEstado] = useState(false)

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)



    const getData = async () => {
        try {
            setIsLoading(true);

            const res = await ReporteTarjetas({
                pageNumber: page,
                pageSize: rows,
                body: {
                    "usuarioid": valor.usuarioid,
                    "empresaid": valor.empresaId,
                    "clienteid": valor.clienteId,
                    "grupoid": null,
                    "subgrupoid": null,
                    "status": (estado == 'T') ? null : estado,
                    "busqueda": search,
                    "balance": null
                }
            })

            setData(res.tarjetas)
            setTotal(res.numberOfPages)

            setIsLoading(false);

        } catch (error) {
            setData([]);
            setIsLoading(false);
        }
    }

    const openCreate = () => {
        setShowCreateRecargaAutomatica(true)
    }

    const hideCreateRecargaAutomatica = () => {
        setShowCreateRecargaAutomatica(false)
        getData()
    }

    const openAppBalance = () => {
        setShowAppBalance(true)
    }

    const hideAppBalance = () => {
        setShowAppBalance(false)
        getData()
    }

    const openAuditoriaEstado = () => {
        setShowAuditoriaEstado(true)
    }

    const hideAuditoriaEstado = () => {
        setShowAuditoriaEstado(false)
    }

    const cancelarTarjeta = async (tarjetaId: string) => {
        try {
            await CancelarTarjeta({
                tarjetaid: tarjetaId,
                usuarioid: valor.usuarioid
            }).then((resp) => {
                if (String(resp).includes("correctamente")) {
                    setAlert({ message: resp, severity: 'success' })
                } else {
                    setAlert({ message: resp, severity: 'warning' })
                }
            }).catch((resp) => {
                setAlert({ message: resp, severity: 'error' })
            }).finally(() => {
                getData()
            })
        } catch (error) {
            throw error
        }
    }

    useEffect(() => {
        getData();
    }, [rows, page])


    useEffect(() => {
        getData();
    }, [])


    const [globalFilter, setGlobalFilter] = useState('')

    const params = useParams()

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
        () => [
            {
                id: 'select',
                header: ({ table }) => (
                    <Checkbox
                        {...{
                            checked: table.getIsAllRowsSelected(),
                            indeterminate: table.getIsSomeRowsSelected(),
                            onChange: table.getToggleAllRowsSelectedHandler()
                        }}
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        {...{
                            checked: row.getIsSelected(),
                            disabled: !row.getCanSelect(),
                            indeterminate: row.getIsSomeSelected(),
                            onChange: row.getToggleSelectedHandler()
                        }}
                    />
                )
            },
            {
                id: 'select',
                header: () => (
                    ''
                ),
                cell: ({ row }) => (
                    <div>
                        <div style={{ display: 'inline-block', marginRight: '10px' }}>
                            <OptionMenu
                                iconClassName='text-[22px] text-textSecondary'
                                options={[
                                    {
                                        text: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.opciones.detalleTarjeta,
                                        icon: 'tabler-file-description text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                visible(false)
                                                setMisTarjetas((prev) => ({
                                                    ...prev,
                                                    tarjetaid: String(row.original.tarjetaid),
                                                    tarjetaHabiente: Number(row.original.tarjetahabienteid)
                                                }))
                                            }
                                        }
                                    },
                                    {
                                        text: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.opciones.RecargarBalance,
                                        icon: 'tabler-refresh text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                setTarjetaId(String(row.original.tarjetaid))
                                                openCreate()
                                            }
                                        }
                                    },
                                    {
                                        text: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.opciones.ActivarAPPBalance,
                                        icon: 'tabler-device-mobile text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                setTarjetaId(String(row.original.tarjetaid))
                                                openAppBalance()
                                            }
                                        }
                                    },
                                    {
                                        text: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.opciones.DisminuirBalance,
                                        icon: 'tabler-trending-down text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                setIsDisminuir(true)
                                                setTarjetaId(String(row.original.tarjetaid))
                                                openCreate()
                                            }
                                        }
                                    },
                                    {
                                        text: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.opciones.CancelarTarjeta,
                                        icon: 'tabler-trash text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                cancelarTarjeta(String(row.original.tarjetaid))
                                            }
                                        }
                                    },
                                    {
                                        text: TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.opciones.ReporteAuditoria,
                                        icon: 'tabler-clipboard-list text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                setTarjetaId(String(row.original.tarjetaid))
                                                openAuditoriaEstado()
                                            }
                                        }
                                    }
                                ]}
                            />
                        </div>
                        <div style={{ display: 'inline-block' }}>
                            <Typography className='font-medium' color='text.primary'></Typography>
                        </div>
                    </div>
                )
            },

            columnHelper.accessor('tarjetaid', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.numero).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tarjetaid}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tarjetahabienteid', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.tarjetahabiente).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tarjetahabienteid}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('balance', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.balance).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.balance}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tanque', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.tanque).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tanque}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('controlada', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.controlada).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.controlada}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('asignacion', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.asignacion).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.asignacion}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('Metodo_Autorizacion', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.tipoAutorizacion).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.Metodo_Autorizacion}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('monto_tope', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.montoTope).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.monto_tope}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('grupo', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Grupo).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.grupo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('subgrupo', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Subgrupo).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.subgrupo}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('celular', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Celular).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.celular}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('vehiculo', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Vehiculo).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.vehiculo}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('placa', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Placa).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.placa}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('kilometraje', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Kilometraje).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.kilometraje}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('status', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Status).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.status}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('fecha_emision', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Emision).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.fecha_emision?.split('T')[0]}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('fecha_vence', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.Vence).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.fecha_vence?.split('T')[0]}
                            </Typography>
                        </div>
                    </div>
                )
            })

        ], []
    )

    const table = useReactTable({
        data: data as TarjetaInfo[],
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
                <DialogTarjeta tarjetaId={String(tarjetaId)} open={showCreateRecargaAutomatica} onClose={hideCreateRecargaAutomatica} isDisminuir={isDisminuir} />
                <DialogAppBalance tarjetaId={String(tarjetaId)} open={showAppBalance} onClose={hideAppBalance} />
                <DialogAuditoriaEstado open={showAuditoriaEstado} onClose={hideAuditoriaEstado} tarjetaId={String(tarjetaId)} />
                <Card className='mt-5'>
                    <CardContent className='mt-5 flex items-center justify-between'>
                        <Typography variant='h2' component='h2'>
                            {TraduccionPages(useParams())!.CreditLine.Cliente.Tarjetas.title}
                        </Typography>
                    </CardContent>
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                        <div className='flex items-center justify-between gap-4'>
                            <div className='flex items-center gap-2'>
                                <Typography className='hidden sm:block'>Show</Typography>
                                <CustomTextField
                                    select
                                    value={table.getState().pagination.pageSize}
                                    onChange={(e) => {
                                        table.setPageSize(Number(e.target.value))
                                        setPage(1)
                                        setRows(Number(e.target.value))
                                    }}
                                    className='is-[70px]'
                                >
                                    <MenuItem value='10'>10</MenuItem>
                                    <MenuItem value='25'>25</MenuItem>
                                    <MenuItem value='50'>50</MenuItem>
                                </CustomTextField>

                            </div>
                        </div>

                        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                            <CustomTextField
                                select
                                className='w-[150px]'
                                value={estado}
                                onChange={(e) => {
                                    setEstado(e.target.value)
                                }}
                            >
                                <MenuItem value='T'>Todos</MenuItem>
                                <MenuItem value='ACT'>Activo</MenuItem>
                                <MenuItem value='INA'>Inactivo</MenuItem>
                            </CustomTextField>
                            <CustomTextField
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className='w-[250px]'
                                placeholder={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Buscar}
                            />

                            <Button variant='contained' color='inherit' onClick={() => { getData() }}>{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Buscar}</Button>
                            <Buttonexport data={{ ...data }} />
                            <Button variant='contained' onClick={() => { }}>{TraduccionPages(useParams())!.CreditLine.Cliente.Tarjetas.opciones.solicitarNuevaTarjeta}</Button>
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
                                            {(isLoading) ? <CircularProgress disableShrink /> : 'No data'}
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
                        component={() =>
                            <TablePaginationComponentv2
                                table={table}
                                total={total}
                                onChange={(e) => {
                                    setPage(Number(e))
                                }}
                                selectedPage={page}
                            />}
                        count={table.getFilteredRowModel().rows.length}
                        rowsPerPage={table.getState().pagination.pageSize}
                        page={table.getState().pagination.pageIndex}
                        onPageChange={(_, page) => {
                            table.setPageIndex(page)
                            setPage(page)
                        }}
                        onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
                    />
                </Card>
            </div>


        </>
    )
}

export default TarjetaTable
