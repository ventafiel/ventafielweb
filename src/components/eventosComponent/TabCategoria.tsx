import { useState, useEffect, useMemo, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, getPaginationRowModel, getFacetedRowModel, getFacetedUniqueValues, getFacetedMinMaxValues, flexRender, createColumnHelper } from '@tanstack/react-table'
import { Button, Card, CardContent, CircularProgress, Grid, MenuItem, TablePagination, Typography, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material'
import type { ColumnDef } from '@tanstack/react-table'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '../utils/Buttonexport'
import TablePaginationComponentv2 from '../TablePaginationComponentv2'
import { fuzzyFilter } from '../GiftCards/GiftcardsTable/ConsumoGiftcardTable'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import DialogNuevaCategoria from './DialogNuevaCategoria'

import OptionMenu from '@/@core/components/option-menu'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'
import type { Eventos } from '@/types/apps/Eventos/eventosTipes'
import { GetCategorias, CreateCategoria, DeleteCategoria, CategoriaUpdateEstado } from '@/libs/EventoApi/eventoApiRequest'






type TerminalsTypeWithAction = Eventos & {
    action?: string
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const isCategoriaActiva = (estado: unknown) => {
    if (typeof estado === 'boolean') return estado
    if (typeof estado === 'number') return estado === 1

    const estadoNormalizado = String(estado ?? '').trim().toUpperCase()

    return ['ACTIVO', 'ACTIVA', 'ACT', '1', 'TRUE'].includes(estadoNormalizado)
}

const getCategoriaEstado = (categoria: TerminalsTypeWithAction) => {
    const rawCategoria = categoria as any

    return rawCategoria.estado
        ?? rawCategoria.Estado
        ?? rawCategoria.activo
        ?? rawCategoria.Activo
        ?? rawCategoria.isActive
        ?? rawCategoria.IsActive
        ?? rawCategoria.status
        ?? rawCategoria.Status
        ?? rawCategoria.estatus
        ?? rawCategoria.Estatus
        ?? rawCategoria.estadoId
        ?? rawCategoria.EstadoId
}


const TableCategoria = () => {
    const paramsRoute = useParams()
    const dictionary = useMemo(() => TraduccionPages(paramsRoute)?.Eventos || {}, [paramsRoute])

    const [rowSelection, setRowSelection] = useState({})

    const [data, setData] = useState<TerminalsTypeWithAction[]>([])

    const [loading, setLoading] = useState(false)
    const [create, setCreate] = useState<boolean>(false)
    const [selectedCategoria, setSelectedCategoria] = useState<{ nombre: string; descripcion: string } | null>(null)
    const [isReadOnly, setIsReadOnly] = useState<boolean>(false)

    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
    const [dialogInfo, setDialogInfo] = useState({ title: '', description: '', onConfirm: () => {}, isError: false })
    const [isDeleting, setIsDeleting] = useState(false)
    


    useEffect(() => { }, [])

    const [globalFilter, setGlobalFilter] = useState('')

    const params = useMemo(() => JSON.parse(localStorage.getItem('Values')!), [])

    const fetchData = useCallback(async () => {
        try {
            setLoading(true)

            const response = await GetCategorias(params.empresaId)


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
    
    const toggleCategoriaEstado = useCallback(async (categoriaId: number | string, currentEstado: unknown) => {
        try {
            setLoading(true)

            const nuevoEstado = isCategoriaActiva(currentEstado) ? 0 : 1

            await CategoriaUpdateEstado(categoriaId, nuevoEstado)
            await fetchData()
        } catch (err) {
            console.error('Error updating categoria estado:', err)
        } finally {
            setLoading(false)
        }
    }, [fetchData])

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
        () => [
            columnHelper.accessor('action', {
                header: dictionary.Tablas?.Accion || 'Action',
                cell: ({ row }) => (
                    <div className='flex items-center'>
                        <PermisosAcciones
                            options={[
                                {
                                    text: dictionary.Ver || 'Ver detalles',
                                    icon: 'tabler-eye text-[22px]',
                                    accionId: ACTION_IDS.VER_DETALLES_REFERIDOS,
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            setSelectedCategoria({
                                                nombre: row.original.titulo || '',
                                                descripcion: row.original.descripcion || ''
                                            })
                                            setIsReadOnly(true)
                                            setCreate(true)
                                        }
                                    }
                                },
                                ({
                                    text: isCategoriaActiva(getCategoriaEstado(row.original)) ? (dictionary.Desactivar || 'Desactivar') : (dictionary.Activar || 'Activar'),
                                    icon: 'tabler-switch text-[22px]',
                                    accionId: ACTION_IDS.VER_DETALLES_REFERIDOS,
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            const categoryId = row.original.id ?? (row.original as any).Id ?? (row.original as any).categoriaId ?? (row.original as any).CategoriaId ?? (row.original as any).idCategoria;

                                            if (categoryId === undefined || categoryId === null) {
                                                console.error('No se pudo encontrar el ID de la categorÃ­a', row.original);

                                                return;
                                            }

                                            await toggleCategoriaEstado(categoryId, getCategoriaEstado(row.original))
                                        }
                                    }
                                }),

                                {
                                    text: dictionary.Eliminar || 'Borrar',
                                    icon: 'tabler-trash text-[22px]',
                                    accionId: ACTION_IDS.VER_DETALLES_REFERIDOS,
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            const categoryId = row.original.id ?? (row.original as any).Id ?? (row.original as any).categoriaId ?? (row.original as any).CategoriaId ?? (row.original as any).idCategoria;
                                            
                                            if (categoryId === undefined || categoryId === null) {
                                                console.error('No se pudo encontrar el ID de la categoría', row.original);
                                                
                                                return;
                                            }

                                            setDialogInfo({
                                                title: dictionary.ConfirmacionEliminarTitulo || 'Eliminar Categoría',
                                                description: dictionary.Categorias?.ConfirmarEliminar || '¿Está seguro de que desea eliminar esta categoría?',
                                                isError: false,
                                                onConfirm: async () => {
                                                    setIsDeleting(true);

                                                    try {
                                                        await DeleteCategoria(categoryId)
                                                        setData(prev => prev.filter(item => 
                                                            item.id !== categoryId && 
                                                            (item as any).Id !== categoryId && 
                                                            (item as any).categoriaId !== categoryId && 
                                                            (item as any).CategoriaId !== categoryId &&
                                                            (item as any).idCategoria !== categoryId
                                                        ))
                                                        setConfirmDialogOpen(false);
                                                    } catch (error: any) {
                                                        setDialogInfo({
                                                            title: dictionary.NoSePudoEliminar || 'No se pudo eliminar',
                                                            description: error.message || dictionary.Categorias?.NoSePudoEliminar || 'Ocurrió un error al eliminar la categoría.',
                                                            isError: true,
                                                            onConfirm: () => setConfirmDialogOpen(false)
                                                        });
                                                    } finally {
                                                        setIsDeleting(false);
                                                    }
                                                }
                                            });
                                            setConfirmDialogOpen(true);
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
                header: dictionary.Tablas?.Titulo || 'TÍTULO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.titulo || 'Evento'}
                            </Typography>
                            {/* <Typography variant='body2' color='text.secondary'>
                                {row.original.subtitle || 'Subtítulo'}
                            </Typography> */}
                        </div>
                    </div>
                )
            }),
            
        ],
        [toggleCategoriaEstado, dictionary]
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
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        autoResetPageIndex: false
    })

        const [rows, setRows] = useState(10)


    const handleOnClick = () => {
        setSelectedCategoria(null)
        setIsReadOnly(false)
        setCreate(true)
    }

    const handleCloseDialog = () => {
        setCreate(false)
    }

    const handleSubmitCategoria = async (data: { nombre: string; descripcion: string }) => {
        try {
            
            const valor = JSON.parse(localStorage.getItem('Values') || '{}')
            
            const params = {
                empresaId: valor.empresaId,
                titulo: data.nombre 
            }
            
            
            const response = await CreateCategoria(params)
                        
            await fetchData()

            return response;
            
        } catch (error) {
            console.error('Error al crear la categoría:', error)
        }
    }

    const [filtros, setFiltros] = useState({
        fecha_desde: '',
        fecha_hasta: '',
        busqueda: '',
        rows: 10,
        page: 1
    })

    // const [fecha_desde, setfecha_desde] = useState<Date>(new Date());



    useEffect(() => {
        table.setPageIndex(0)
        setFiltros(prev => (prev.page === 1 ? prev : { ...prev, page: 1 }))
    }, [table, filtros.busqueda, rows])

    useEffect(() => {
        fetchData();
    }, [fetchData, rows]);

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
                        {dictionary.Categorias?.ListaCategorias || 'Listado de categorias'}
                    </Typography>
                    
                </CardContent>
               

                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                    <Grid container spacing={3}>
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
                        <CustomTextField
                            value={filtros.busqueda}
                            onChange={e => {
                                setFiltros(prevValue => ({
                                    ...prevValue,
                                    busqueda: e.target.value
                                }))
                                setGlobalFilter(e.target.value)
                            }}
                            placeholder={dictionary.Buscar || 'Buscar'}
                            className='is-[250px]'
                        />

                        <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_REFERIDOS_MIS}>
                            <Buttonexport data={data} />
                        </AccionPermisoWrapper>

                        <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_REFERIDO_MIS}>
                            <Button
                                variant='contained'
                                onClick={handleOnClick}
                            >
                                + {dictionary.Crear || 'Crear'} 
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
                                                 {dictionary.Categorias?.NoHayCategorias || 'No hay categorías en el momento'}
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

            {/* Diálogo para crear nueva categoría */}
            <DialogNuevaCategoria
                open={create}
                onClose={handleCloseDialog}
                onSubmit={handleSubmitCategoria}
            initialData={selectedCategoria}
            readOnly={isReadOnly}
            />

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
                            {dictionary.Buttons?.Cancelar || 'Cancelar'}
                        </Button>
                    )}
                    <Button onClick={dialogInfo.onConfirm} disabled={isDeleting} color={dialogInfo.isError ? "primary" : "error"} variant="contained">
                        {isDeleting ? <CircularProgress size={24} color="inherit" /> : (dialogInfo.isError ? (paramsRoute.lang === 'es' ? 'Entendido' : 'OK') : (dictionary.Eliminar || 'Eliminar'))}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    )
}

export default TableCategoria
