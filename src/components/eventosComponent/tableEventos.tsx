import { useState, useEffect, useMemo, useCallback } from 'react'
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, getPaginationRowModel, getFacetedRowModel, getFacetedUniqueValues, getFacetedMinMaxValues, flexRender, createColumnHelper } from '@tanstack/react-table'
import { Button, Card, CardContent, CircularProgress, Grid, MenuItem, TablePagination, Typography, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material'
import type { ColumnDef } from '@tanstack/react-table'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '../utils/Buttonexport'
import TablePaginationComponentv2 from '../TablePaginationComponentv2'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { fuzzyFilter } from '../GiftCards/GiftcardsTable/ConsumoGiftcardTable'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import OptionMenu from '@/@core/components/option-menu'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'

import type { Eventos } from '@/types/apps/Eventos/eventosTipes'
import CreateEventForm from '@/components/Eventos/CreateEventoForm'
import { DeleteEvento, GetCategorias, GetEventos, UpdateEstado } from '@/libs/EventoApi/eventoApiRequest'





type TerminalsTypeWithAction = Eventos & {
    action?: string
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const formatDateKey = (value: string | Date) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return ''
    }

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}




const TableEventosComponent = () => {



    const [rowSelection, setRowSelection] = useState({})

    const [data, setData] = useState<Eventos[]>([])

    const [loading, setLoading] = useState(false)
    const [categorias, setCategorias] = useState<{ value: string; label: string }[]>([])
    
    // const [error, setError] = useState<string | null>(null)
    
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
    const [dialogInfo, setDialogInfo] = useState({ title: '', description: '', onConfirm: () => {}, isError: false })
    const [isDeleting, setIsDeleting] = useState(false)

    useEffect(() => { }, [])

    const [globalFilter, setGlobalFilter] = useState('')

    const params = useMemo(() => JSON.parse(localStorage.getItem('Values')!), [])

    useEffect(() => {
        const loadCategorias = async () => {
            try {
                const response = await GetCategorias(params.empresaId)

                const categoriasMapeadas = (Array.isArray(response) ? response : [])
                    .map((categoria: any) => {
                        const value = categoria.titulo || categoria.nombre || categoria.categoria || ''

                        return value ? { value, label: value } : null
                    })
                    .filter(Boolean)

                setCategorias(categoriasMapeadas as { value: string; label: string }[])
            } catch (error) {
                console.error('Error cargando categorias:', error)
                setCategorias([])
            }
        }

        loadCategorias()
    }, [params.empresaId])

    const fetchData = useCallback(async () => {
        try {
            setLoading(true)

            const response = await GetEventos(params.empresaId) 


            if (!Array.isArray(response) || response.length === 0) {
                setData([]);

                return;

            }

            setData(response as Eventos[]);
        } catch (err) {
            console.error("Error fetching data:", err)
            setData([])
        } finally {
            setLoading(false)
        }
    }, [params.empresaId])

    const onSubmit = useCallback(async (formData: any) => {
        try {
            console.log('Form submitted with data:', formData)

            setShowForm(false)

            await fetchData()
        } catch (error) {
            console.error('Error in onSubmit:', error)
        }
    }, [fetchData])

    const toggleEventoEstado = useCallback(async (eventoId: number | string, currentEstado: string) => {
        try {
            setLoading(true)

            const nuevoEstado = currentEstado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'

            await UpdateEstado(eventoId, nuevoEstado)

            await fetchData()
        } catch (err) {
            console.error('Error updating estado:', err)
        } finally {
            setLoading(false)
        }
    }, [fetchData])

    const deleteEvento = useCallback(async (eventoId: number | string) => {
        setDialogInfo({
            title: 'Eliminar Evento',
            description: '¿Seguro que deseas eliminar este evento?',
            isError: false,
            onConfirm: async () => {
                setIsDeleting(true);
                
                try {
                    await DeleteEvento(eventoId)
                    await fetchData()
                    setConfirmDialogOpen(false);
                } catch (err: any) {
                    setDialogInfo({
                        title: 'No se pudo eliminar',
                        description: err.message || 'Ocurrió un error al eliminar el evento.',
                        isError: true,
                        onConfirm: () => setConfirmDialogOpen(false)
                    });
                } finally {
                    setIsDeleting(false);
                }
            }
        });
        setConfirmDialogOpen(true);
    }, [fetchData])

    const [filtros, setFiltros] = useState({
        categoria: 'ALL',
        fecha: null as Date | null,
        estado: 'ALL',
        busqueda: '',
        rows: 10,
        page: 1
    })

    const filteredData = useMemo(() => {
        return data.filter(item => {
            const categoriaMatch = filtros.categoria === 'ALL' || item.categoria?.toString().toUpperCase() === filtros.categoria.toUpperCase()
            const estadoMatch = filtros.estado === 'ALL' || item.estado?.toString().toUpperCase() === filtros.estado.toUpperCase()
            const fechaMatch = !filtros.fecha || formatDateKey(item.fecha_Inicio) === formatDateKey(filtros.fecha)

            return categoriaMatch && estadoMatch && fechaMatch
        })
    }, [data, filtros.categoria, filtros.estado, filtros.fecha])

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
        () => [
            columnHelper.accessor('action', {
                header: 'Action',
                cell: ({ row }) => (
                    <div className='flex items-center'>
                        <PermisosAcciones
                            options={[
                                {
                                    text: 'Ver',
                                    icon: 'tabler-eye text-[22px]',
                                    accionId: ACTION_IDS.VER_DETALLES_REFERIDOS,
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            setSelectedEvent(row.original);
                                            setFormMode('view');
                                            setShowForm(true);
                                        }
                                    }
                                },
                                {
                                    text: 'Modificar',
                                        icon: 'tabler-edit text-[22px]',
                                        accionId: ACTION_IDS.VER_DETALLES_REFERIDOS,
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            setSelectedEvent(row.original);
                                            setFormMode('edit');
                                            setShowForm(true);
                                        }
                                    }
                                },
                                ({
                                    text: row.original.estado === 'ACTIVO' ? 'Desactivar' : 'Activar',
                                    icon: 'tabler-switch text-[22px]',
                                    accionId: ACTION_IDS.VER_DETALLES_REFERIDOS,
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            await toggleEventoEstado(row.original.id, row.original.estado)
                                        }
                                    }
                                }),
                                {
                                    text: 'Eliminar',
                                    icon: 'tabler-trash text-[22px]',
                                    accionId: ACTION_IDS.VER_DETALLES_REFERIDOS,
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            await deleteEvento(row.original.id)
                                        }
                                    }
                                },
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
                ),
                enableSorting: false
            }),
            columnHelper.accessor('titulo', {
                header: 'TÍTULO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>                        
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.titulo || 'Evento'}
                            </Typography>
                            <Typography 
                                variant='body2' 
                                color='text.secondary'
                                title={row.original.descripcion || 'Subtítulo'}
                                sx={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                            >
                                {row.original.descripcion || 'Subtítulo'}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('categoria', {
                header: 'Categoria',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.categoria}
                    </Typography>
                )
            }),
            columnHelper.accessor('cantidad', {
                header: 'CUPOS DISPONIBLES',
                cell: ({ row }) => {
                    const tipos = row.original.tipos
                    
                    const totalDisponible = Array.isArray(tipos)
                        ? tipos.reduce((sum: number, tipo) => sum + Number(tipo.cantidadDisponible ?? 0), 0)
                        : (row.original.cantidadDisponible ?? row.original.cantidad ?? 0)

                    return (
                        <Typography className='font-medium' color='text.primary'>
                            {totalDisponible}
                        </Typography>
                    )
                }
            }),
            columnHelper.accessor('fecha_Inicio', {
                header: 'FECHA DE INICIO',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.fecha_Inicio ? new Date(row.original.fecha_Inicio).toLocaleDateString() : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('estado', {
                header: 'ESTADO',
                cell: ({ row }) => (
                    <span style={{
                        display: 'inline-flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '92px',
                        boxSizing: 'border-box',
                        background: row.original.estado === 'ACTIVO' ? '#E6F9F0' : '#F3F4F6',
                        color: row.original.estado === 'ACTIVO' ? '#1BC58D' : '#6B7280',
                        border: 'none',
                        borderRadius: 4,
                        padding: '6px 0',
                        fontWeight: 600,
                        fontSize: 13,
                        textTransform: 'uppercase'
                    }}>
                        {row.original.estado}
                    </span>
                )
            })
        ],
        [toggleEventoEstado, deleteEvento]
    )

    const table = useReactTable({
        data: filteredData as Eventos[],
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
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        autoResetPageIndex: false
    })

    const [rows, setRows] = useState(10)

    useEffect(() => {
        table.setPageIndex(0)
        setFiltros(prev => (prev.page === 1 ? prev : { ...prev, page: 1 }))
    }, [table, filtros.categoria, filtros.estado, filtros.fecha, filtros.busqueda, rows])


    useEffect(() => {
        fetchData();
    }, [fetchData, rows]);

    const [showForm, setShowForm] = useState(false);
    const [formMode, setFormMode] = useState<'create' | 'view' | 'edit'>('create');
    const [selectedEvent, setSelectedEvent] = useState<any>(null);
    

    return (
        <div>
            {showForm ? (
                <CreateEventForm 
                    onSubmit={onSubmit} 
                    onBack={() => setShowForm(false)} 
                    initialData={selectedEvent}
                    readOnly={formMode === 'view'}
                />
            ) : (
                <>
                    <Card className='mt-5'>
                        <CardContent>
                            <Typography variant='h2' component='h2'>
                                Lista de Eventos 
                            </Typography>
                           
                        </CardContent>

                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                            <Grid container spacing={2}>

                                <Grid item xs={12} sm={6} md={3}>
                                    <AppReactDatepicker
                                        placeholderText='Todos los eventos'
                                        selected={filtros.fecha}
                                        boxProps={{ className: 'is-full' }}
                                        id='payment-date'
                                        isClearable
                                        onChange={(e) => {
                                            setFiltros((prevValue) => ({
                                                ...prevValue,
                                                fecha: (e as Date) ?? null
                                            }))
                                        }}
                                        customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
                                    />
                                    <Button
                                        variant='text'
                                        size='small'
                                        onClick={() => {
                                            setFiltros(prevValue => ({
                                                ...prevValue,
                                                fecha: null
                                            }))
                                        }}
                                        sx={{ mt: 1, px: 0 }}
                                    >
                                        Ver todos
                                    </Button>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <CustomTextField
                                        select
                                        value={filtros.categoria}
                                        fullWidth
                                        label='Tipo'
                                        onChange={(e) => {
                                            setFiltros((prevValue) => ({
                                                ...prevValue,
                                                categoria: e.target.value
                                            }))
                                        }}
                                    >
                                        <MenuItem key={0} value='ALL'>
                                            Todos
                                        </MenuItem>
                                        {categorias.map((categoria) => (
                                            <MenuItem key={categoria.value} value={categoria.value}>
                                                {categoria.label}
                                            </MenuItem>
                                        ))}

                                    </CustomTextField>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <CustomTextField
                                        select
                                        value={filtros.estado}
                                        fullWidth
                                        label='Estado'
                                        onChange={(e) => {
                                            setFiltros((prevValue) => ({
                                                ...prevValue,
                                                estado: e.target.value
                                            }))
                                        }}
                                    >
                                        <MenuItem key={0} value='ALL'>
                                            Todos
                                        </MenuItem>
                                        <MenuItem key={2} value={'ACTIVO'}>
                                            Activo
                                        </MenuItem>
                                        <MenuItem key={3} value={'INACTIVO'}>
                                            Inactivo
                                        </MenuItem>

                                    </CustomTextField>
                                </Grid>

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
                                <CustomTextField
                                    value={filtros.busqueda}
                                    onChange={e => {
                                        setFiltros(prevValue => ({
                                            ...prevValue,
                                            busqueda: e.target.value
                                        }))
                                        setGlobalFilter(e.target.value)
                                    }}
                                    placeholder='Buscar '
                                    className='is-[250px]'
                                />
                                <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_REFERIDOS_MIS}>
                                    <Buttonexport data={filteredData} />
                                </AccionPermisoWrapper>

                                <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_REFERIDO_MIS}>
                                    <Button
                                        variant='contained'
                                        startIcon={<i className='tabler-plus' />}
                                        className='is-full sm:is-auto step-26'
                                        onClick={() => {
                                            setSelectedEvent(null);
                                            setFormMode('create');
                                            setShowForm(true);
                                        }}
                                    >
                                        Crear
                                    </Button>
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
                                                        No hay eventos en el momento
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
                                    total={table.getFilteredRowModel().rows.length}
                                    onChange={(e) => {
                                        table.setPageIndex(e - 1)
                                        setFiltros((prev) => ({
                                            ...prev,
                                            page: e
                                        }))
                                    }}
                                    selectedPage={table.getState().pagination.pageIndex + 1}
                                />}
                            count={table.getFilteredRowModel().rows.length}
                            rowsPerPage={table.getState().pagination.pageSize}
                            page={table.getState().pagination.pageIndex}
                            onPageChange={(_, page) => {
                                table.setPageIndex(page)
                                setFiltros((prev) => ({
                                    ...prev,
                                    page: page + 1
                                }))
                            }}
                            onRowsPerPageChange={e => {
                                table.setPageSize(Number(e.target.value))
                                setRows(Number(e.target.value))
                            }}
                        />
                    </Card>
                    
                </>
            )}

            {/* Diálogo de Confirmación / Error */}
            <Dialog
                open={confirmDialogOpen}
                onClose={() => !isDeleting && setConfirmDialogOpen(false)}
            >
                <DialogTitle>{dialogInfo.title}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {dialogInfo.description}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    {!dialogInfo.isError && (
                        <Button onClick={() => setConfirmDialogOpen(false)} disabled={isDeleting} color="inherit">
                            Cancelar
                        </Button>
                    )}
                    <Button onClick={dialogInfo.onConfirm} disabled={isDeleting} color={dialogInfo.isError ? "primary" : "error"} variant="contained">
                        {isDeleting ? <CircularProgress size={24} color="inherit" /> : (dialogInfo.isError ? 'Entendido' : 'Eliminar')}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    )
}

export default TableEventosComponent
