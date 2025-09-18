import { useState, useEffect, useMemo } from 'react'
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, getPaginationRowModel, getFacetedRowModel, getFacetedUniqueValues, getFacetedMinMaxValues, flexRender, createColumnHelper } from '@tanstack/react-table'
import { Card, CardContent, Checkbox, CircularProgress, Grid, MenuItem, TablePagination, Typography } from '@mui/material'
import type { ColumnDef } from '@tanstack/react-table'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '../utils/Buttonexport'
import TablePaginationComponentv2 from '../TablePaginationComponentv2'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { fuzzyFilter } from '../GiftCards/GiftcardsTable/ConsumoGiftcardTable'
import type { AutorizacionesType, MisReferidosType } from '@/types/apps/MisReferidosType/MisReferidosType'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import { GetMisReferidos } from '@/libs/MisReferidosApi/ReferidosRequest'

// import CreateRefDialog from '../MisReferidosComponents/CreateRefDialog'
import OptionMenu from '@/@core/components/option-menu'
import DetalleClienteDialog from './DialogDetalleCliente'
import AprovationDialog from './AprovationDialog'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'





type TerminalsTypeWithAction = AutorizacionesType & {
    action?: string
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()


const TableAutorizaciones = () => {

    // const valor = JSON.parse(localStorage.getItem('Values')!)

    const [rowSelection, setRowSelection] = useState({})
    const [data, setData] = useState<MisReferidosType[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [open, setOpen] = useState(false)
    const [openAprovation, setOpenAprovation] = useState(false)

    const handleOpenAprovation = () => {
        setOpenAprovation(true)
    }

    const handleCloseAprovation = () => {
        setOpenAprovation(false)
    }


    useEffect(() => { }, [])

    const [globalFilter, setGlobalFilter] = useState('')

    const handleOpen = () => {
        setOpen(true)
    }

    const handleCloseDetalle = () => {
        setOpen(false)
    }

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
            columnHelper.accessor('Id', {
                header: 'ID',
                cell: ({ row }) => (
                    <div>
                        <div style={{ display: 'inline-block', marginRight: '10px' }}>
                            <PermisosAcciones
                                submoduloId={SUBMODULE_IDS.AUTORIZACIONES}
                                options={[
                                    {
                                        text: ' Detalle Cliente',
                                        icon: 'tabler-calendar text-[22px]',
                                        accionId: ACTION_IDS.DETALLE_CLIENTE_AUTORIZACIONES,
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => { handleOpen() }
                                        }
                                    },
                                    {
                                        text: 'Aprobación de servicio',
                                        icon: 'tabler-check text-[22px]',
                                        accionId: ACTION_IDS.APROBACION_SERVICIO,
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                handleOpenAprovation()
                                            }
                                        }
                                    },
                                    {
                                        text: ' Editar',
                                        icon: 'tabler-edit text-[22px]',
                                        accionId: ACTION_IDS.EDITAR_AUTORIZACIONES,
                                        linkProps: {
                                            className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                        },
                                        menuItemProps: {
                                            disabled: false,
                                            onClick: () => {
                                                console.log(row.original)
                                            }
                                        }
                                    }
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
                        <div style={{ display: 'inline-block' }}>

                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('nombre', {
                header: 'Numero',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.nombre}
                            </Typography>
                            {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('telefono', {
                header: 'Telefono',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.telefono}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('correo', {
                header: 'Correo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.correo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('UsuarioName', {
                header: 'Usuario',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.UsuarioName}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('UsuarioCorreo', {
                header: 'Correo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.UsuarioCorreo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('foto', {
                header: 'Foto',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.foto}
                            </Typography>
                        </div>
                    </div>
                )
            }),
        ],
        []
    )

    const table = useReactTable({
        data: data as MisReferidosType[],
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

    const params = JSON.parse(localStorage.getItem('Values')!)


    const [rows, setRows] = useState(10)
    const [page] = useState(1)

    const [total, setTotal] = useState(0)

    // const [create, setCreate] = useState<boolean>(false)


    // const handleOnClick = () => {
    //     setCreate(true)
    // }

    // const handleClose = () => {
    //     setCreate(false)
    // }



    const fetchData = async () => {
        try {
            setLoading(true)
            setError(null)

            const response = await GetMisReferidos(params.empresaId)


            if (response.length === 0) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response as MisReferidosType[]);
            setTotal(Number(response.numberOfPages));
        } catch (err) {
            console.error("Error fetching data:", err)
            setError(err instanceof Error ? err.message : 'Error al obtener los datos')
            setData([])
            setTotal(0)
        } finally {
            setLoading(false)
        }
    };



    const [filtros, setFiltros] = useState({
        fecha_desde: '',
        fecha_hasta: '',
        busqueda: '',
        status: '0',
        rows: 10,
        page: 1
    })

    const [fecha_desde, setfecha_desde] = useState<Date>(new Date());
    const [fecha_hasta, setFecha_hasta] = useState<Date>(new Date());




    useEffect(() => {
        fetchData();
    }, [page, rows]);

    return (
        <div>

            {/* <CreateRefDialog
                open={create}
                onClose={handleClose}
                Refrescardata={fetchData}
                usuarioId={params.usuarioId}
                empresaid={params.empresaId}
            /> */}

            <DetalleClienteDialog
                open={open}
                onClose={handleCloseDetalle}
                data={data}
            />

            <AprovationDialog
                open={openAprovation}
                onClose={handleCloseAprovation}
                data={data}
            />

            <Card className='mt-5'>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Autorizaciones
                    </Typography>
                    {error && (
                        <Typography color="error" className="mt-2">
                            {error}
                        </Typography>
                    )}
                </CardContent>

                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
                    <Grid container spacing={2}>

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
                        </Grid>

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
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                value={filtros.status}
                                fullWidth
                                label='Estatus'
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
                                <MenuItem key={2} value={'EMI'}>
                                    Emitidos
                                </MenuItem>
                                <MenuItem key={3} value={'ANU'}>
                                    Anulados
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
                        {/* <DebouncedInput
                            value={filtros.busqueda}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder='Buscar ticket'
                            className='is-[250px]'
                        /> */}

                        {/* <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_NUEVO_USUARIO_AUTORIZACIONES}> */}
                            {/* <Button
                                variant='contained'
                                onClick={handleOnClick}
                            >
                                Agregar Nuevo Usuario
                            </Button> */}
                        {/* </AccionPermisoWrapper> */}

                        <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_AUTORIZACIONES}>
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
        </div>
    )
}

export default TableAutorizaciones
