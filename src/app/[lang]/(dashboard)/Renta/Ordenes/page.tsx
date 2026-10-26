'use client'

// React Imports
import { useState, useEffect, useMemo, useCallback } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import { Alert, Snackbar, CircularProgress, Grid } from '@mui/material'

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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
// import TablePaginationComponent from '@components/TablePaginationComponent'

import CustomTextField from '@core/components/mui/TextField'



// Style Imports

import tableStyles from '@core/styles/table.module.css'


// import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'

// import { useAtom } from 'jotai'

import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

import CustomAvatar from '@/@core/components/mui/Avatar'
import type { ThemeColor } from '@/@core/types'
import type { OrdenRenta } from '@/types/apps/Renta/Clientes'
import OptionMenu from '@/@core/components/option-menu'
import { ReporteConsumosTarjetasCards } from '@/libs/CreditcLine/Clientes'
import DialogCreateActivo from '@/components/Renta/NuevoActivo/DialogCreateActivo'
import OrderStatusMenu from '@/components/Renta/OrderStatusMenu'
import { DeleteActivoRenta, GetOrdenes } from '@/libs/Renta/ordenes'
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

type TerminalsTypeWithAction = OrdenRenta & {
    action?: string
}

const orderStatusStyles: Record<string, { label: string; backgroundColor: string; color: string }> = {
    '1': {
        label: 'RESERVADA',
        backgroundColor: '#d6f4f7',
        color: '#00bad1'
    },
    RESERVADA: {
        label: 'RESERVADA',
        backgroundColor: '#d6f4f7',
        color: '#00bad1'
    },
    '2': {
        label: 'PENDIENTE',
        backgroundColor: '#d2dcff',
        color: '#436cff'
    },
    PENDIENTE: {
        label: 'PENDIENTE',
        backgroundColor: '#d2dcff',
        color: '#436cff'
    },
    '3': {
        label: 'PROCESO',
        backgroundColor: '#ffefe1',
        color: '#ff9f43'
    },
    PROCESO: {
        label: 'PROCESO',
        backgroundColor: '#ffefe1',
        color: '#ff9f43'
    },
    '4': {
        label: 'CANCELADA',
        backgroundColor: '#f0f0f0',
        color: '#888888'
    },
    CANCELADA: {
        label: 'CANCELADA',
        backgroundColor: '#f0f0f0',
        color: '#888888'
    },
    '5': {
        label: 'TERMINADA',
        backgroundColor: '#dcf6e8',
        color: '#28c76f'
    },
    TERMINADA: {
        label: 'TERMINADA',
        backgroundColor: '#dcf6e8',
        color: '#28c76f'
    }
}

const getOrderStatusStyle = (status: OrdenRenta['status'] | string | null | undefined) => {
    const statusKey = String(status ?? '').trim().toUpperCase()

    return orderStatusStyles[statusKey] ?? {
        label: statusKey || 'SIN ESTADO',
        backgroundColor: '#f0f0f0',
        color: '#888888'
    }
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

const getOrderDateTime = (order: OrdenRenta) => {
    const rawDate = order.fecha || order.desde || order.hasta
    const time = rawDate ? new Date(rawDate).getTime() : Number.NaN

    return Number.isNaN(time) ? 0 : time
}

const sortOrdersByMostRecent = (orders: OrdenRenta[]) => {
    return [...orders].sort((a, b) => {
        const dateDiff = getOrderDateTime(b) - getOrderDateTime(a)

        if (dateDiff !== 0) return dateDiff

        return (b.id ?? 0) - (a.id ?? 0)
    })
}

const TableSupport = () => {
    const [rowSelection, setRowSelection] = useState({})
    const valor = JSON.parse(localStorage.getItem('Values')!)
    const clienteId = valor.clienteId
    const empresaId = valor.empresaId
    const [data, setData] = useState<OrdenRenta[]>([])

    // const [fecha_desde, setfecha_desde] = useState<Date>(new Date());
    // const [fecha_hasta, setFecha_hasta] = useState<Date>(new Date());
    const [page, setPage] = useState(1)
    const [create, setCreate] = useState<boolean>(false)
    const [globalFilter, setGlobalFilter] = useState('')
    const [editOpen, setEditOpen] = useState<boolean>(false)
    const [selectedOrder, setSelectedOrder] = useState<OrdenRenta | null>(null)

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success' as 'success' | 'error' | 'warning' | 'info'
    })

    const [filtros, setFiltros] = useState({
        busqueda: '',
        rnc_sucursal: '0',
        clienteid: clienteId,
        rnc_empresa: valor.rnc,
        fecha_desde: new Date().toISOString().split('T')[0],
        fecha_hasta: new Date().toISOString().split('T')[0],
        tarjetaid: '0',
        offSet: page,
        pageSize: 10
    });

    const paramsCard = useMemo(() => ({
        clienteid: clienteId,
        empresaid: valor.empresaId
    }), [clienteId, valor.empresaId])


    const [totalCards, setTotalCards] = useState<TotalCardsResponse>({
        totalConsumosPorMeses: 0,
        creditoCard: 0,
        prepagoCard: 0,
        ticketCard: 0,

    })

    useEffect(() => { }, [])

    const handleEditClick = useCallback((order: OrdenRenta) => {
        setSelectedOrder(order)
        setEditOpen(true)
    }, [])

    const fetchData = useCallback(async () => {
        try {

            const res = await GetOrdenes(empresaId);
            const ordenes = Array.isArray(res) ? res : [];

            setData(sortOrdersByMostRecent(ordenes as OrdenRenta[]));

        } catch (err) {
            console.error("Error fetching data:", err);
            setData([]);
        }
    }, [empresaId])

    const handleDeleteClick = useCallback(async (id: any) => {

        try {
            await DeleteActivoRenta({ id, usuarioid: valor.usuarioid, empresaid: valor.empresaId })

            setData(prev => prev.filter(item => item.id !== id))

            setSnackbar({
                open: true,
                message: 'Orden eliminada exitosamente',
                severity: 'success'
            })


            await fetchData()

        } catch (error) {
            console.error('Error al eliminar:', error)
            setSnackbar({
                open: true,
                message: 'Error al eliminar la orden',
                severity: 'error'
            })
        }
    }, [fetchData, valor.empresaId, valor.usuarioid])

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }))
    }

    const handleSaveSuccess = (message: string) => {
        setSnackbar({
            open: true,
            message,
            severity: 'success'
        })
    }

    const handleSaveError = (message: string) => {
        setSnackbar({
            open: true,
            message,
            severity: 'error'
        })
    }

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(() => [

        columnHelper.accessor('actions', {
            header: 'Acciones',
            cell: ({ row }) => {
                // eslint-disable-next-line react-hooks/rules-of-hooks
                const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

                const handleOpen = (event: React.MouseEvent<HTMLLIElement>) => {
                    setAnchorEl(event.currentTarget)
                }

                const handleClose = () => {
                    setAnchorEl(null)
                }

                return (
                    <div className="relative">
                        <PermisosAcciones
                            options={[
                                {
                                    text: 'Modificar',
                                    icon: 'tabler-edit text-[22px] text-textSecondary me-2',
                                    
                                    accionId: ACTION_IDS.MODIFICAR_ORDEN_RENTA,
                                    menuItemProps: {
                                        onClick: () => handleEditClick(row.original)
                                    }
                                },
                                {
                                    text: 'Estado de Orden',
                                    icon: 'tabler-truck text-[22px] text-textSecondary me-2',
                                    accionId: ACTION_IDS.ESTADO_ORDEN_RENTA,
                                    menuItemProps: {
                                        onClick: handleOpen,
                                    }
                                },
                                {
                                    text: 'Eliminar',
                                    icon: 'tabler-trash text-[22px] text-textSecondary me-2',
                                    accionId: ACTION_IDS.ELIMINAR_ORDEN_RENTA,
                                    menuItemProps: {
                                        onClick: () => handleDeleteClick(row.original.id),
                                    }
                                }
                            ]}
                        >
                            {(filteredOptions) => (
                                <OptionMenu
                                    iconClassName="text-[22px] text-textSecondary"
                                    options={filteredOptions}
                                />
                            )}
                        </PermisosAcciones>

                        {/* Submenú Estado de Orden */}
                        <OrderStatusMenu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                            rowData={row.original}
                            data={data}
                            setData={setData}
                        />
                    </div>
                )
            }
        }),
        columnHelper.accessor('status', {
            header: 'Estado',
            cell: ({ row }) => {
                const statusStyle = getOrderStatusStyle(row.original.status)

                return (
                    <div className='flex items-center gap-3'>
                        <Chip
                            label={statusStyle.label}
                            size='small'
                            sx={{
                                backgroundColor: statusStyle.backgroundColor,
                                color: statusStyle.color,
                                fontWeight: 500
                            }}
                        />
                    </div>
                )
            }
        }),
        columnHelper.accessor('activoId', {
            header: 'Activo id',
            cell: ({ row }) => (
                <div className='flex items-center gap-3'>
                    <div className='flex flex-col'>
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.activoId}
                        </Typography>
                        {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                    </div>
                </div>
            )
        }),
        columnHelper.accessor('clienteId', {
            header: 'Cliente id',
            cell: ({ row }) => (
                <div className='flex items-center gap-3'>
                    <div className='flex flex-col'>
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.clienteId}
                        </Typography>
                    </div>
                </div>
            )
        }),
        columnHelper.accessor('fecha', {
            header: 'Fecha',
            cell: ({ row }) => (
                <div className='flex items-center gap-3'>
                    <div className='flex flex-col'>
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.fecha ? row.original.fecha.split('T')[0] : ''}
                        </Typography>
                    </div>
                </div>
            )
        }),
        columnHelper.accessor('descuento', {
            header: 'Descuento',
            cell: ({ row }) => (
                <div className='flex items-center gap-3'>
                    <div className='flex flex-col'>
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.descuento}
                        </Typography>
                    </div>
                </div>
            )
        }),
        columnHelper.accessor('factura', {
            header: 'Factura',
            cell: ({ row }) => (
                <div className='flex items-center gap-3'>
                    <div className='flex flex-col'>
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.factura}
                        </Typography>
                    </div>
                </div>
            )
        }),
        columnHelper.accessor('monto', {
            header: 'Monto',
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
        columnHelper.accessor('notes', {
            header: 'Nota',
            cell: ({ row }) => (
                <div className='flex items-center gap-3'>
                    <div className='flex flex-col'>
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.notes}
                        </Typography>
                    </div>
                </div>
            )
        }),


    ], [data, handleEditClick, handleDeleteClick])


    const table = useReactTable({
        data: data as OrdenRenta[],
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

    interface TotalCardsResponse {
        totalConsumosPorMeses: number
        creditoCard: number
        prepagoCard: number
        ticketCard: number
    }

    const refreshData = async () => {
        await fetchData();
        setCreate(false);
    }



    const handleOnClick = () => {
        setCreate(true)
    }

    const handleClose = () => {
        setCreate(false)
    }

    const handleEditClose = () => {
        setEditOpen(false)
        setSelectedOrder(null)
    }





    const fetchdatacard = useCallback(async () => {
        try {
            const response = await ReporteConsumosTarjetasCards(paramsCard);

            setTotalCards({
                totalConsumosPorMeses: response.totalConsumosPorMeses?.[0]?.totalConsumosPorMeses ?? 0,
                creditoCard: response.creditoCard?.[0]?.creditoCard ?? 0,
                prepagoCard: response.prepagoCard?.[0]?.prepagoCard ?? 0,
                ticketCard: response.ticketCard?.[0]?.ticketCard ?? 0,
            });
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    }, [paramsCard])

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        fetchdatacard();
    }, [fetchdatacard])

    type DataType = {
        stats: string
        title: string
        progress: number
        avatarIcon: string
        avatarColor?: ThemeColor
        progressColor?: ThemeColor
    }

    const data2: DataType[] = [
        {
            title: 'Pago pendiente',
            progress: 64,
            stats: `$${totalCards.totalConsumosPorMeses}`,
            progressColor: 'primary',
            avatarColor: 'primary',
            avatarIcon: 'tabler-calendar-stats'
        },
        {
            title: 'Completo',
            progress: 59,
            stats: `$${totalCards.totalConsumosPorMeses}`,
            progressColor: 'info',
            avatarColor: 'info',
            avatarIcon: 'tabler-checks'
        },
        {
            title: 'Reintegrado',
            progress: 22,
            stats: `$${totalCards.totalConsumosPorMeses}`,
            progressColor: 'warning',
            avatarColor: 'warning',
            avatarIcon: 'tabler-wallet'
        },
        {
            title: 'Fallida',
            progress: 22,
            stats: `$${totalCards.totalConsumosPorMeses}`,
            progressColor: 'error',
            avatarColor: 'error',
            avatarIcon: 'tabler-alert-octagon'
        }

    ]

    return (
        <div>
            <DialogCreateActivo
                open={create}
                onClose={handleClose}
                Refrescardata={refreshData}
                onSuccess={handleSaveSuccess}
                onError={handleSaveError}
            />
            <DialogCreateActivo
                open={editOpen}
                onClose={handleEditClose}
                Refrescardata={refreshData}
                onSuccess={handleSaveSuccess}
                onError={handleSaveError}
                editData={selectedOrder}
                isEditing={true}
            />

            <Card>
                <div className='flex flex-col sm:flex-row gap-6 p-5 border rounded'>
                    {data2.map((item, index) => (
                        <div key={index} className='flex flex-col gap-2 is-full'>
                            <div className='flex items-center gap-2'>
                                <CustomAvatar skin='light' variant='rounded' color={item.progressColor} size={26}>
                                    <i className={classnames(item.avatarIcon, 'text-lg')} />
                                </CustomAvatar>
                                <Typography variant='h6' className='leading-6 font-normal'>
                                    {item.title}
                                </Typography>
                            </div>
                            <Typography variant='h4'>{item.stats}</Typography>
                        </div>
                    ))}
                </div>
            </Card>

            <Card className='mt-5'>
                <CardContent>

                    <Grid item xs={12} sm={6} md={3}>
                        <CustomTextField
                            value={filtros.busqueda}
                            placeholder='Ingrese su busqueda'
                            fullWidth
                            label='Busqueda'
                            onChange={(e) => {
                                const value = e.target.value

                                setFiltros((prevValue) => ({
                                    ...prevValue,
                                    busqueda: value
                                }))
                                setGlobalFilter(value)
                                table.setPageIndex(0)
                                setPage(1)
                            }}
                        />
                    </Grid>
                </CardContent>

                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            <Typography className='hidden sm:block'>Show</Typography>
                            <CustomTextField
                                select
                                value={table.getState().pagination.pageSize}
                                onChange={(e) => {
                                    const pageSize = Number(e.target.value)

                                    table.setPageSize(pageSize)
                                    table.setPageIndex(0)
                                    setPage(1)
                                }
                                }
                                className='is-[70px]'
                            >
                                <MenuItem value='10'>10</MenuItem>
                                <MenuItem value='25'>25</MenuItem>
                                <MenuItem value='50'>50</MenuItem>
                            </CustomTextField>
                        </div>
                    </div>
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                        <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_ORDEN_RENTA}>
                            <Button
                                variant='contained'
                                onClick={handleOnClick}
                            >
                                + Crear Orden
                            </Button>
                        </AccionPermisoWrapper>

                        <Button
                            variant='contained'
                            onClick={fetchData}
                        >
                            Buscar
                        </Button>
                        <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ORDENES_RENTA}>
                            <Buttonexport data={data} />
                        </AccionPermisoWrapper>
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
                                        {(data?.length ?? 0) === 0 ? (
                                            <Typography variant='h6' color='textSecondary'>
                                                NO DATA FOUND
                                            </Typography>
                                        ) : (
                                            <CircularProgress disableShrink />
                                        )}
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
                            total={table.getFilteredRowModel().rows.length}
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
                        setPage(page + 1)
                    }}
                    onRowsPerPageChange={e => {
                        table.setPageSize(Number(e.target.value))
                        table.setPageIndex(0)
                        setPage(1)
                    }}
                />
            </Card>

            {/* Snackbar para mostrar alertas */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity}
                    variant="filled"
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    )
}

export default TableSupport
