'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Checkbox from '@mui/material/Checkbox'
import TablePagination from '@mui/material/TablePagination'
import Menu from '@mui/material/Menu'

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
import { Alert, CircularProgress, Divider } from '@mui/material'

import OptionMenu from '@/@core/components/option-menu'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { TarjetaInfo } from '@/types/apps/LineaDeCredito/Cliente/Tarjeta'
import { CancelarTarjeta, ReporteTarjetas, GetGrupos, GetSubgrupos, GetClienteEmpresaByUsuario, ActivarTarjeta, InactivarTarjeta } from '@/libs/CreditcLine/Cliente/Tarjeta'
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
    const [, setMisTarjetas] = useAtom(misTarjetasNavigation)

    // Estados para los nuevos selects
    const [status, setStatus] = useState('ACT')
    const [grupos, setGrupos] = useState<{ areaid: number, nombre: string }[]>([])
    const [subgrupos, setSubgrupos] = useState<{ subareaid: number, nombre: string }[]>([])
    const [empresas, setEmpresas] = useState<{ empresaid: number, nombre: string }[]>([])
    const [selectedGrupo, setSelectedGrupo] = useState('')
    const [selectedSubgrupo, setSelectedSubgrupo] = useState('')

    // Modificado: Inicializa con empresaId para que la data cargue correctamente desde el inicio
    const [selectedEmpresa, setSelectedEmpresa] = useState(String(valor.empresaId || ''))

    const [tarjetaIds, setTarjetaIds] = useState<string[]>([])
    const [tarjetaIdIndividual, setTarjetaIdIndividual] = useState<string>('')
    const [selectedAction, setSelectedAction] = useState('')
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
    const openMenu = Boolean(anchorEl)

    const [isLoading, setIsLoading] = useState<Boolean>(false)
    const [showCreateRecargaAutomatica, setShowCreateRecargaAutomatica] = useState(false)
    const [showAppBalance, setShowAppBalance] = useState(false)
    const [showAuditoriaEstado, setShowAuditoriaEstado] = useState(false)

    // const [balance, setBalance] = useState<number | null>(3);

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)

    useEffect(() => {
        loadEmpresas();
    }, [])

    useEffect(() => {
        getData();
    }, [selectedEmpresa])

    const getData = async () => {
        try {
            setIsLoading(true);

            // Ensure we have a valid empresa ID
            const empresaIdToUse = selectedEmpresa || String(valor.empresaId) || '';

            const res = await ReporteTarjetas({
                pageNumber: page,
                pageSize: rows,
                body: {
                    "usuarioid": valor.usuarioid,
                    "empresaid": empresaIdToUse,
                    "clienteid": valor.clienteId,
                    "grupoid": selectedGrupo || null,
                    "subgrupoid": selectedSubgrupo || null,
                    "status": (status == '0') ? null : status,
                    "busqueda": search,

                    //    "balance": (balance === 3) ? null : balance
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

    const loadGrupos = async () => {
        try {
            const res = await GetGrupos(valor.clienteId);

            setGrupos(res || []);
        } catch (error) {
            console.error('Error loading grupos:', error);
            setGrupos([]);
        }
    }

    const loadSubgrupos = async (areaid: string) => {
        if (!areaid) {
            setSubgrupos([]);

            return;
        }

        try {
            const res = await GetSubgrupos({
                clienteid: valor.clienteId,
                areaid: areaid
            });

            setSubgrupos(res || []);
        } catch (error) {
            console.error('Error loading subgrupos:', error);
            setSubgrupos([]);
        }
    }

    const loadEmpresas = async () => {
        try {
            const res = await GetClienteEmpresaByUsuario({
                clienteid: valor.clienteId,
                usuarioid: valor.usuarioid
            });

            setEmpresas(res || []);

            // Set the first empresa as default if no empresa is selected
            if (res && res.length > 0 && !selectedEmpresa) {
                const firstEmpresa = String(res[0]?.empresaid);

                setSelectedEmpresa(firstEmpresa);
                setMisTarjetas((prev) => ({
                    ...prev,
                    empresaid: Number(res[0]?.empresaid)
                }))
            }
        } catch (error) {
            console.error('Error loading empresas:', error);
            setEmpresas([]);
        }
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setStatus(event.target.value);
    }

    const handleGrupoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const grupoId = event.target.value;

        setSelectedGrupo(grupoId);
        setSelectedSubgrupo('');

        if (grupoId) {
            loadSubgrupos(grupoId);
        } else {
            setSubgrupos([]);
        }
    }

    const openCreate = () => {
        setShowCreateRecargaAutomatica(true)
    }

    const hideCreateRecargaAutomatica = () => {
        setShowCreateRecargaAutomatica(false)
        setIsDisminuir(false)
        setTarjetaIds([])
        setRowSelection({})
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

    const activarTarjeta = async (tarjetaId: string) => {
        try {
            await ActivarTarjeta({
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

    const inactivarTarjeta = async (tarjetaId: string) => {
        try {
            await InactivarTarjeta({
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

    // Funciones para acciones múltiples
    const getSelectedTarjetaIds = (selectedRows: any[]) => {
        return selectedRows.map(row => row.original.tarjetaid)
    }

    const ejecutarAccionMultiple = async (accion: 'activar' | 'inactivar' | 'cancelar', selectedRows: any[]) => {
        const tarjetasSeleccionadas = getSelectedTarjetaIds(selectedRows)

        if (tarjetasSeleccionadas.length === 0) {
            setAlert({ message: 'No hay tarjetas seleccionadas', severity: 'warning' })

            return
        }

        setIsLoading(true)
        let successCount = 0
        let errorCount = 0

        for (const tarjetaId of tarjetasSeleccionadas) {
            try {
                if (accion === 'activar') {
                    await ActivarTarjeta({
                        tarjetaid: String(tarjetaId),
                        usuarioid: valor.usuarioid
                    })
                } else if (accion === 'inactivar') {
                    await InactivarTarjeta({
                        tarjetaid: String(tarjetaId),
                        usuarioid: valor.usuarioid
                    })
                } else if (accion === 'cancelar') {
                    await CancelarTarjeta({
                        tarjetaid: String(tarjetaId),
                        usuarioid: valor.usuarioid
                    })
                }

                successCount++
            } catch (error) {
                errorCount++
            }
        }

        setIsLoading(false)
        setRowSelection({})

        if (errorCount === 0) {
            setAlert({
                message: `${successCount} tarjeta(s) ${accion === 'activar' ? 'activadas' : accion === 'inactivar' ? 'inactivadas' : 'canceladas'} correctamente`,
                severity: 'success'
            })
        } else {
            setAlert({
                message: `${successCount} exitosas, ${errorCount} fallidas`,
                severity: 'warning'
            })
        }

        getData()
    }

    const abrirRecargaMultiple = (selectedRows: any[]) => {
        const tarjetasSeleccionadas = getSelectedTarjetaIds(selectedRows)

        if (tarjetasSeleccionadas.length === 0) {
            setAlert({ message: 'No hay tarjetas seleccionadas', severity: 'warning' })

            return
        }

        setTarjetaIds(tarjetasSeleccionadas.map(id => String(id)))
        openCreate()
    }

    const abrirDisminuirMultiple = (selectedRows: any[]) => {
        const tarjetasSeleccionadas = getSelectedTarjetaIds(selectedRows)

        if (tarjetasSeleccionadas.length === 0) {
            setAlert({ message: 'No hay tarjetas seleccionadas', severity: 'warning' })

            return
        }

        setIsDisminuir(true)
        setTarjetaIds(tarjetasSeleccionadas.map(id => String(id)))
        openCreate()
    }

    useEffect(() => {
        getData();
    }, [rows, page])

    useEffect(() => {
        loadGrupos();
        loadEmpresas();
        getData();
    }, [])

    // Llamar getData cuando cambien los filtros
    useEffect(() => {
        if (selectedEmpresa) {
            getData();
        }
    }, [status, selectedGrupo, selectedSubgrupo, search])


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
                // Columna de menú de opciones (tres puntos) para las acciones de cada tarjeta
                id: 'actions',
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
                                                setTarjetaIds([String(row.original.tarjetaid)])
                                                openCreate()
                                            }
                                        }
                                    },
                                    {
                                        text: 'Activar Tarjeta',
                                        icon: 'tabler-check text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                activarTarjeta(String(row.original.tarjetaid))
                                            }
                                        }
                                    },
                                    {
                                        text: 'Inactivar Tarjeta',
                                        icon: 'tabler-x text-[20px]',
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                inactivarTarjeta(String(row.original.tarjetaid))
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
                                                setTarjetaIdIndividual(String(row.original.tarjetaid))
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
                                                setTarjetaIds([String(row.original.tarjetaid)])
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
                                                setTarjetaIdIndividual(String(row.original.tarjetaid))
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
            columnHelper.accessor('tarjetaHabiente', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.tarjetahabiente).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tarjetaHabiente}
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

            // columnHelper.accessor('Metodo_Autorizacion', {
            //     header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.tarjetaType.tipoAutorizacion).toUpperCase(),
            //     cell: ({ row }) => (
            //         <div className='flex items-center gap-3'>
            //             <div className='flex flex-col'>
            //                 <Typography className='font-medium' color='text.primary'>
            //                     {row.original.Metodo_Autorizacion}
            //                 </Typography>
            //             </div>
            //         </div>
            //     )
            // }),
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
                <DialogTarjeta tarjetaIds={tarjetaIds} open={showCreateRecargaAutomatica} onClose={hideCreateRecargaAutomatica} isDisminuir={isDisminuir} empresaid={Number(selectedEmpresa)} />
                <DialogAppBalance tarjetaId={String(tarjetaIdIndividual)} open={showAppBalance} onClose={hideAppBalance} />
                <DialogAuditoriaEstado open={showAuditoriaEstado} onClose={hideAuditoriaEstado} tarjetaId={String(tarjetaIdIndividual)} />
                <Card className='mt-5'>
                    <CardContent className='mt-5 flex items-center justify-between'>
                        <Typography variant='h2' component='h2'>
                            {TraduccionPages(useParams())!.CreditLine.Cliente.Tarjetas.title}
                        </Typography>
                    </CardContent>

                    {/* Botón flotante de acciones múltiples */}
                    {Object.keys(rowSelection).length > 0 && (
                        <div
                            style={{
                                position: 'fixed',
                                bottom: '80px',
                                right: '30px',
                                zIndex: 1000
                            }}
                        >
                            <Button
                                variant='contained'
                                onClick={(e) => setAnchorEl(e.currentTarget)}
                                sx={{
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                    minWidth: '300px',
                                    height: '56px',
                                    textTransform: 'none',
                                    fontSize: '1.1rem',
                                    fontWeight: 'bold'
                                }}
                                endIcon={<i className='tabler-chevron-down' />}
                            >
                                Acciones ({Object.keys(rowSelection).length})
                            </Button>
                            <Menu
                                anchorEl={anchorEl}
                                open={openMenu}
                                onClose={() => setAnchorEl(null)}
                                anchorOrigin={{
                                    vertical: 'top',
                                    horizontal: 'left'
                                }}
                                transformOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'left'
                                }}
                                sx={{
                                    '& .MuiPaper-root': {
                                        minWidth: '300px'
                                    }
                                }}
                            >
                                <MenuItem
                                    onClick={() => {
                                        const selectedRows = table.getSelectedRowModel().rows

                                        abrirRecargaMultiple(selectedRows)
                                        setAnchorEl(null)
                                    }}
                                    sx={{ fontSize: '1.1rem', padding: '12px 16px' }}
                                >
                                    <i className='tabler-refresh text-[22px]' style={{ marginRight: '12px' }} />
                                    Recargar Balance
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        const selectedRows = table.getSelectedRowModel().rows

                                        ejecutarAccionMultiple('activar', selectedRows)
                                        setAnchorEl(null)
                                    }}
                                    sx={{ fontSize: '1.1rem', padding: '12px 16px' }}
                                >
                                    <i className='tabler-check text-[22px]' style={{ marginRight: '12px' }} />
                                    Activar Tarjetas
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        const selectedRows = table.getSelectedRowModel().rows

                                        ejecutarAccionMultiple('inactivar', selectedRows)
                                        setAnchorEl(null)
                                    }}
                                    sx={{ fontSize: '1.1rem', padding: '12px 16px' }}
                                >
                                    <i className='tabler-x text-[22px]' style={{ marginRight: '12px' }} />
                                    Inactivar Tarjetas
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        const selectedRows = table.getSelectedRowModel().rows

                                        abrirDisminuirMultiple(selectedRows)
                                        setAnchorEl(null)
                                    }}
                                    sx={{ fontSize: '1.1rem', padding: '12px 16px' }}
                                >
                                    <i className='tabler-trending-down text-[22px]' style={{ marginRight: '12px' }} />
                                    Disminuir Balance
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        const selectedRows = table.getSelectedRowModel().rows

                                        ejecutarAccionMultiple('cancelar', selectedRows)
                                        setAnchorEl(null)
                                    }}
                                    sx={{ fontSize: '1.1rem', padding: '12px 16px' }}
                                >
                                    <i className='tabler-trash text-[22px]' style={{ marginRight: '12px' }} />
                                    Cancelar Tarjetas
                                </MenuItem>
                            </Menu>
                        </div>
                    )}
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                        <Grid container spacing={2}>
                            {/* PRIMERA FILA: 5 filtros principales con md={2.4} (antes eran 4 filtros con md={3}) */}
                            {/* Orden cambiado: Empresa primero (antes estaba en 5ta posición) */}
                            {/* Modificado: Campo oculto para proveedores pero funcional en segundo plano */}
                            {valor.tipoUsuariO !== 'p' && (
                                <Grid item xs={12} sm={6} md={2.4}>
                                    <CustomTextField
                                        select
                                        fullWidth
                                        value={selectedEmpresa}
                                        onChange={(e) => {
                                            setSelectedEmpresa(e.target.value)
                                            setMisTarjetas((prev) => ({
                                                ...prev,
                                                empresaid: Number(e.target.value)
                                            }))
                                        }
                                        }
                                        label="Empresa"
                                    >
                                        <MenuItem value=''>Todas las Empresas</MenuItem>
                                        {empresas.map((empresa) => (
                                            <MenuItem key={empresa.empresaid} value={empresa.empresaid.toString()}>
                                                {empresa.nombre}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                </Grid>
                            )}

                            {/* Estado ahora en 2da posición (antes era 1ra) */}
                            <Grid item xs={12} sm={6} md={2.4}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    value={status}
                                    onChange={handleChange}
                                    label="Estado"
                                >
                                    <MenuItem value="0">Todas</MenuItem>
                                    <MenuItem value="ACT">Activas</MenuItem>
                                    <MenuItem value="VEN">Vencidas</MenuItem>
                                    <MenuItem value="INA">Inactivas</MenuItem>
                                    <MenuItem value="PEN">Pendientes</MenuItem>
                                    <MenuItem value="CAN">Canceladas</MenuItem>
                                </CustomTextField>
                            </Grid>

                            {/* Balance ahora en 3ra posición (antes era 2da) */}
                            {/* <Grid item xs={12} sm={6} md={2.4}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    value={balance}
                                    onChange={(e) => setBalance(Number(e.target.value))}
                                    label="Balance"
                                >
                                    <MenuItem value={3}>Todas</MenuItem>
                                    <MenuItem value={1}> {`> 0`}</MenuItem>
                                    <MenuItem value={0}>{`= 0`}</MenuItem>
                                </CustomTextField>
                            </Grid> */}

                            <Grid item xs={12} sm={6} md={2.4}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    value={selectedGrupo}
                                    onChange={(e) => handleGrupoChange(e as any)}
                                    label="Grupo"
                                >
                                    <MenuItem value=''>Todos los Grupos</MenuItem>
                                    {grupos.map((grupo) => (
                                        <MenuItem key={grupo.areaid} value={grupo.areaid.toString()}>
                                            {grupo.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>

                            <Grid item xs={12} sm={6} md={2.4}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    value={selectedSubgrupo}
                                    onChange={(e) => setSelectedSubgrupo(e.target.value)}

                                    //disabled={!selectedGrupo}
                                    label="Subgrupo"
                                >
                                    <MenuItem value=''>Todos los Subgrupos</MenuItem>
                                    {subgrupos.map((subgrupo) => (
                                        <MenuItem key={subgrupo.subareaid} value={subgrupo.subareaid.toString()}>
                                            {subgrupo.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>

                            {/* SEPARADOR: Línea horizontal entre los filtros y los controles */}
                            <Grid item xs={12}>
                                <Divider sx={{ my: 2 }} />
                            </Grid>

                            {/* SEGUNDA FILA: Controles alineados a la derecha */}
                            {/* Selector de registros movido aquí (antes estaba fuera del Grid con label "Show"), reducido a md={1} */}
                            <Grid item xs={6} sm={2} md={1}>
                                <CustomTextField
                                    select
                                    value={table.getState().pagination.pageSize}
                                    onChange={(e) => {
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

                            {/* Espacio vacío md={4.8} para empujar los siguientes elementos a la derecha */}
                            <Grid item xs={0} sm={0} md={4.8}>
                            </Grid>

                            {/* Campo de búsqueda: Solo cambio de tamaño md={3} (antes md={3}) */}
                            <Grid item xs={12} sm={4} md={3}>
                                <CustomTextField
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    fullWidth
                                    placeholder={TraduccionPages(useParams())!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Buscar}
                                />
                            </Grid>

                            {/* Export: md={1.2} para mantener distancia apropiada con botón Solicitar Tarjeta */}
                            <Grid item xs={6} sm={3} md={1.2}>
                                <Buttonexport data={{ ...data }} />
                            </Grid>

                            {/* Botón Solicitar Tarjeta: Movido dentro del Grid (antes fuera), reducido a md={2}, agregado "+" */}
                            {/* Botón "Buscar" eliminado (se aplicaba filtros manualmente, ahora es automático con useEffect) */}
                            <Grid item xs={6} sm={3} md={2}>
                                <Button variant='contained' fullWidth onClick={() => { }}>
                                    + {TraduccionPages(useParams())!.CreditLine.Cliente.Tarjetas.opciones.solicitarNuevaTarjeta}
                                </Button>
                            </Grid>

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
