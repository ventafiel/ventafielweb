"use client"

import { useState, useEffect, useMemo } from 'react'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, getPaginationRowModel, getFacetedRowModel, getFacetedUniqueValues, getFacetedMinMaxValues, flexRender, createColumnHelper } from '@tanstack/react-table'
import { Card, CardContent, CircularProgress, Grid, MenuItem, TablePagination, Typography } from '@mui/material'
import type { ColumnDef } from '@tanstack/react-table'
import CustomTextField from '@/@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import CustomAvatar from '@/@core/components/mui/Avatar'
import Dialog from '@mui/material/Dialog'
import type { TextFieldProps } from '@mui/material/TextField'
import { fuzzyFilter } from '@/components/GiftCards/GiftcardsTable/ConsumoGiftcardTable'
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import classnames from 'classnames'
import { GetHistorialComprasEmpresa, GetEventosNombres } from '@/libs/EventoApi/eventoApiRequest'






export type BoletoHistorial = {
    boletoId: number;
    qrCode: string;
    boletoStatusId: number;
    boletoStatusNombre: string;
    fechaUsoBoleto: string | null;
    eventoId: number;
    conciertoNombre: string;
    conciertoFechaInicio: string;
    clienteId: number;
    clienteNombre: string;
    clienteApellido: string;
    clienteCorreo: string;
    clienteTelefono: string;
    ordenId: number;
    ordenTotal: number;
    ordenFechaCompra: string;
    ordenStatusId: number;
    tipoBoletoNombre: string;
    action?: string;
}

const columnHelper = createColumnHelper<BoletoHistorial>()


const TableEventosHistorial = () => {
    const paramsRoute = useParams()
    const dictionary = useMemo(() => TraduccionPages(paramsRoute)?.Eventos || {}, [paramsRoute])

    // const valor = JSON.parse(localStorage.getItem('Values')!)

    const [rowSelection, setRowSelection] = useState({})

    const [data, setData] = useState<BoletoHistorial[]>([])

    const [loading, setLoading] = useState(false)

    const [eventos, setEventos] = useState<{ id?: any; eventoId?: any; nombre?: string; conciertoNombre?: string; titulo?: string }[]>([])

    useEffect(() => {
        const fetchEventos = async () => {
            try {
                const storedValues = localStorage.getItem('Values')

                if (storedValues) {
                    const parsed = JSON.parse(storedValues)

                    if (parsed?.empresaId) {
                        const response = await GetEventosNombres({ empresaId: parsed.empresaId })

                        if (Array.isArray(response)) {
                            setEventos(response)
                        } else if (response && Array.isArray(response.data)) {
                            setEventos(response.data)
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching eventos:', error)
            }
        }

        fetchEventos()
    }, [])

    const [globalFilter, setGlobalFilter] = useState('')

    const columns = useMemo<ColumnDef<BoletoHistorial, any>[]>(
        () => [
            columnHelper.accessor('clienteNombre', {
                header: dictionary.Historial?.Comprador || 'COMPRADOR',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <span onClick={() => { setImgSrc('/images/avatars/1.png'); setOpenImg(true); }} style={{ cursor: 'pointer' }}>
                            <CustomAvatar src={'/images/avatars/1.png'} size={36} />
                        </span>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.clienteNombre || 'Cliente'} {row.original.clienteApellido}
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                                {row.original.clienteCorreo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('boletoStatusNombre', {
                header: dictionary.Historial?.EstadoTicket || 'ESTADO DEL TICKET',
                cell: ({ row }) => {
                    const statusId = row.original.boletoStatusId;
                    let bg = '#FF9F4329';
                    let text = '#FF9F43';
                    let statusLabel = '';

                    switch(statusId) {
                        case 1:
                            statusLabel = dictionary.Activo || 'Activo';
                            bg = '#E0F2FE';
                            text = '#0284C7';
                            break;
                        case 2:
                            statusLabel = dictionary.Historial?.Usado || 'Usado';
                            bg = '#E6F9F0';
                            text = '#1BC58D';
                            break;
                        case 3:
                            statusLabel = dictionary.Historial?.Cancelado || 'Cancelado';
                            bg = '#FFE5E5';
                            text = '#EA5455';
                            break;
                        case 4:
                            statusLabel = dictionary.Historial?.Vencido || 'Vencido';
                            bg = '#FFE5E5';
                            text = '#EA5455';
                            break;
                        default:
                            statusLabel = row.original.boletoStatusNombre || dictionary.Historial?.Desconocido || 'Desconocido';
                            break;
                    }

                    return (
                        <span style={{
                            background: bg,
                            color: text,
                            borderRadius: 4,
                            padding: '6px 12px',
                            fontWeight: 600,
                            fontSize: 13
                        }}>
                            {statusLabel}
                        </span>
                    )
                }
            }),
            columnHelper.accessor('ordenFechaCompra', {
                header: dictionary.Historial?.FechaCompra || 'FECHA DE COMPRA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.ordenFechaCompra ? new Date(row.original.ordenFechaCompra).toLocaleDateString() : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('fechaUsoBoleto', {
                header: dictionary.Historial?.FechaValidacion || 'FECHA VALIDACION',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.fechaUsoBoleto ? new Date(row.original.fechaUsoBoleto).toLocaleDateString() : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('conciertoNombre', {
                header: dictionary.Historial?.Evento || 'EVENTO',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.conciertoNombre || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('tipoBoletoNombre', {
                header: dictionary.Historial?.NombreBoleto || 'Nombre de Boleto',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.tipoBoletoNombre || '-'}
                    </Typography>
                )
            }),

        ],
        [dictionary]
    )

    const [filtros, setFiltros] = useState({
        fecha_desde: '',
        fecha_hasta: '',
        busqueda: '',
        status: '0',
        eventoId: '0',
        tipoBoleto: '0',
        rows: 10,
        page: 1
    })

    const tableData = useMemo(() => {
        let filtered = data;

        if (filtros.status && filtros.status !== '0') {
            filtered = filtered.filter(item => item.boletoStatusId.toString() === filtros.status);
        }

        if (filtros.eventoId && filtros.eventoId !== '0') {
            filtered = filtered.filter(item => item.eventoId.toString() === filtros.eventoId);

            if (filtros.tipoBoleto && filtros.tipoBoleto !== '0') {
                filtered = filtered.filter(item => item.tipoBoletoNombre === filtros.tipoBoleto);
            }
        }

        return filtered;
    }, [data, filtros.status, filtros.eventoId, filtros.tipoBoleto]);

    const tiposBoletosDisponibles = useMemo(() => {
        if (filtros.eventoId === '0') {
            return [];
        }

        const filteredTickets = data.filter(item => item.eventoId.toString() === filtros.eventoId);
        const uniqueTipos = Array.from(new Set(filteredTickets.map(item => item.tipoBoletoNombre).filter(Boolean)));

        return uniqueTipos;
    }, [data, filtros.eventoId]);

    const table = useReactTable({
        data: tableData,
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
        globalFilterFn: (row, columnId, filterValue) => {
            const search = String(filterValue).toLowerCase();
            const { original } = row;
            
            return (
                (original.conciertoNombre || '').toLowerCase().includes(search) ||
                (original.clienteNombre || '').toLowerCase().includes(search) ||
                (original.clienteApellido || '').toLowerCase().includes(search) ||
                (original.clienteCorreo || '').toLowerCase().includes(search) ||
                (original.boletoStatusNombre || '').toLowerCase().includes(search)
            );
        },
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

    const params = JSON.parse(localStorage.getItem('Values')!)


    const [rows, setRows] = useState(10)

    const [total, setTotal] = useState(0)

    // const [create, setCreate] = useState<boolean>(false)




    // const handleClose = () => {
    //     setCreate(false)
    // }



    const fetchData = async () => {
        try {
            setLoading(true)

            const response = await GetHistorialComprasEmpresa(params.empresaId, filtros.page, rows)


            if (!response || !response.data || response.data.length === 0) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response.data);
            setTotal(response.totalRecords || 0);
        } catch (err) {
            console.error("Error fetching data:", err)
            setData([])
            setTotal(0)
        } finally {
            setLoading(false)
        }
    };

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



    // const [fecha_hasta, setFecha_hasta] = useState<Date>(new Date());




    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        fetchData();
    }, [filtros.page, rows]);

    const [openImg, setOpenImg] = useState(false);
    const [imgSrc, setImgSrc] = useState('');

    return (
        <div>
            {/* <CreateRefDialog
                open={create}
                onClose={handleClose}
                Refrescardata={fetchData}
                usuarioId={params.usuarioId}
                empresaid={params.empresaId}
            /> */}

            <Card className='mt-5'>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        {dictionary.Historial?.ListaBoletos || 'Lista de Boletos'}
                    </Typography>

                </CardContent>

                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                    <Grid container spacing={2}>



                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.eventoId}
                                fullWidth
                                label={dictionary.Historial?.Evento || 'Evento'}
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        eventoId: e.target.value,
                                        tipoBoleto: '0',
                                        page: 1
                                    }))
                                }}
                            >
                                <MenuItem key='todos' value='0'>
                                    {dictionary.Todos || 'Todos'}
                                </MenuItem>
                                 {eventos.map((evt) => {
                                    const id = evt.id !== undefined ? evt.id : evt.eventoId;
                                    const name = evt.titulo || evt.nombre || evt.conciertoNombre || 'Evento sin nombre';

                                    return (
                                        <MenuItem key={id} value={String(id)}>
                                            {name}
                                        </MenuItem>
                                    );
                                })}
                            </CustomTextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.tipoBoleto}
                                fullWidth
                                label={dictionary.Historial?.TipoBoleto || 'Tipo de Boleto'}
                                disabled={filtros.eventoId === '0'}
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        tipoBoleto: e.target.value,
                                        page: 1
                                    }))
                                }}
                            >
                                <MenuItem key='todos' value='0'>
                                    {dictionary.Todos || 'Todos'}
                                </MenuItem>
                                {tiposBoletosDisponibles.map((tipo) => (
                                    <MenuItem key={tipo} value={tipo}>
                                        {tipo}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.status}
                                fullWidth
                                label={dictionary.Estado || 'Estado'}
                                onChange={(e) => {
                                    setFiltros((prevValue) => ({
                                        ...prevValue,
                                        status: e.target.value,
                                        page: 1
                                    }))
                                }}
                            >
                                <MenuItem key={0} value={'0'}>
                                    {dictionary.Todos || 'Todos'}
                                </MenuItem>
                                <MenuItem key={1} value={'1'}>
                                    {dictionary.Activo || 'Activo'}
                                </MenuItem>
                                <MenuItem key={2} value={'2'}>
                                    {dictionary.Historial?.Usado || 'Usado'}
                                </MenuItem>
                                <MenuItem key={3} value={'3'}>
                                    {dictionary.Historial?.Cancelado || 'Cancelado'}
                                </MenuItem>
                                <MenuItem key={4} value={'4'}>
                                    {dictionary.Historial?.Vencido || 'Vencido'}
                                </MenuItem>
                            </CustomTextField>
                        </Grid>

                    </Grid>
                </CardContent>

                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            <Typography className='hidden sm:block'>{dictionary.Show || 'Show'}</Typography>
                            <CustomTextField
                                select
                                value={table.getState().pagination.pageSize}
                                onChange={(e) => {
                                    table.setPageSize(Number(e.target.value))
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
                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder={dictionary.Buscar || 'Buscar'}
                            className='is-[250px]'
                        />
                        <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_REFERIDOS_MIS}>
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
                                        {loading ? (
                                            <CircularProgress disableShrink />
                                        ) : data.length === 0 ? (
                                            <Typography variant='h6' color='textSecondary'>
                                                {dictionary.Historial?.NoBoletos || 'No se encontraron boletos'}
                                            </Typography>
                                        ) : null}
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
                                setFiltros((prev) => ({
                                    ...prev,
                                    page: e
                                }))
                            }}
                            selectedPage={filtros.page}
                        />}
                    count={table.getFilteredRowModel().rows.length}
                    rowsPerPage={table.getState().pagination.pageSize}
                    page={table.getState().pagination.pageIndex}
                    onPageChange={(_, page) => {
                        table.setPageIndex(page)
                        setFiltros((prev) => ({
                            ...prev,
                            page: page
                        }))
                    }}
                    onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
                />
            </Card>
            <Dialog open={openImg} onClose={() => setOpenImg(false)} maxWidth="xs">
                <img src={imgSrc} alt="avatar" style={{ width: 300, height: 300, objectFit: 'contain', display: 'block', margin: 'auto' }} />
            </Dialog>
        </div>
    )
}

export default TableEventosHistorial
