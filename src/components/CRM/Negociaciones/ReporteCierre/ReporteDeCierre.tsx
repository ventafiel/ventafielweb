'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'

import TablePagination from '@mui/material/TablePagination'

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

import Chip from '@mui/material/Chip'

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests'
import CustomSelectVendedoresVF from '../../CustomSelectVendedoresVF'
import CustomAvatar from '@/@core/components/mui/Avatar'
import ReporteCierreDetails from './ReporteCierreDetails'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}
type ReportDto = {
    SalesPersonId: number;
    SalesPersonPhoto: string;
    SalesPersonName: string;
    InitialDate: string;
    FinalDate: string;
    LastUpdatedAT: string;
    SellerPersonId: number;
    DealsId: number;
    January: string;
    February: string;
    March: string;
    April: string;
    May: string;
    June: string;
    July: string;
    August: string;
    September: string;
    October: string;
    November: string;
    December: string;
    Total: string;
    PhaseId: number;
    NavSalesPerson: boolean;
    IsActive: boolean;
};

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

const columnHelper = createColumnHelper<ReportDto>()

const ReporteDeCierre = () => {
    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState('')
    const [data, setData] = useState<ReportDto[]>([])
    const [loading, setLoading] = useState(true)
    const [UserID, setUserID] = useState<number>(0)
    const [selectedSellerId, setSelectedSellerId] = useState<string>('')
    const [selectedPhaseId, setSelectedPhaseId] = useState<string>('0')
    const [selectedStatus, setSelectedStatus] = useState<number | null>(null)
    const [selectedTipo, setSelectedTipo] = useState<string>('')

    /// Estado para el filtro de año, inicializado con el año actual
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())

    const [selectedSellerDetail, setSelectedSellerDetail] = useState<number>(0)

    const [open, setOpen] = useState(false)
    const [month, setMonth] = useState<number>(0)

    const valor = JSON.parse(localStorage.getItem('Values')!)

    const handleSellerSelected = (selectedSellerId: string) => {
        setSelectedSellerId(selectedSellerId);
    }

    useEffect(() => {
        GetUserIDBySeller(valor.sellerId).then(userId => {
            setUserID(userId)
        })
    }, [])

    useEffect(() => {
        if (UserID !== 0) {
            fetchSupervisionData()
        }
    }, [UserID])

    const fetchSupervisionData = async () => {
        setLoading(true)
        const token = await getToken()

        const response = await fetch(

  
            `https://apicloud.magycorp.com:48028/api/deals/DealReportByAgentOrSellers?Year=${selectedYear}&CompanySelected=TB&CompanyID=TB&seller=true&BySeller=true&stage=1&close=true&ProductId=NaN&salesPersonId=${selectedSellerId == '0' ? NaN : selectedSellerId}&PhaseID=${selectedPhaseId}&ServiceRequestOption=A&currentUserId=${UserID}&StatusFilter=${selectedStatus ?? ''}&Tipo=${selectedTipo}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        )

        const data = await response.json()

        setData(data)
        setLoading(false)
    }


    /// Refetch de datos cuando cambia el vendedor, fase, año o estado
    useEffect(() => {
        fetchSupervisionData()
    }, [selectedSellerId, selectedPhaseId, selectedYear, selectedStatus, selectedTipo])

    /// Reset del filtro de estado cuando cambian los filtros principales
    useEffect(() => {
        setSelectedStatus(null)
        setSelectedTipo('')
    }, [selectedYear, selectedSellerId, selectedPhaseId])

    const getAvatar = (params: Pick<any, 'avatar'>) => {
        const { avatar } = params

        return <CustomAvatar src={avatar} size={34} />
    }

    const handleOpen = (e: number) => {
        setMonth(e)
        setOpen(true)
    }

    const columns = useMemo<ColumnDef<ReportDto, any>[]>(
        () => [
            columnHelper.accessor('SalesPersonName', {
                header: 'Vendedor',
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        {getAvatar({ avatar: row.original.SalesPersonPhoto })}
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.SalesPersonName}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('IsActive', {
                header: 'Estado',
                cell: ({ row }) => (
                    <Chip
                        label={row.original.IsActive ? 'Activo' : 'Inactivo'}
                        color={row.original.IsActive ? 'success' : 'error'}
                        size='small'
                        variant='tonal'
                    />
                )
            }),
            columnHelper.accessor('January', {
                header: 'Enero',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(1); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.January.replace(/,/g, '')) > 0 ? row.original.January : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('February', {
                header: 'Febrero',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(2); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.February.replace(/,/g, '')) > 0 ? row.original.February : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('March', {
                header: 'Marzo',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(3); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.March.replace(/,/g, '')) > 0 ? row.original.March : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('April', {
                header: 'Abril',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(4); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.April.replace(/,/g, '')) > 0 ? row.original.April : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('May', {
                header: 'Mayo',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(5); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.May.replace(/,/g, '')) > 0 ? row.original.May : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('June', {
                header: 'Junio',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(6); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.June.replace(/,/g, '')) > 0 ? row.original.June : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('July', {
                header: 'Julio',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(7); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.July.replace(/,/g, '')) > 0 ? row.original.July : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('August', {
                header: 'Agosto',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(8); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.August.replace(/,/g, '')) > 0 ? row.original.August : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('September', {
                header: 'Septiembre',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(9); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.September.replace(/,/g, '')) > 0 ? row.original.September : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('October', {
                header: 'Octubre',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(10); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.October.replace(/,/g, '')) > 0 ? row.original.October : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('November', {
                header: 'Noviembre',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(11); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.November.replace(/,/g, '')) > 0 ? row.original.November : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('December', {
                header: 'Diciembre',
                cell: ({ row }) => (
                    <Typography className='font-small text-center cursor-pointer' color='primary' onClick={() => { handleOpen(12); setSelectedSellerDetail(row.original.SalesPersonId) }}>
                        {parseFloat(row.original.December.replace(/,/g, '')) > 0 ? row.original.December : '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('Total', {
                header: 'Total',
                cell: ({ row }) => (
                    <Typography className='font-small text-center' color='text.primary'>
                        {parseFloat(row.original.Total.replace(/,/g, '')) > 0 ? row.original.Total : '-'}
                    </Typography>
                )
            })
        ],
        []
    )

    const totals = useMemo(() => {
        const monthKeys = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December', 'Total'
        ] as const

        const acc: Record<typeof monthKeys[number], number> = {
            January: 0, February: 0, March: 0, April: 0, May: 0, June: 0,
            July: 0, August: 0, September: 0, October: 0, November: 0, December: 0, Total: 0
        }

        data.forEach(row => {
            monthKeys.forEach(key => {
                const raw = String(row[key] ?? '0')

                acc[key] += parseFloat(raw.replace(/,/g, '')) || 0
            })
        })

        return acc
    }, [data])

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

    return (
        <div>
            <ReporteCierreDetails
                open={open}
                onClose={() => setOpen(false)}
                month={month}
                phaseId={Number(selectedPhaseId)}
                sellerId={selectedSellerDetail}
            />
            <Card>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            <DebouncedInput
                                value={globalFilter ?? ''}
                                onChange={value => setGlobalFilter(String(value))}
                                placeholder="Buscar"
                                className='is-[180px]'
                                disabled={loading}
                            />
                            <CustomSelectVendedoresVF label="" onSellerSelect={handleSellerSelected} />
                            <CustomTextField
                                select
                                value={selectedPhaseId}
                                onChange={e => setSelectedPhaseId(e.target.value)}
                                className='is-[150px]'
                                disabled={loading}
                            >
                                <MenuItem value='0'>Todas</MenuItem>
                                <MenuItem value='1'>Nueva</MenuItem>
                                <MenuItem value='2'>Presentación</MenuItem>
                                <MenuItem value='3'>Cotización</MenuItem>
                                <MenuItem value='5'>En el cliente</MenuItem>
                                <MenuItem value='6'>Ganadas</MenuItem>
                                <MenuItem value='8'>Perdida</MenuItem>

                            </CustomTextField>
                            <CustomTextField
                                select
                                value={selectedTipo}
                                onChange={e => setSelectedTipo(e.target.value)}
                                className='is-[180px]'
                                SelectProps={{ displayEmpty: true }}
                            >
                                <MenuItem value=''>Todos</MenuItem>
                                <MenuItem value='P'>Prospecto</MenuItem>
                                <MenuItem value='C'>Cliente</MenuItem>
                            </CustomTextField>
                            <CustomTextField
                                select
                                value={selectedStatus === null ? '' : String(selectedStatus)}
                                onChange={e => setSelectedStatus(e.target.value === '' ? null : Number(e.target.value))}
                                className='is-[130px]'
                                disabled={loading}
                                SelectProps={{ displayEmpty: true }}
                            >
                                <MenuItem value=''>Todos</MenuItem>
                                <MenuItem value='1'>Activos</MenuItem>
                                <MenuItem value='0'>Inactivos</MenuItem>
                            </CustomTextField>
                            <CustomTextField
                                select
                                value={table.getState().pagination.pageSize}
                                onChange={e => table.setPageSize(Number(e.target.value))}
                                className='is-[70px]'
                                disabled={loading}
                            >
                                <MenuItem value='10'>10</MenuItem>
                                <MenuItem value='25'>25</MenuItem>
                                <MenuItem value='50'>50</MenuItem>
                            </CustomTextField>
                        </div>
                    </div>
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                        {/* /// Selector de año: genera opciones desde 2020 hasta el año actual en orden descendente */}
                        <CustomTextField
                            select
                            value={selectedYear}
                            onChange={e => setSelectedYear(Number(e.target.value))}
                            className='is-[100px]'
                            disabled={loading}
                        >
                            {Array.from({ length: new Date().getFullYear() - 2020 + 1 }, (_, i) => 2020 + i).reverse().map(year => (
                                <MenuItem key={year} value={year}>{year}</MenuItem>
                            ))}
                        </CustomTextField>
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
                        {loading ? (
                            <tbody>
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        Cargando...
                                    </td>
                                </tr>
                            </tbody>
                        ) : table.getFilteredRowModel().rows.length === 0 ? (
                            <tbody>
                                <tr>
                                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                                        No data available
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

                                <tr className='font-bold bg-actionHover'>
                                    <td className='pli-4 plb-3'>Total</td>
                                    <td></td>
                                    {(['January','February','March','April','May','June','July','August','September','October','November','December','Total'] as const).map(k => {
                                        const val = totals[k]

                                        const display = val > 0
                                            ? val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                            : '-'

                                        return <td key={k} className='text-center'>{display}</td>
                                    })}
                                </tr>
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
        </div>
    )
}

export default ReporteDeCierre
