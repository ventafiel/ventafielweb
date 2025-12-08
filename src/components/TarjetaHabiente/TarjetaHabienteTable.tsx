'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import IconButton from '@mui/material/IconButton'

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

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// API Imports
import { ConsumosTarjetaHabiente, getMovimientosTarjetaHabiente, RecargarTarjeta, TarjetaHabienteInfo } from '@/libs/CreditcLine/Cliente/Tarjeta'
import { misTarjetasNavigation } from '@/components/LineaDeCredito/Cliente/Tarjetas/atom'
import { useAtom } from 'jotai'
import TablePaginationComponent from '../TablePaginationComponent'


declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type Movimiento = {
    fecha: string
    descripcion: string
    sucursal: string
    recarga: number | null
    consumos: number
    balance: number
}

type TarjetaDetalle = {
    tarjetaid: string
    nombre: string
    balance: number
    fecha_emision: string
    tipo_tarjeta: string
    status: string
}
type Recarga = {
    empresa: string
    recargaid: number
    fecha: string
    monto: number
    status: string
    rnc: string
    nombre: string
    concepto: string
    tarjetaid: string
}

type Consumos = {
    rnc_empresa: string
    tipo_comprobante: number
    sucursal: string
    ncf: string
    numero: string
    fecha: string
    rnc_cliente: string
    nombre_cliente: string
    nombre_tipo: string
    terminal_nombre: string
    status: string
    terminal: string
    monto: number
    itbis: number
    usuario: string
    producto: string
    cantidad: number
    clienteid: number
    tarjetaid: string
    nombre_tarjeta: string
    areaid: number
    identificacion: string
    total: number
    placa: string
    kilometraje: number
    vehiculo: string
    rendimiento: number
    total_credito: number
    total_prepago: number
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const columnHelper = createColumnHelper<Movimiento>()

const TarjetaHabienteTable = () => {
    const valor = JSON.parse(localStorage.getItem('Values')!)
    const tarjetaid = JSON.parse(localStorage.getItem('email')!)
    const [tarjetaNav] = useAtom(misTarjetasNavigation)
    const [title, setTitle] = useState('Movimientos')

    // Estados para información de tarjeta
    const [tarjetaInfo, setTarjetaInfo] = useState<TarjetaDetalle>({
        tarjetaid: '',
        nombre: '',
        balance: 0,
        fecha_emision: '',
        tipo_tarjeta: '',
        status: ''
    })

    // Estados para movimientos
    const [rowSelection, setRowSelection] = useState({})
    const [isLoading, setIsLoading] = useState(false)
    const [globalFilter, setGlobalFilter] = useState('')
    const [filtroFecha, setFiltroFecha] = useState('30')
    const [tipoMovimiento, setTipoMovimiento] = useState('Movimientos')
    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

    const [columns, setColumns] = useState<ColumnDef<any, any>[]>([])
    const [data, setData] = useState<any[]>([])

    // Estados para el diálogo de PIN
    const [openPinDialog, setOpenPinDialog] = useState(false)

    const [pinForm, setPinForm] = useState({
        pinActual: '',
        nuevoPIN: '',
        confirmarPIN: ''
    })

    const [pinErrors, setPinErrors] = useState({
        pinActual: '',
        nuevoPIN: '',
        confirmarPIN: ''
    })

    // Obtener información de la tarjeta
    const getTarjetaInfo = async () => {
        try {
            const response = await TarjetaHabienteInfo({
                tarjetaid: tarjetaid
            }) as any

            setTarjetaInfo({
                tarjetaid: response.tarjetaid || tarjetaNav.tarjetaid || '',
                nombre: response.nombre || '',
                balance: response.balance || 0,
                fecha_emision: response.fecha_emision || '',
                tipo_tarjeta: response.tipoconsumo || '',
                status: response.status || ''
            })
        } catch (error) {
            console.error('Error al obtener información de tarjeta:', error)
            setAlert({
                message: 'Error al cargar la información de la tarjeta',
                severity: 'error'
            })
        }
    }

    // Obtener movimientos
    const getMovimientos = async () => {
        setIsLoading(true)

        if (tipoMovimiento === 'Movimientos') {
            setTitle('Movimientos')
            const res = await getMovimientosTarjetaHabiente({ tarjetaid, clienteid: valor.clienteId, dias: Number(filtroFecha) }) as Movimiento[];

            setData(res)
            setColumns(columnsMovimientos)
            setIsLoading(false)
        } else if (tipoMovimiento === 'Recarga') {
            setTitle('Recargas')
            const res = await RecargarTarjeta({ tarjetaid }) as Recarga[];

            setData(res)
            setColumns(columnsRecarga)
            setIsLoading(false)
        } else {
            setTitle('Consumos')
            const res = await ConsumosTarjetaHabiente({ tarjetaid, clienteid: valor.clienteId, dias: Number(filtroFecha) }) as Movimiento[];

            setData(res)
            setColumns(columnsConsumos)
            setIsLoading(false)
        }
    }

    useEffect(() => {
        getTarjetaInfo()
    }, [tarjetaNav])

    useEffect(() => {
        getMovimientos()
    }, [filtroFecha, tipoMovimiento, tarjetaNav])

    setTimeout(() => {
        if (alert) {
            setAlert(null)
        }
    }, 5000)

    const columnsMovimientos = useMemo<ColumnDef<Movimiento, any>[]>(
        () => [
            columnHelper.accessor('fecha', {
                header: 'FECHA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.fecha ? new Date(row.original.fecha).toLocaleString('es-DO', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        }) : ''}
                    </Typography>
                )
            }),
            columnHelper.accessor('descripcion', {
                header: 'DESCRIPCIÓN',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.descripcion}
                    </Typography>
                )
            }),
            columnHelper.accessor('sucursal', {
                header: 'SUCURSAL',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.sucursal}
                    </Typography>
                )
            }),
            columnHelper.accessor('recarga', {
                header: 'RECARGAS',
                cell: ({ row }) => (
                    <Typography
                        className='font-medium'
                        sx={{ color: row.original.recarga ? 'success.main' : 'text.disabled' }}
                    >
                        {row.original.recarga ? `$${row.original.recarga.toLocaleString('es-DO', { minimumFractionDigits: 2 })}` : ''}
                    </Typography>
                )
            }),
            columnHelper.accessor('consumos', {
                header: 'CONSUMOS',
                cell: ({ row }) => (
                    <Typography
                        className='font-medium'
                        sx={{ color: row.original.consumos ? 'error.main' : 'text.disabled' }}
                    >
                        {row.original.consumos ? `$${row.original.consumos.toLocaleString('es-DO', { minimumFractionDigits: 2 })}` : ''}
                    </Typography>
                )
            }),
            columnHelper.accessor('balance', {
                header: 'BALANCE',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        ${row.original.balance.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                    </Typography>
                )
            })
        ],
        []
    )

    const columnHelperRecarga = createColumnHelper<Recarga>()

    const columnsRecarga = useMemo<ColumnDef<Recarga, any>[]>(
        () => [
            columnHelperRecarga.accessor('fecha', {
                header: 'FECHA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.fecha ? new Date(row.original.fecha).toLocaleString('es-DO', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        }) : ''}
                    </Typography>
                )
            }),
            columnHelperRecarga.accessor('monto', {
                header: 'MONTO',
                cell: ({ row }) => (
                    <Typography
                        className='font-medium'
                        sx={{ color: 'success.main' }}
                    >
                        ${row.original.monto.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                    </Typography>
                )
            }),
            columnHelperRecarga.accessor('concepto', {
                header: 'CONCEPTO',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.concepto}
                    </Typography>
                )
            }),
            columnHelperRecarga.accessor('empresa', {
                header: 'EMPRESA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.empresa}
                    </Typography>
                )
            })
        ],
        []
    )

    const columnHelperConsumos = createColumnHelper<Consumos>()

    const columnsConsumos = useMemo<ColumnDef<Consumos, any>[]>(
        () => [
            columnHelperConsumos.accessor('nombre_cliente', {
                header: 'NOMBRE',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.nombre_cliente}
                    </Typography>
                )
            }),
            columnHelperConsumos.accessor('numero', {
                header: 'NÚMERO',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.numero}
                    </Typography>
                )
            }),
            columnHelperConsumos.accessor('fecha', {
                header: 'FECHA',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.fecha ? new Date(row.original.fecha).toLocaleString('es-DO', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        }) : ''}
                    </Typography>
                )
            }),
            columnHelperConsumos.accessor('producto', {
                header: 'PRODUCTO',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.producto}
                    </Typography>
                )
            }),
            columnHelperConsumos.accessor('cantidad', {
                header: 'CANTIDAD',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.cantidad}
                    </Typography>
                )
            }),
            columnHelperConsumos.accessor('total', {
                header: 'TOTAL',
                cell: ({ row }) => (
                    <Typography
                        className='font-medium'
                        sx={{ color: 'error.main' }}
                    >
                        ${row.original.total.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                    </Typography>
                )
            }),
            columnHelperConsumos.accessor('terminal_nombre', {
                header: 'TERMINAL',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.terminal_nombre}
                    </Typography>
                )
            }),
            columnHelperConsumos.accessor('usuario', {
                header: 'OPERARIO',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.usuario}
                    </Typography>
                )
            })
        ],
        []
    )

    const table = useReactTable({
        data: data,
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

    const handleNuevoPIN = () => {
        setOpenPinDialog(true)
        setPinForm({ pinActual: '', nuevoPIN: '', confirmarPIN: '' })
        setPinErrors({ pinActual: '', nuevoPIN: '', confirmarPIN: '' })
    }

    const handleClosePinDialog = () => {
        setOpenPinDialog(false)
        setPinForm({ pinActual: '', nuevoPIN: '', confirmarPIN: '' })
        setPinErrors({ pinActual: '', nuevoPIN: '', confirmarPIN: '' })
    }

    const validatePinForm = () => {
        const errors = { pinActual: '', nuevoPIN: '', confirmarPIN: '' }
        let isValid = true

        if (!pinForm.pinActual) {
            errors.pinActual = 'El PIN actual es requerido'
            isValid = false
        }

        if (!pinForm.nuevoPIN) {
            errors.nuevoPIN = 'El nuevo PIN es requerido'
            isValid = false
        } else if (pinForm.nuevoPIN.length < 4) {
            errors.nuevoPIN = 'El PIN debe tener al menos 4 dígitos'
            isValid = false
        }

        if (!pinForm.confirmarPIN) {
            errors.confirmarPIN = 'Debe confirmar el nuevo PIN'
            isValid = false
        } else if (pinForm.nuevoPIN !== pinForm.confirmarPIN) {
            errors.confirmarPIN = 'Los PINs no coinciden'
            isValid = false
        }

        setPinErrors(errors)

        return isValid
    }

    const handleGuardarPIN = async () => {
        if (!validatePinForm()) return

        setIsLoading(true)

        try {
            const response = await fetch('/api/perfilTarjeta/ActualizarPinTarjeta', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nuevopin: pinForm.nuevoPIN,
                    pinanterior: pinForm.pinActual,
                    tarjetaid: tarjetaInfo.tarjetaid,
                    correousuario: valor.correo || ''
                })
            })

            if (response.ok) {
                setAlert({
                    message: 'PIN actualizado exitosamente',
                    severity: 'success'
                })
                handleClosePinDialog()
            } else {
                const errorData = await response.json()

                setAlert({
                    message: errorData.message || 'Error al actualizar el PIN',
                    severity: 'error'
                })
            }
        } catch (error) {
            console.error('Error al actualizar PIN:', error)
            setAlert({
                message: 'Error al actualizar el PIN',
                severity: 'error'
            })
        } finally {
            setIsLoading(false)
        }
    }

    const handleOlvidoPIN = () => {
        setAlert({
            message: 'Funcionalidad de recuperación de PIN en desarrollo',
            severity: 'info'
        })
    }

    const formatDate = (dateString: string) => {
        if (!dateString) return ''

        try {
            const date = new Date(dateString)


            return date.toLocaleDateString('es-DO', {
                year: 'numeric',
                month: 'numeric',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        } catch {
            return dateString
        }
    }

    return (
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

            {/* Sección de Información de Tarjeta Habiente */}
            <Card className='mb-5'>
                <CardHeader title='Información de Tarjeta habiente' />
                <CardContent>
                    <Grid container spacing={4}>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                fullWidth
                                disabled
                                label='Tarjeta'
                                value={tarjetaInfo.tarjetaid}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                fullWidth
                                disabled
                                label='Nombre'
                                value={tarjetaInfo.nombre}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                fullWidth
                                disabled
                                label='Balance'
                                value={`RD$${tarjetaInfo.balance.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                fullWidth
                                disabled
                                label='Fecha de Emisión'
                                value={formatDate(tarjetaInfo.fecha_emision)}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                fullWidth
                                disabled
                                label='Tipo de Tarjeta'
                                value={tarjetaInfo.tipo_tarjeta || ''}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                fullWidth
                                disabled
                                label='Status'
                                value={tarjetaInfo.status}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Button
                                variant='contained'
                                size='large'
                                startIcon={<i className='tabler-key text-[20px]' />}
                                onClick={handleNuevoPIN}
                                fullWidth
                            >
                                Nuevo PIN
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Sección de Movimientos */}
            <Card>
                <CardHeader title={title} />
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            <Typography className='hidden sm:block'>Mostrar</Typography>
                            <CustomTextField
                                select
                                value={table.getState().pagination.pageSize}
                                onChange={e => table.setPageSize(Number(e.target.value))}
                                className='is-[70px]'
                            >
                                <MenuItem value={10}>10</MenuItem>
                                <MenuItem value={25}>25</MenuItem>
                                <MenuItem value={50}>50</MenuItem>
                                <MenuItem value={100}>100</MenuItem>
                            </CustomTextField>
                        </div>
                    </div>
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                        {tipoMovimiento == 'Movimientos' && (
                            <CustomTextField
                                select
                                value={filtroFecha}
                                onChange={(e) => setFiltroFecha(e.target.value)}
                                className='is-[180px]'
                            >
                                <MenuItem value='30'>Últimos 30 días</MenuItem>
                                <MenuItem value='60'>Últimos 60 días</MenuItem>
                                <MenuItem value='90'>Últimos 90 días</MenuItem>
                            </CustomTextField>)}
                        <CustomTextField
                            select
                            value={tipoMovimiento}
                            onChange={(e) => setTipoMovimiento(e.target.value)}
                            className='is-[180px]'
                        >
                            <MenuItem value='Movimientos'>Movimientos</MenuItem>
                            <MenuItem value='Recarga'>Recarga</MenuItem>
                            <MenuItem value='Consumo'>Consumo</MenuItem>
                        </CustomTextField>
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
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        {isLoading ? (
                            <tbody>
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        <CircularProgress disableShrink />
                                    </td>
                                </tr>
                            </tbody>
                        ) : data.length === 0 ? (
                            <tbody>
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        No hay datos disponibles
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
                    component={() => <TablePaginationComponent table={table} />}
                    count={table.getFilteredRowModel().rows.length}
                    rowsPerPage={table.getState().pagination.pageSize}
                    page={table.getState().pagination.pageIndex}
                    onPageChange={(_, page) => {
                        table.setPageIndex(page)
                    }}
                    onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
                />
            </Card>

            {/* Diálogo de Cambio de PIN */}
            <Dialog open={openPinDialog} onClose={handleClosePinDialog} maxWidth='sm' fullWidth>
                <DialogTitle>
                    Cambiar PIN
                    <IconButton
                        onClick={handleClosePinDialog}
                        sx={{ position: 'absolute', right: 8, top: 8 }}
                    >
                        <i className='tabler-x' />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={3} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <CustomTextField
                                fullWidth
                                type='password'
                                label='PIN Actual'
                                value={pinForm.pinActual}
                                onChange={(e) => setPinForm({ ...pinForm, pinActual: e.target.value })}
                                error={!!pinErrors.pinActual}
                                helperText={pinErrors.pinActual}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <CustomTextField
                                fullWidth
                                type='password'
                                label='Nuevo PIN'
                                value={pinForm.nuevoPIN}
                                onChange={(e) => setPinForm({ ...pinForm, nuevoPIN: e.target.value })}
                                error={!!pinErrors.nuevoPIN}
                                helperText={pinErrors.nuevoPIN}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <CustomTextField
                                fullWidth
                                type='password'
                                label='Confirmar PIN'
                                value={pinForm.confirmarPIN}
                                onChange={(e) => setPinForm({ ...pinForm, confirmarPIN: e.target.value })}
                                error={!!pinErrors.confirmarPIN}
                                helperText={pinErrors.confirmarPIN}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 3 }}>
                    <Button onClick={handleOlvidoPIN} color='info' variant='text'>
                        Olvidé mi PIN
                    </Button>
                    <div>
                        <Button onClick={handleClosePinDialog} color='secondary' sx={{ mr: 2 }}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleGuardarPIN}
                            variant='contained'
                            disabled={isLoading}
                        >
                            {isLoading ? <CircularProgress size={24} /> : 'Guardar'}
                        </Button>
                    </div>
                </DialogActions>
            </Dialog>
        </div>
    )
}

export default TarjetaHabienteTable
