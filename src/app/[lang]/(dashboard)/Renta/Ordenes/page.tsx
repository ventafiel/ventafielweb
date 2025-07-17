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
import TablePagination from '@mui/material/TablePagination'
import Menu from '@mui/material/Menu'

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
import { CircularProgress, Grid } from '@mui/material'

// import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'

// import { useAtom } from 'jotai'

import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

import CustomAvatar from '@/@core/components/mui/Avatar'
import type { ThemeColor } from '@/@core/types'
import type { OrdenRenta } from '@/types/apps/Renta/Clientes'
import OptionMenu from '@/@core/components/option-menu'
import { ReporteConsumosTarjetasCards } from '@/libs/CreditcLine/Clientes'
import DialogCreateActivo from '@/components/Renta/NuevoActivo/DialogCreateActivo'
import { GetOrdenes } from '@/libs/Renta/ordenes'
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

const TableSupport = () => {
    const [rowSelection, setRowSelection] = useState({})
    const valor = JSON.parse(localStorage.getItem('Values')!)
    const clienteId = valor.clienteId
    const empresaId = valor.empresaId
    const [data, setData] = useState<OrdenRenta[]>([])

    // const [fecha_desde, setfecha_desde] = useState<Date>(new Date());
    // const [fecha_hasta, setFecha_hasta] = useState<Date>(new Date());
    const [rows, setRows] = useState(10)
    const [page, setPage] = useState(1)
    const [total, setTotal] = useState(0)
    const [create, setCreate] = useState<boolean>(false)
    const [globalFilter, setGlobalFilter] = useState('')

    const [filtros, setFiltros] = useState({
        busqueda: '',
        rnc_sucursal: '0',
        clienteid: clienteId,
        rnc_empresa: valor.rnc,
        fecha_desde: new Date().toISOString().split('T')[0],
        fecha_hasta: new Date().toISOString().split('T')[0],
        tarjetaid: '0',
        offSet: page,
        pageSize: rows
    });

    const paramsCard = {
        clienteid: clienteId,
        empresaid: valor.empresaId
    }


    const [totalCards, setTotalCards] = useState<TotalCardsResponse>({
        totalConsumosPorMeses: 0,
        creditoCard: 0,
        prepagoCard: 0,
        ticketCard: 0,

    })

    // const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    // const [selectedRow, setSelectedRow] = useState<string | null>(null);

    // const handleMenuClick = (event: React.MouseEvent<HTMLElement>, rowId: string) => {
    //     setAnchorEl(event.currentTarget);
    //     setSelectedRow(rowId);
    // };

    // const handleMenuClose = () => {
    //     setAnchorEl(null);
    //     setSelectedRow(null);
    // };

    useEffect(() => { }, [])

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(() => [
        // {
        //     id: 'select',
        //     header: ({ table }) => (
        //         <Checkbox
        //             {...{
        //                 checked: table.getIsAllRowsSelected(),
        //                 indeterminate: table.getIsSomeRowsSelected(),
        //                 onChange: table.getToggleAllRowsSelectedHandler()
        //             }}
        //         />
        //     ),
        //     cell: ({ row }) => (
        //         <Checkbox
        //             {...{
        //                 checked: row.getIsSelected(),
        //                 disabled: !row.getCanSelect(),
        //                 indeterminate: row.getIsSomeSelected(),
        //                 onChange: row.getToggleSelectedHandler()
        //             }}
        //         />
        //     )
        // },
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
                                    icon: 'tabler-edit text-[22px]',
                                    accionId: ACTION_IDS.MODIFICAR_ORDEN_RENTA,
                                    menuItemProps: {
                                        onClick: () => console.log('Modificar', row.original)
                                    }
                                },
                                {
                                    text: 'Estado de Orden >',
                                    icon: 'tabler-truck text-[22px]',
                                    accionId: ACTION_IDS.ESTADO_ORDEN_RENTA,
                                    menuItemProps: {
                                        onClick: handleOpen,
                                    }
                                },
                                {
                                    text: 'Eliminar',
                                    icon: 'tabler-trash text-[22px]',
                                    accionId: ACTION_IDS.ELIMINAR_ORDEN_RENTA,
                                    menuItemProps: {
                                        onClick: () => console.log('Eliminar', row.original)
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
                        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose} onMouseLeave={handleClose}>
                            <MenuItem
                                onClick={() => {
                                    const updatedData = data.map(item => {
                                        if (item === row.original) {
                                            return { ...item, status: 'Listo para Recoger' };
                                        }

                                        return item;
                                    });

                                    setData(updatedData);
                                    handleClose();
                                }}
                                className="bg-[#d6f4f7] text-[#00bad1]"
                            >
                                Listo para Recoger
                            </MenuItem>

                            <MenuItem
                                onClick={() => {
                                    const updatedData = data.map(item => {
                                        if (item === row.original) {
                                            return { ...item, status: 'En salida para Entrega' };
                                        }

                                        return item;
                                    });

                                    setData(updatedData);
                                    handleClose();
                                }}
                                className="bg-[#d2dcff] text-[#436cff]"
                            >
                                En salida para Entrega
                            </MenuItem>

                            <MenuItem
                                onClick={() => {
                                    const updatedData = data.map(item => {
                                        if (item === row.original) {
                                            return { ...item, status: 'Despachado' };
                                        }

                                        return item;
                                    });

                                    setData(updatedData);
                                    handleClose();
                                }}
                                className="bg-[#ffefe1] text-[#ff9f43]"
                            >
                                Despachado
                            </MenuItem>

                            <MenuItem
                                onClick={() => {
                                    const updatedData = data.map(item => {
                                        if (item === row.original) {
                                            return { ...item, status: 'Entregado' };
                                        }

                                        return item;
                                    });

                                    setData(updatedData);
                                    handleClose();
                                }}
                                className="bg-[#dcf6e8] text-[#28c76f]"
                            >
                                Entregado
                            </MenuItem>
                        </Menu>
                    </div>
                )
            }
        }),
        columnHelper.accessor('status', {
            header: 'Estado',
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


    ], [])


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

    const fetchData = async () => {
        try {

            const res = await GetOrdenes(empresaId);

            setData(res as OrdenRenta[]);

        } catch (err) {
            console.error("Error fetching data:", err);
            setData([]);
            setTotal(0);
        }
    };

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





    const fetchdatacard = async () => {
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
    }

    useEffect(() => {
        fetchData();
    }, [rows, page]);

    useEffect(() => {
        fetchdatacard();
    }, [])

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
            <DialogCreateActivo open={create} onClose={handleClose} Refrescardata={refreshData} />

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
                    {/* <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                    <Grid item xs={12} sm={6} md={3}>
                        <AppReactDatepicker
                            placeholderText='Ingrese la fecha de Inicio'
                            selected={fecha_desde}
                            boxProps={{ className: 'is-full' }}
                            id='payment-date'
                            onChange={(e) => setfecha_desde(e as Date)}
                            customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <AppReactDatepicker
                            placeholderText='Ingrese la fecha de Termino'
                            selected={fecha_hasta}
                            boxProps={{ className: 'is-full' }}
                            id='payment-date'
                            onChange={(e) => setFecha_hasta(e as Date)}
                            customInput={<CustomTextField fullWidth label='Fecha de Termino' />}
                        />
                    </Grid> */}

                    <Grid item xs={12} sm={6} md={3}>
                        <CustomTextField
                            value={filtros.busqueda}
                            placeholder='Ingrese su busqueda'
                            fullWidth
                            label='Busqueda'
                            onChange={(e) => setFiltros((prevValue) => ({
                                ...prevValue,
                                busqueda: e.target.value
                            }))}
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
                                    table.setPageSize(Number(e.target.value))
                                    setPage(1)
                                    setRows(Number(e.target.value))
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
    )
}

export default TableSupport
