'use client'

// React Imports
import { useState, useEffect, useMemo, useCallback } from 'react'

// Next Imports
import { useParams } from 'next/navigation'

// MUI Imports
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Badge from '@mui/material/Badge'
import type { TextFieldProps } from '@mui/material/TextField'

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

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores';

// API Imports
import { GetAllAgendaDetails, GetCalendarList } from '@/libs/CRMApi/CalendarRequestApi.js'

// Util Imports
import { TraduccionPages } from '@/utils/TraduccionPages'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type CitasDataType = {
    id: number
    name: string
    photo: string
    January: number
    February: number
    March: number
    April: number
    May: number
    June: number
    July: number
    August: number
    September: number
    October: number
    November: number
    December: number
    Total: number
}

type AgendaDetailType = {
    id?: number
    no?: number
    title?: string
    description?: string
    prospect?: string
    startDate?: string
    endDate?: string
    amount?: number
    sellerName?: string
    sellerImage?: string
    [key: string]: any
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({ itemRank })

    return itemRank.passed
}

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
    const [value, setValue] = useState(initialValue)

    useEffect(() => {
        setValue(initialValue)
    }, [initialValue])

    useEffect(() => {
        const timeout = setTimeout(() => {
            onChange(value)
        }, debounce)

        return () => clearTimeout(timeout)
    }, [value, onChange, debounce])

    return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const columnHelper = createColumnHelper<CitasDataType>()

const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

const Citas = () => {
    // Hooks
    const params = useParams()
    const translations = TraduccionPages(params)

    // States
    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState('')
    const [data, setData] = useState<CitasDataType[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
    const [openDetails, setOpenDetails] = useState(false)
    const [selectedMonth, setSelectedMonth] = useState<number>(0)
    const [selectedSellerId, setSelectedSellerId] = useState<number>(0)
    const [detailsLoading, setDetailsLoading] = useState(false)
    const [detailsError, setDetailsError] = useState('')
    const [detailsData, setDetailsData] = useState<AgendaDetailType[]>([])

    const userValues = JSON.parse(localStorage.getItem('Values') || '{}')
    const departmentId = Number(userValues.deparmentId ?? userValues.departmentId ?? 32)
    const currentUserId = Number(userValues.usuarioid ?? 1335)
    const companySelected = String(userValues.companycode ?? 'TB')

    const [outSelectedSellerId, setOutSelectedSellerId] = useState<string>(
        (() => {
            try {
                const v = JSON.parse(localStorage.getItem('Values')!)

                return String(v && String(v.sellerId).length === 1 ? `0${v.sellerId}` : v.sellerId)
            } catch (e) {
                return ''
            }
        })()
    )


    const normalizeCalendarRows = (rows: any[]): CitasDataType[] => {
        return rows.map((item: any, index: number) => ({
            id: Number(item.IdEmployee ?? item.id ?? item.ID ?? index),
            name: String(item.NameEmployee ?? item.name ?? item.Name ?? ''),
            photo: String(item.PhotoEmployee ?? item.photo ?? item.Photo ?? ''),
            January: Number(item.January ?? 0),
            February: Number(item.February ?? 0),
            March: Number(item.March ?? 0),
            April: Number(item.April ?? 0),
            May: Number(item.May ?? 0),
            June: Number(item.June ?? 0),
            July: Number(item.July ?? 0),
            August: Number(item.August ?? 0),
            September: Number(item.September ?? 0),
            October: Number(item.October ?? 0),
            November: Number(item.November ?? 0),
            December: Number(item.December ?? 0),
            Total: Number(item.Totals ?? item.Total ?? 0)
        }))
    }

    useEffect(() => {
        const loadCalendar = async () => {
            setLoading(true)

            try {
                const result = await GetCalendarList({
                    year: selectedYear,
                    sellerId: outSelectedSellerId,
                    currentUserId: 1335,
                    companySelected: 'TB'
                })

                const rows = Array.isArray(result) ? result : result?.data ?? result?.result ?? []

                setData(normalizeCalendarRows(rows))
            } catch (error) {
                console.error('Error loading calendar data', error)
                setData([])
            } finally {
                setLoading(false)
            }
        }

        loadCalendar()
    }, [selectedYear, outSelectedSellerId])

    const normalizeAgendaDetails = (rows: any[]): AgendaDetailType[] => {
        return rows.map((item: any, index: number) => ({
            id: Number(item.id ?? item.ID ?? item.AgendaID ?? item.AppoimentId ?? index),
            no: Number(item.No ?? item.no ?? item.AppoimentId ?? item.ID ?? index + 1),
            title: String(item.title ?? item.Title ?? item.AppoimentTitle ?? item.Content ?? item.Subject ?? ''),
            description: String(item.description ?? item.Description ?? ''),
            prospect: String(item.prospect ?? item.Prospect ?? item.ContactName ?? ''),
            startDate: String(item.startDate ?? item.StartDate ?? item.StarDate ?? item.DateTime ?? ''),
            endDate: String(item.endDate ?? item.EndDate ?? ''),
            amount: Number(item.amount ?? item.Amount ?? item.Monto ?? item.Montos ?? item.Total ?? 0),
            sellerName: String(item.sellerName ?? item.SellerName ?? item.CreatorName ?? ''),
            sellerImage: String(item.sellerImage ?? item.SellerImage ?? item.CreatorImage ?? ''),
            ...item
        }))
    }

    const formatDate = (value?: string) => {
        if (!value) return '-'

        const date = new Date(value)

        if (Number.isNaN(date.getTime())) return '-'

        return date.toLocaleDateString('es-DO')
    }

    const selectedSeller = useMemo(() => data.find(item => item.id === selectedSellerId), [data, selectedSellerId])

    const detailsAmountTotal = useMemo(
        () => detailsData.reduce((acc, item) => acc + Number(item.amount ?? 0), 0),
        [detailsData]
    )

    const handleOpenDetails = useCallback(async (month: number, sellerId: number) => {
        setSelectedMonth(month)
        setSelectedSellerId(sellerId)
        setOpenDetails(true)

        setDetailsLoading(true)
        setDetailsError('')
        setDetailsData([])

        try {
            const result = await GetAllAgendaDetails({
                year: selectedYear,
                month,
                departmentId,
                idEmployee: sellerId,
                currentUserId,
                companySelected
            })

            const rows = Array.isArray(result) ? result : result?.data ?? result?.result ?? []

            setDetailsData(normalizeAgendaDetails(rows))
        } catch (error) {
            console.error('Error loading agenda details', error)
            setDetailsError('No se pudo cargar el detalle de agenda')
        } finally {
            setDetailsLoading(false)
        }
    }, [selectedYear, departmentId, currentUserId, companySelected])

    const columns = useMemo<ColumnDef<CitasDataType, any>[]>(
        () => [
            columnHelper.accessor('name', {
                header: 'Vendedor',
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        <Badge
                            overlap='circular'
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            variant='dot'
                            color='success'
                            sx={{ '& .MuiBadge-badge': { border: '2px solid white' } }}
                        >
                            <CustomAvatar src={row.original.photo} size={34} />
                        </Badge>
                        <Typography className='font-medium' color='text.primary'>
                            {row.original.name}
                        </Typography>
                    </div>
                )
            }),
            ...['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, index) =>
                columnHelper.accessor(month as any, {
                    header: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][index],
                    cell: ({ getValue, row }) => {
                        const monthValue = Number(getValue() ?? 0)

                        return (
                            <Typography
                                className={monthValue > 0 ? 'text-center cursor-pointer' : 'text-center'}
                                color={monthValue > 0 ? 'primary' : 'text.secondary'}
                                sx={{ textDecoration: monthValue > 0 ? 'underline' : 'none' }}
                                onClick={() => {
                                    if (monthValue > 0) {
                                        handleOpenDetails(index + 1, row.original.id)
                                    }
                                }}
                            >
                                {monthValue > 0 ? monthValue : '-'}
                            </Typography>
                        )
                    }
                })
            ),
            columnHelper.accessor('Total', {
                header: 'TOTAL',
                cell: ({ getValue }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {getValue()}
                    </Typography>
                )
            })
        ],
        [handleOpenDetails]
    )

    const table = useReactTable({
        data,
        columns,
        filterFns: { fuzzy: fuzzyFilter },
        state: { rowSelection, globalFilter },
        initialState: { pagination: { pageSize: 10 } },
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

    const totals = useMemo(() => {
        return data.reduce((acc, row) => {
            acc.January += row.January || 0;
            acc.February += row.February || 0;
            acc.March += row.March || 0;
            acc.April += row.April || 0;
            acc.May += row.May || 0;
            acc.June += row.June || 0;
            acc.July += row.July || 0;
            acc.August += row.August || 0;
            acc.September += row.September || 0;
            acc.October += row.October || 0;
            acc.November += row.November || 0;
            acc.December += row.December || 0;
            acc.Total += row.Total || 0;

            return acc

        }, { January: 0, February: 0, March: 0, April: 0, May: 0, June: 0, July: 0, August: 0, September: 0, October: 0, November: 0, December: 0, Total: 0 })
    }, [data])

    const handleSellerSelected = (selectedSellerId: string) => {
        setOutSelectedSellerId(selectedSellerId);
    }

    return (
        <Card>
            <Dialog
                open={openDetails}
                onClose={() => setOpenDetails(false)}
                maxWidth={false}
                fullWidth
                sx={{
                    '& .MuiDialog-container': {
                        justifyContent: 'flex-end',
                        alignItems: 'stretch'
                    },
                    '& .MuiDialog-paper': {
                        width: 'min(1500px, 98vw)',
                        margin: '16px',
                        maxHeight: 'calc(100vh - 32px)',
                        borderRadius: '10px'
                    }
                }}
            >
                <DialogTitle className='flex items-center justify-between'>
                    <Typography variant='h6'>Detalle de oportunidad por vendedor</Typography>
                    <IconButton size='small' onClick={() => setOpenDetails(false)}>
                        <i className='tabler-x text-lg' />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3 mb-4'>
                        <CustomTextField
                            label='Agente de ventas'
                            value={selectedSeller?.name ?? '-'}
                            InputProps={{ readOnly: true }}
                            fullWidth
                        />
                        <CustomTextField
                            label='Cantidad'
                            value={detailsData.length}
                            InputProps={{ readOnly: true }}
                            fullWidth
                        />
                        <CustomTextField
                            label='Mes'
                            value={monthNames[selectedMonth - 1] ?? '-'}
                            InputProps={{ readOnly: true }}
                            fullWidth
                        />
                        <CustomTextField
                            label='Suma de montos'
                            value={detailsAmountTotal}
                            InputProps={{ readOnly: true }}
                            fullWidth
                        />
                    </div>

                    {detailsLoading ? (
                        <div className='flex justify-center py-8'>
                            <CircularProgress disableShrink size={28} />
                        </div>
                    ) : detailsError ? (
                        <Typography color='error.main'>{detailsError}</Typography>
                    ) : (
                        <div className='overflow-x-auto border rounded'>
                            <table className={tableStyles.table} style={{ tableLayout: 'fixed', fontSize: '12px' }}>
                                <colgroup>
                                    <col style={{ width: '52px' }} />
                                    <col style={{ width: '310px' }} />
                                    <col style={{ width: '380px' }} />
                                    <col style={{ width: '90px' }} />
                                    <col style={{ width: '100px' }} />
                                    <col style={{ width: '100px' }} />
                                    <col style={{ width: '70px' }} />
                                    <col style={{ width: '250px' }} />
                                </colgroup>
                                <thead>
                                    <tr>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>No.</th>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>Titulo</th>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>Descripcion</th>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>Prospecto</th>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>Fecha Inicio</th>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>Fecha Fin</th>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>Monto</th>
                                        <th style={{ fontSize: '12px', padding: '8px 10px' }}>Vendedor</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {detailsData.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className='text-center'>Sin detalles para este mes.</td>
                                        </tr>
                                    ) : (
                                        detailsData.map((item, index) => (
                                            <tr key={`${item.id ?? 'row'}-${index}`}>
                                                <td style={{ padding: '8px 10px' }}>{item.no ?? index + 1}</td>
                                                <td style={{ padding: '8px 10px' }}>
                                                    <div style={{ whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.3 }}>
                                                        {item.title || '-'}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '8px 10px' }}>
                                                    <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.35 }}>
                                                        {item.description || '-'}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '8px 10px' }}>{item.prospect || '-'}</td>
                                                <td style={{ padding: '8px 10px' }}>{formatDate(item.startDate)}</td>
                                                <td style={{ padding: '8px 10px' }}>{formatDate(item.endDate)}</td>
                                                <td style={{ padding: '8px 10px' }}>{Number(item.amount ?? 0) === 0 ? '-' : item.amount}</td>
                                                <td style={{ padding: '8px 10px' }}>
                                                    <div className='flex items-center gap-2'>
                                                        {item.sellerImage ? <CustomAvatar src={item.sellerImage} size={24} /> : null}
                                                        <Typography sx={{ fontSize: '12px' }}>{item.sellerName || '-'}</Typography>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button variant='contained' onClick={() => setOpenDetails(false)}>
                        Cerrar
                    </Button>
                </DialogActions>
            </Dialog>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                <div className='flex items-center gap-4'>
                    <CustomTextField
                        select
                        value={selectedYear}
                        onChange={e => setSelectedYear(Number(e.target.value))}
                        className='is-[100px]'
                    >
                      <MenuItem value={0}>Todos</MenuItem>
                        {Array.from({ length: new Date().getFullYear() - 2020 + 1 }, (_, i) => 2020 + i).reverse().map(year => (
                            <MenuItem key={year} value={year}>{year}</MenuItem>
                        ))}
                    </CustomTextField>
                    <CustomSelectVendedores label="" supervisor={0} onSellerSelect={handleSellerSelected} />
                    <CustomTextField
                        select
                        value={table.getState().pagination.pageSize}
                        onChange={e => table.setPageSize(Number(e.target.value))}
                        className='is-[70px]'
                    >
                        <MenuItem value='10'>10</MenuItem>
                        <MenuItem value='25'>25</MenuItem>
                        <MenuItem value='50'>50</MenuItem>
                    </CustomTextField>
                </div>
                <div className='flex items-center gap-4'>
                    <DebouncedInput
                        value={globalFilter ?? ''}
                        onChange={value => setGlobalFilter(String(value))}
                        placeholder={translations?.Referimiento?.ReferidosTabla?.buscar || 'Buscar'}
                        className='is-[200px]'
                    />
                    <Buttonexport data={data} />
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
                                                    'flex items-center justify-center': header.id !== 'name',
                                                    'cursor-pointer select-none': header.column.getCanSort()
                                                })}
                                                onClick={header.column.getToggleSortingHandler()}
                                            >
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                {{
                                                    asc: <i className='tabler-chevron-up text-xl ml-1' />,
                                                    desc: <i className='tabler-chevron-down text-xl ml-1' />
                                                }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                                            </div>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={14} className='text-center py-6'>
                                    <CircularProgress disableShrink />
                                </td>
                            </tr>
                        ) : (
                            <>
                                {table.getRowModel().rows.map(row => (
                                    <tr key={row.id}>
                                        {row.getVisibleCells().map(cell => (
                                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                                        ))}
                                    </tr>
                                ))}
                                <tr className='font-bold bg-actionHover'>
                                    <td className='pli-4 plb-3'>Total</td>
                                    <td className='text-center'>{totals.January}</td>
                                    <td className='text-center'>{totals.February}</td>
                                    <td className='text-center'>{totals.March}</td>
                                    <td className='text-center'>{totals.April}</td>
                                    <td className='text-center'>{totals.May}</td>
                                    <td className='text-center'>{totals.June}</td>
                                    <td className='text-center'>{totals.July}</td>
                                    <td className='text-center'>{totals.August}</td>
                                    <td className='text-center'>{totals.September}</td>
                                    <td className='text-center'>{totals.October}</td>
                                    <td className='text-center'>{totals.November}</td>
                                    <td className='text-center'>{totals.December}</td>
                                    <td className='text-center'>{totals.Total}</td>
                                </tr>
                            </>
                        )}
                    </tbody>
                </table>
            </div>
            <TablePagination
                component={() => <TablePaginationComponent table={table} />}
                count={table.getFilteredRowModel().rows.length}
                rowsPerPage={table.getState().pagination.pageSize}
                page={table.getState().pagination.pageIndex}
                onPageChange={(_, page) => table.setPageIndex(page)}
            />
        </Card>
    )
}

export default Citas
