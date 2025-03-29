'use client'
import Typography from '@mui/material/Typography'
import { Grid, CircularProgress } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { EventoTarjeta } from '@/types/apps/LineaDeCredito/Cliente/Tarjeta'

// React Imports
import { useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'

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

import tableStyles from '@core/styles/table.module.css'
import { ReporteAuditoriaTarjetaEstado } from '@/libs/CreditcLine/Cliente/Tarjeta'
import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'


declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = EventoTarjeta & {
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


type Prop = {
    open: boolean
    onClose: () => void
    tarjetaId: string
}

const DialogAuditoriaEstado = ({ open, onClose, tarjetaId }: Prop) => {
    const [rowSelection, setRowSelection] = useState({})
    const params = useParams()
    const [data, setData] = useState<EventoTarjeta[]>([]);
    const [isLoading, setIsLoading] = useState<Boolean>(false)
    const [month, setMonth] = useState(1)
    const [year, setYear] = useState(new Date().getFullYear())

    const handleClose = () => {
        onClose()
    }

    const getData = async () => {
        try {
            setIsLoading(true);

            const res = await ReporteAuditoriaTarjetaEstado({
                tarjetaid: tarjetaId,
                mes: month,
                year: year
            })

            setData(res as EventoTarjeta[])

            setIsLoading(false);


        } catch (error) {
            setData([]);
            setIsLoading(false);
        }


    }

    useEffect(() => {
        if (tarjetaId) {
            getData()
        }
    }, [tarjetaId])

    const [globalFilter, setGlobalFilter] = useState('')

    const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
        () => [
            columnHelper.accessor('evento', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.Auditoria.evento).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.id}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tarjeta', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.Auditoria.tarjeta).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tarjeta}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('fecha', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.Auditoria.fecha).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {String(row.original.fecha).split('T')[0]}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('usuario', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.Auditoria.usuario).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.usuario}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('evento', {
                header: String(TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.Auditoria.evento).toUpperCase(),
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.evento}
                            </Typography>
                        </div>
                    </div>
                )
            }),
        ],
        []
    )

    const table = useReactTable({
        data: data as EventoTarjeta[],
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
            <Dialog
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                open={open}
                maxWidth='md'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        maxHeight: 'calc(100% - 30px)'
                    }
                }}
            >
                <DialogTitle
                    id='customized-dialog-title'
                    sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
                >
                    <Typography variant='h3' component='span'>
                        {TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.dialogs.EventosTarjeta}
                    </Typography>

                    <DialogCloseButton
                        onClick={handleClose}
                        disableRipple
                        sx={{ position: 'absolute', top: '8px', right: '8px' }}
                    >
                        <i className='tabler-x' />
                    </DialogCloseButton>
                </DialogTitle>

                <DialogContent>
                    <CardContent className='flex justify-center flex-col '>
                        <Grid container spacing={2}>
                            <Grid item xs={3} sm={3} md={3}>
                                <MonthSelector2
                                    language={String(params.lang)}
                                    onMonthChange={
                                        (e) => {
                                            setMonth(e)
                                        }} />
                            </Grid>
                            <Grid item xs={3} sm={63} md={3}>
                                <YearSelector2 onYearChange={(e) => {
                                    setYear(e)
                                }} />
                            </Grid>
                        </Grid>
                    </CardContent>
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
                        <Grid item xs={12} sm={12} md={12}>
                            <Card sx={{ width: '100%' }}>
                                <div style={{ maxHeight: '400px', overflowY: 'auto' }}> {/* Scroll vertical */}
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
                                                        .rows/*.slice(0, table.getState().pagination.pageSize)*/ // Elimina esto para mostrar todos los registros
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
                                </div>
                            </Card>
                        </Grid>
                    </CardContent>
                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                        <Button onClick={getData} variant='tonal' color='primary'>
                            {TraduccionPages(params)!.CreditLine.Cliente.Tarjetas.opciones.Consultar}
                        </Button>
                        <Button onClick={handleClose} variant='tonal' color='secondary'>
                            {TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Salir}
                        </Button>
                    </Grid>
                </DialogContent>
            </Dialog>
        </>
    )
}

export default DialogAuditoriaEstado;
