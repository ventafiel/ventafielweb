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
import SupervisionDetailByMonth from './SupervisionDetailByMonth'
import CustomSelectVendedoresVF from '../../CustomSelectVendedoresVF'
import { MagyNetApi } from '@/libs/ApiConfi'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type SupervisionDataType = {
    id?: number
    titulo: string
    enero: number | string
    febrero: number | string
    marzo: number | string
    abril: number | string
    mayo: number | string
    junio: number | string
    julio: number | string
    agosto: number | string
    septiembre: number | string
    octubre: number | string
    noviembre: number | string
    diciembre: number | string
    total: number | string
    action?: string
}

type ApiResponseType = {
    Id: number
    Titulo: string
    Salesperson: string | null
    imageUrl: string | null
    SalesCode: number
    january: number
    february: number
    march: number
    april: number
    may: number
    june: number
    july: number
    august: number
    september: number
    october: number
    november: number
    december: number
    Totals: number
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

const columnHelper = createColumnHelper<SupervisionDataType>()

const SupervisionTable = () => {
    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState('')
    const [data, setData] = useState<SupervisionDataType[]>([])
    const [loading, setLoading] = useState(true)
    const [UserID, setUserID] = useState<number>(0)

    const [openDetails, setOpenDetails] = useState<boolean>(false)
    const [selectedMonth, setSelectedMonth] = useState<number>(0)
    const [selectedDetail, setSelectedDetail] = useState<string>('')

    const valor = JSON.parse(localStorage.getItem('Values')!)

    const [selectedSellerId, setSelectedSellerId] = useState<string>(
        (() => {
            try {
                const v = JSON.parse(localStorage.getItem('Values')!)

                return String(v && String(v.sellerId).length === 1 ? `0${v.sellerId}` : v.sellerId)
            } catch (e) {
                return ''
            }
        })()
    )

    // Estado para el año seleccionado
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState<number>(currentYear);


    useEffect(() => {
        GetUserIDBySeller(valor.sellerId).then(userId => {
            setUserID(userId)
        })
    }, [])

    const fetchSupervisionData = async () => {
        try {
            setLoading(true)
            const token = await getToken()

            const response = await fetch(

                // `https://apicloud.magycorp.com:48028/api/deals/GetSalesSupervisorVenta?CompanyId=TB&year=${selectedYear}&month=0&deparmentId=0&SalesCode=${selectedSellerId}&currentUserId=${UserID}&CompanySelected=TB`,

                `${MagyNetApi}/deals/GetSalesSupervisorVenta?CompanyId=TB&year=${selectedYear}&month=0&deparmentId=0&SalesCode=${selectedSellerId}&currentUserId=${UserID}&CompanySelected=TB`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            )

            if (!response.ok) {
                throw new Error('Failed to fetch data')
            }

            const apiData: ApiResponseType[] = await response.json()

            const transformedData: SupervisionDataType[] = apiData.map(item => ({
                id: item.Id,
                titulo: item.Titulo,
                enero: item.january || '',
                febrero: item.february || '',
                marzo: item.march || '',
                abril: item.april || '',
                mayo: item.may || '',
                junio: item.june || '',
                julio: item.july || '',
                agosto: item.august || '',
                septiembre: item.september || '',
                octubre: item.october || '',
                noviembre: item.november || '',
                diciembre: item.december || '',
                total: item.Totals || ''
            }))

            setData(transformedData)
        } catch (error) {
            setData([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (UserID !== 0) {
            fetchSupervisionData()
        }
    }, [selectedSellerId, UserID, selectedYear])

    const handleSupervisionDetail = (month: number, detail: string) => {
        setSelectedMonth(month)
        setSelectedDetail(detail)
        setOpenDetails(true)
    }

    const handleSellerSelected = (selectedSellerId: string) => {
        setSelectedSellerId(selectedSellerId);
    }

    const columns = useMemo<ColumnDef<SupervisionDataType, any>[]>(
        () => [
            columnHelper.accessor('titulo', {
                header: 'Título',
                cell: ({ row }) => (
                   
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.titulo}
                    </Typography>
                )
            }),
            columnHelper.accessor('enero', {
                header: 'Enero',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(1, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.enero || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.enero || '-')} 
                    </Typography>
                )
            }),
            columnHelper.accessor('febrero', {
                header: 'Febrero',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(2, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.febrero || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.febrero || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('marzo', {
                header: 'Marzo',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(3, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.marzo || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.marzo || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('abril', {
                header: 'Abril',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(4, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.abril || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.abril || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('mayo', {
                header: 'Mayo',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(5, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.mayo || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.mayo || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('junio', {
                header: 'Junio',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(6, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.junio || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.junio || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('julio', {
                header: 'Julio',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(7, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.julio || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.julio || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('agosto', {
                header: 'Agosto',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(8, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.agosto || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.agosto || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('septiembre', {
                header: 'Septiembre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(9, row.original.titulo)}>
                        {row.original.id === 9 && ( row.original.septiembre || '0') + ' %'}
                        {row.original.id !== 9 && (row.original.septiembre || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('octubre', {
                header: 'Octubre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(10, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.octubre || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.octubre || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('noviembre', {
                header: 'Noviembre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(11, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.noviembre || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.noviembre || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('diciembre', {
                header: 'Diciembre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(12, row.original.titulo)}>
                        {row.original.id === 9 && ((row.original.diciembre || '0') + ' %')}
                        {row.original.id !== 9 && (row.original.diciembre || '-')}
                    </Typography>
                )
            }),
            columnHelper.accessor('total', {
                header: 'Total',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.total || '-'}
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

    return (
        <div>
            <SupervisionDetailByMonth
                open={openDetails}
                onClose={() => setOpenDetails(false)}
                month={selectedMonth}
                detail={selectedDetail}
                year={selectedYear}
                salesCode={selectedSellerId}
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
                            {/* Filtro de año */}
                            <CustomTextField
                                select
                                value={selectedYear}
                                onChange={e => setSelectedYear(Number(e.target.value))}
                                className='is-[100px]'
                                disabled={loading}
                            >
                              <MenuItem key={0} value={0}>{'Todos'}</MenuItem>
                                {Array.from({ length: 6 }, (_, i) => currentYear - i).map(year => (
                                    <MenuItem key={year} value={year}>{year}</MenuItem>
                                ))}
                            </CustomTextField>
                            <CustomSelectVendedoresVF label="" onSellerSelect={handleSellerSelected} />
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

export default SupervisionTable
