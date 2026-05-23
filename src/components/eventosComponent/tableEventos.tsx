import { useState, useEffect, useMemo, useCallback } from 'react'
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, getPaginationRowModel, getFacetedRowModel, getFacetedUniqueValues, getFacetedMinMaxValues, flexRender, createColumnHelper } from '@tanstack/react-table'
import { Button, Card, CardContent, CircularProgress, Grid, MenuItem, TablePagination,  Typography } from '@mui/material'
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
import type {TextFieldProps} from '@mui/material/TextField'
import CreateEventForm from '@/components/Eventos/CreateEventoForm'
import { GetEventos, UpdateEstado } from '@/libs/EventoApi/eventoApiRequest'





type TerminalsTypeWithAction = Eventos & {
    action?: string
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()




const TableEventosComponent = () => {



    const [rowSelection, setRowSelection] = useState({})

    const [data, setData] = useState<Eventos[]>([])

    const [loading, setLoading] = useState(false)
    
    // const [error, setError] = useState<string | null>(null)

    useEffect(() => { }, [])

    const [globalFilter, setGlobalFilter] = useState('')

    const onSubmit = useCallback(async (formData: any) => {
        try {
            console.log('Form submitted with data:', formData)

            setShowForm(false)

            await fetchData()
        } catch (error) {
            console.error('Error in onSubmit:', error)
        }
    }, [])

    const params = JSON.parse(localStorage.getItem('Values')!)

    const fetchData = async () => {
        try {
            setLoading(true)

            const response = await GetEventos(params.empresaId) 


            if (response.length === 0) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response as Eventos[]);
            setTotal(Number(response.numberOfPages));
        } catch (err) {
            console.error("Error fetching data:", err)
            setData([])
            setTotal(0)
        } finally {
            setLoading(false)
        }
    };

    const toggleEventoEstado = async (eventoId: number | string, currentEstado: string) => {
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
    }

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
                                            (row.original, 1)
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
                            <Typography variant='body2' color='text.secondary'>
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
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.cantidad ?? 0}
                    </Typography>
                )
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
        []
    )

    const table = useReactTable({
        data: data as Eventos[],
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

    const [rows, setRows] = useState(10)
    const [page] = useState(1)

    const [total, setTotal] = useState(0)




    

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



    const [filtros, setFiltros] = useState({
        fecha_desde: '',
        fecha_hasta: '',
        busqueda: '',
        status: '0',
        rows: 10,
        page: 1
    })

    const [fecha_desde, setfecha_desde] = useState<Date>(new Date());


    useEffect(() => {
        fetchData();
    }, [page, rows]);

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
                                Lista de Eventos y Cursos
                            </Typography>
                           
                        </CardContent>

                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                            <Grid container spacing={2}>

                                <Grid item xs={12} sm={6} md={3}>
                                    <AppReactDatepicker
                                        placeholderText='Fecha'
                                        selected={fecha_desde}
                                        boxProps={{ className: 'is-full' }}
                                        id='payment-date'
                                        onChange={(e) => setfecha_desde(e as Date)}
                                        customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
                                    />
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <CustomTextField
                                        select
                                        value={filtros.status}
                                        fullWidth
                                        label='Tipo'
                                        onChange={(e) => {
                                            setFiltros((prevValue) => ({
                                                ...prevValue,
                                                status: e.target.value
                                            }))
                                        }}
                                    >
                                        <MenuItem key={0} value={'0'}>
                                            Todos
                                        </MenuItem>
                                        <MenuItem key={2} value={'CUR'}>
                                            Cursos
                                        </MenuItem>
                                        <MenuItem key={3} value={'EVEN'}>
                                            Evento
                                        </MenuItem>

                                    </CustomTextField>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <CustomTextField
                                        select
                                        value={filtros.status}
                                        fullWidth
                                        label='Estado'
                                        onChange={(e) => {
                                            setFiltros((prevValue) => ({
                                                ...prevValue,
                                                status: e.target.value
                                            }))
                                        }}
                                    >
                                        <MenuItem key={0} value={'0'}>
                                            Todos
                                        </MenuItem>
                                        <MenuItem key={2} value={'ACT'}>
                                            Activo
                                        </MenuItem>
                                        <MenuItem key={3} value={'INA'}>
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
                                <DebouncedInput
                                    value={filtros.busqueda}
                                    onChange={value => setGlobalFilter(String(value))}
                                    placeholder='Buscar '
                                    className='is-[250px]'
                                />
                                <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_REFERIDOS_MIS}>
                                    <Buttonexport data={data} />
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
                                                        NO DATA FOUND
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
                    
                </>
            )}
        </div>
    )
}

export default TableEventosComponent
