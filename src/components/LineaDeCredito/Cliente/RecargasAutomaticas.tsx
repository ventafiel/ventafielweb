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
import { formatNumber } from '@/utils/formatNumber'

import StatisticCard from './Cards/StatisticCard'
import type { RecargaAutomatica, RecargaAutomaticaCards, Tarjeta } from '@/types/apps/LineaDeCredito/Cliente/Recargas'
import { ActivarRecargaAutomatica, CancelarRecargaAutomaticaPorDemanda, EjecutarRecargaAutomaticaPorDemanda, EliminarRecargaAutomatica, GetRecargasAutomaticas, GetRecargasAutomaticasCards, GetTarjetasPorDemanda, InactivarRecargaAutomatica } from '@/libs/CreditcLine/Cliente/Recarga'
import DialogNewRecargaAutomatica from './RecargasAutomaticas/DialogNewRecargaAutomatica'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = RecargaAutomatica & {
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

const RecargasAutomaticas = () => {
    const [rowSelection, setRowSelection] = useState({})

    //data
    const valor = JSON.parse(localStorage.getItem('Values')!)

    //const [params] = useAtom(paramsNavigationLc)

    const [data, setData] = useState<RecargaAutomatica[]>([]);
    const [dataCard, setDataCard] = useState<RecargaAutomaticaCards>({ tarjetas: 0, grupos: 0, subgrupos: 0 });
    const [isEdit, setIsEdit] = useState(false)

    //pagination
    const [page, setPage] = useState(1)
    const [rows, setRows] = useState(10)
    const [search, setSearch] = useState('')
    const [total, setTotal] = useState(0)

    const [recargaId, setRecargaId] = useState<number>(0)

    const [isLoading, setIsLoading] = useState<Boolean>(false)
    const [showCreateRecargaAutomatica, setShowCreateRecargaAutomatica] = useState(false)

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    // Mueve el setTimeout dentro de un useEffect
    useEffect(() => {
        if (alert) {
            const timer = setTimeout(() => {
                setAlert(null)
            }, 5000)


            return () => clearTimeout(timer)
        }
    }, [alert])

    // Solo un useEffect para getData
    useEffect(() => {
        getData();
    }, [rows, page])

    const getCards = async () => {
        try {
            const res = await GetRecargasAutomaticasCards({
                clienteid: valor.clienteId
            })

            setDataCard({
                tarjetas: Number(res.tarjetas),
                grupos: Number(res.cards.grupos),
                subgrupos: Number(res.cards.subgrupos)
            })
        } catch (error) {
            console.error(error)
        }
    }

    const getData = async () => {
        try {
            setIsLoading(true);

            const res = await GetRecargasAutomaticas({
                clienteid: valor.clienteId,
                rows: rows,
                page: page,
                search: search
            })

            setData(res.recargas as RecargaAutomatica[])
            setTotal(Number(res.total))

            setIsLoading(false);


        } catch (error) {
            setData([]);
            setIsLoading(false);
        }


    }

    const EliminarRecarga = async (recargaid: number) => {
        try {
            EliminarRecargaAutomatica({
                clienteid: valor.clienteId,
                recargaid: recargaid,
                empresaid: valor.empresaId,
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
            console.error(error)
        }
    }

    const ActivarRecarga = async (recargaid: number) => {
        try {
            ActivarRecargaAutomatica({
                clienteid: valor.clienteId,
                recargaid: recargaid,
                empresaid: valor.empresaId,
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
            console.error(error)
        }
    }

    const InactivarRecarga = async (recargaid: number) => {
        try {
            InactivarRecargaAutomatica({
                clienteid: valor.clienteId,
                recargaid: recargaid,
                empresaid: valor.empresaId,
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
            console.error(error)
        }
    }

    async function getTarjetasPorDemanda(): Promise<string[]> {
        try {
            const res = await GetTarjetasPorDemanda({
                clienteid: valor.clienteId,
                empresaid: valor.empresaId,
                recargaid: recargaId
            })

            return (res as Tarjeta[]).map((t) => t.tarjetaId);
        } catch (error) {
            console.error(error)

            return []
        }
    }


    const EjecutarRecargaPorDemanda = async (recargaid: number, tarjetas: string[]) => {
        try {
            EjecutarRecargaAutomaticaPorDemanda({
                clienteid: valor.clienteId,
                recargaid: recargaid,
                empresaid: valor.empresaId,
                tarjetas: tarjetas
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
            console.error(error)
        }
    }

    const CancelarRecargaPorDemanda = async (recargaid: number) => {
        try {
            CancelarRecargaAutomaticaPorDemanda({
                clienteid: valor.clienteId,
                recargaid: recargaid,
                empresaid: valor.empresaId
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
            console.error(error)
        }
    }

    const openCreate = () => {
        setShowCreateRecargaAutomatica(true)
    }

    const hideCreateRecargaAutomatica = () => {
        setShowCreateRecargaAutomatica(false)
        getData()
        getCards()
    }


    useEffect(() => {
        getCards();
    }, [])


    useEffect(() => {
        getData();
    }, [rows, page])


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
                                        text: '  Editar ',
                                        icon: 'tabler-edit text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                setRecargaId(Number(row.original.recargaid))
                                                setIsEdit(true);
                                                setShowCreateRecargaAutomatica(true)
                                            }

                                        }
                                    },
                                    {
                                        text: '  Eliminar ',
                                        icon: 'tabler-trash text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                EliminarRecarga(Number(row.original.recargaid))
                                            }

                                        }
                                    },
                                    {
                                        text: '  Activar ',
                                        icon: 'tabler-circle-check text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                ActivarRecarga(Number(row.original.recargaid))
                                            }

                                        }
                                    },
                                    {
                                        text: '  Inactivar',
                                        icon: 'tabler-circle-off text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                InactivarRecarga(Number(row.original.recargaid))
                                            }

                                        }
                                    },
                                    {
                                        text: '  Ejecutar recarga automatica por Demanda',
                                        icon: 'tabler-player-play text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: async () => {
                                                const tarjetas = await getTarjetasPorDemanda()

                                                EjecutarRecargaPorDemanda(Number(row.original.recargaid), tarjetas)
                                            }

                                        }
                                    },
                                    {
                                        text: '  Cancelar recarga automatica por Demanda',
                                        icon: 'tabler-player-stop text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                CancelarRecargaPorDemanda(Number(row.original.recargaid))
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

            columnHelper.accessor('recargaid', {
                header: 'ID',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.recargaid}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('dia', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.dia).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.dia}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('accion', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.accion.accion).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.accion}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tipo', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.tipo.tipo).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tipo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('monto', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.monto).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.monto}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('empresa', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.empresa).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.empresa}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('status', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.status.status).toUpperCase(),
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
            columnHelper.accessor('grupo', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.grupo).toUpperCase(),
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
                header: String(TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.recargaType.subgrupo).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.subgrupo}
                            </Typography>
                        </div>
                    </div>
                )
            })
        ],
        []
    )

    const table = useReactTable({
        data: data as RecargaAutomatica[],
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
                <DialogNewRecargaAutomatica recargaId={recargaId} open={showCreateRecargaAutomatica} onClose={hideCreateRecargaAutomatica} isEdit={isEdit} />
                <Card className='mt-5'>
                    <CardContent className='mt-5 flex items-center justify-between'>
                        <Typography variant='h2' component='h2'>
                            {TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.recargaAutomatica}
                        </Typography>
                        <div className='flex gap-4'>
                            <StatisticCard
                                data={{
                                    stats: formatNumber(dataCard.grupos),
                                    title: TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.grupos,
                                    color: 'primary',
                                    icon: 'tabler-users-group'
                                }
                                }
                            />
                            <StatisticCard
                                data={{
                                    stats: formatNumber(dataCard.subgrupos),
                                    title: TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.subgrupos,
                                    color: 'info',
                                    icon: 'tabler-cpu-2'
                                }
                                }
                            />
                            <StatisticCard
                                data={{
                                    stats: formatNumber(dataCard.tarjetas),
                                    title: TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.tarjetas,
                                    color: 'error',
                                    icon: 'tabler-credit-card'
                                }
                                }
                            />
                        </div>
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
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className='w-[250px]'
                                placeholder={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Buscar}
                            />

                            <Button variant='contained' color='inherit' onClick={() => { getData() }}>{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Buscar}</Button>
                            <Buttonexport data={{ ...data }} />
                            <Button variant='contained' onClick={() => { openCreate() }}>{TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.crearRecargaAutomatica}</Button>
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

export default RecargasAutomaticas
