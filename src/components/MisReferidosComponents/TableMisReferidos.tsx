import { useState, useEffect, useMemo } from 'react'
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, getPaginationRowModel, getFacetedRowModel, getFacetedUniqueValues, getFacetedMinMaxValues, flexRender, createColumnHelper } from '@tanstack/react-table'
import { Button, Card, CardContent, Chip, CircularProgress, Grid, MenuItem, TablePagination, Typography } from '@mui/material'
import type { ColumnDef } from '@tanstack/react-table'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '../utils/Buttonexport'
import TablePaginationComponentv2 from '../TablePaginationComponentv2'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { fuzzyFilter } from '../GiftCards/GiftcardsTable/ConsumoGiftcardTable'
import type { MisReferidosType } from '@/types/apps/MisReferidosType/MisReferidosType'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import CreateRefDialog from './CreateRefDialog'
import OptionMenu from '@/@core/components/option-menu'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'
import BannerReferidos from './BannerReferidos'
import CustomAvatar from '@/@core/components/mui/Avatar'



type TerminalsTypeWithAction = MisReferidosType & {
    action?: string
}

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const demoData: MisReferidosType[] = [
    {
      Id: 1,
      estado: 'Aprobado',
      cliente: 'Jordan Stevenson',
      fecha: '22 Oct 2019',
      monto: 3428,
      comision: 1428,
      pago: 'Pagado',
    },
    {
      Id: 2,
      estado: 'Pendiente',
      cliente: 'Alexandra Smith',
      fecha: '23 Oct 2019',
      monto: 2500,
      comision: 900,
      pago: 'Pendiente',
    },
  ];

const TableMisReferidos = () => {

    // const valor = JSON.parse(localStorage.getItem('Values')!)

    const [rowSelection, setRowSelection] = useState({})
    const [data, setData] = useState<MisReferidosType[]>(demoData)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => { }, [])

    const [globalFilter, setGlobalFilter] = useState('')

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
        () => [
            columnHelper.accessor('action', {
                header: 'Action',
                cell: ({ row }) => (
                    <div className='flex items-center'>
                        <PermisosAcciones
                            options={[
                                {
                                    text: 'Ver detalles',
                                    icon: 'tabler-eye text-[22px]',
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
            columnHelper.accessor('estado', {
                    header: 'Estado',
                    cell: ({ row }) => (
                        <div className='flex items-center gap-3'>
                                    <div className='flex flex-col'>
                                      {row.original.estado === 'Aprobado' ?
                                        <Typography className='font-medium' color='text.primary'>
                                          <CustomAvatar variant='circular' skin='light' color='success'>
                                            <i className={classnames('tabler-check', `text-[28px]`)} />
                                          </CustomAvatar>
                                        </Typography>
                        
                                        :
                                        <Typography className='font-medium' color='text.primary'>
                                          <CustomAvatar variant='circular' skin='light' color='warning'>
                                            <i className={classnames('tabler-chart-pie-2', `text-[28px]`)} />
                                          </CustomAvatar>
                                        </Typography>
                        
                                      }
                        
                                    </div>
                                  </div>
                    ),
                }),
            columnHelper.accessor('cliente', {
                header: 'Cliente',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.cliente}
                    </Typography>
                ),
            }),
            columnHelper.accessor('fecha', {
                header: 'Fecha',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.fecha}
                    </Typography>
                ),
            }),
            columnHelper.accessor('monto', {
                header: 'Monto',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        ${row.original.monto}
                    </Typography>
                ),
            }),
            columnHelper.accessor('comision', {
                header: 'Comisión',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        ${row.original.comision}
                    </Typography>
                ),
            }),
            columnHelper.accessor('pago', {
                    header: 'Pago',
                    cell: ({ row }) => (
                        row.original.pago === 'Pagado' ? (
                          <Chip label="Pagado" sx={{ background: '#e6f9ed', color: '#4CAF50', fontWeight: 500 }} />
                        ) : (
                          <Chip label="Pendiente" sx={{ background: '#fff4e6', color: '#FF9800', fontWeight: 500 }} />
                        )
                    ),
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
    const [create, setCreate] = useState<boolean>(false)


    const handleOnClick = () => {
        setCreate(true)
    }

    const handleClose = () => {
        setCreate(false)
    }



    const fetchData = async () => {
        try {
            setLoading(true)
            setError(null)

            const response = await demoData


            if (response.length === 0) {
                setData([]);
                setTotal(0);

                return;

            }

            setData(response as MisReferidosType[]);

            // setTotal(Number(response.numberOfPages));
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
            <BannerReferidos onCrearReferido={handleOnClick} />
            <CreateRefDialog
                open={create}
                onClose={handleClose}
                Refrescardata={fetchData}
                usuarioId={params.usuarioId}
                empresaid={params.empresaId}
            />

            <Card className='mt-5'>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Mis Referidos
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

                        <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_REFERIDO_MIS}>
                            <Button
                                variant='contained'
                                onClick={handleOnClick}
                            >
                                Agregar Referido
                            </Button>
                        </AccionPermisoWrapper>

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

export default TableMisReferidos
