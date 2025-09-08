'use client'

import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import { Card, TablePagination } from '@mui/material'
import TablePaginationComponent from '@/components/TablePaginationComponent'


// React Imports
import { useState, useEffect, useMemo } from 'react'

import CardContent from '@mui/material/CardContent'

import MenuItem from '@mui/material/MenuItem'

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


import Buttonexport from '@/components/utils/Buttonexport'


// import type { ThemeColor } from '@core/types'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import OptionMenu from '@/@core/components/option-menu'
import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests'

type SupervisionDetailByMonthProps = {
    open: boolean
    onClose: () => void
    month: number
    detail: string
}

interface SalesSupervision {
    ContactCode: string | null
    CompanyName: string | null
    ContactAddress: string | null
    City: string | null
    DealsId: number
    ImageSeller: string | null
    Negociacion: string | null
    QuantityA: number
    Quantity: number
    Amount: number
    ContactName: string | null
    SupportSellerId: string | null
    ImageSupportSeller: string | null
    SellerName: string | null
    SellerImage: string | null
    CustomerServiceName: string | null
    CustomerServiceImage: string | null
    NameDeals: string | null
    Description: string | null
    ContacName: string | null
    Stage: string | null
    PhaseId: number
    CreatedAt: string
}

const columnHelper = createColumnHelper<SalesSupervision>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const ReporteCierreDetails = ({ open, onClose, month, detail }: SupervisionDetailByMonthProps) => {
    const [data, setData] = useState<SalesSupervision[]>([])
    const [loading, setLoading] = useState(false)
    const [globalFilter, setGlobalFilter] = useState('')
    const [rowSelection, setRowSelection] = useState({})
    const [chartData, setChartData] = useState<number[]>([])
    const [UserID, setUserID] = useState<number>(0)

    const valor = JSON.parse(localStorage.getItem('Values')!)

    const handleClose = () => {
        onClose()
    }

    const getUserId = () => {
        GetUserIDBySeller(valor.sellerId).then(userId => {
            setUserID(userId)
        })
    }

    useEffect(() => {
        if (UserID !== 0) {
            getUserId()
        }
    }, [UserID])

    const fetchChartData = async () => {
        try {
            const token = await getToken()

            const response = await fetch(
                `https://apicloud.magycorp.com:48028/api/deals/BusinessDetailsChartSuper?CompanyId=TB&year=2025&Deteals=${detail}&month=${month}&Phaseid=0&deparmentId=0&SalesCode=0&currentUserId=${UserID}&CompanySelected=TB`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (response.ok) {
                const result = await response.json()

                if (result && result.length > 0) {
                    const dayData = result[0]
                    const dailyValues = []

                    for (let i = 1; i <= 31; i++) {
                        dailyValues.push(dayData[`day${i}`] || 0)
                    }

                    setChartData(dailyValues)
                } else {
                    setChartData([])
                }
            } else {
                console.error('Error fetching chart data:', response.statusText)
                setChartData([])
            }
        } catch (error) {
            console.error('Error fetching chart data:', error)
            setChartData([])
        }
    }

    const fetchData = async () => {
        setLoading(true)

        try {
            const token = await getToken()

            const response = await fetch(
                `
https://apicloud.magycorp.com:48028/api/deals/DealReportByPhase?companyID=TB&Year=2025&DealsMonth=8&SellerId=33&PhaseID=0&DateFilter=3&Close=true&limit=9999&Page=1&currentUserId=1369&CompanySelected=TB`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (response.ok) {
                const result = await response.json()

                setData(result || [])
            } else {
                console.error('Error fetching data:', response.statusText)
                setData([])
            }

        } catch (error) {
            console.error('Error fetching data:', error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (open && month && detail) {
            fetchData()
            fetchChartData()
        }
    }, [open, month, detail])

    const columns = useMemo<ColumnDef<SupervisionDataType, any>[]>(
        () => [
            columnHelper.accessor('action', {
                header: '',
                cell: ({ }) => (
                    <OptionMenu
                        iconClassName='text-[22px] text-textSecondary'
                        options={[
                            {
                                text: 'Editar',
                                icon: 'tabler-edit text-[22px]',
                                menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: async () => {
                                    }
                                }
                            }
                        ]}
                    />
                ),
                enableSorting: false
            }),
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
                        {row.original.enero || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('febrero', {
                header: 'Febrero',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(2, row.original.titulo)}>
                        {row.original.febrero || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('marzo', {
                header: 'Marzo',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(3, row.original.titulo)}>
                        {row.original.marzo || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('abril', {
                header: 'Abril',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(4, row.original.titulo)}>
                        {row.original.abril || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('mayo', {
                header: 'Mayo',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(5, row.original.titulo)}>
                        {row.original.mayo || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('junio', {
                header: 'Junio',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(6, row.original.titulo)}>
                        {row.original.junio || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('julio', {
                header: 'Julio',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(7, row.original.titulo)}>
                        {row.original.julio || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('agosto', {
                header: 'Agosto',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(8, row.original.titulo)}>
                        {row.original.agosto || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('septiembre', {
                header: 'Septiembre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(1, row.original.titulo)}>
                        {row.original.septiembre || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('octubre', {
                header: 'Octubre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(10, row.original.titulo)}>
                        {row.original.octubre || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('noviembre', {
                header: 'Noviembre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(11, row.original.titulo)}>
                        {row.original.noviembre || '-'}
                    </Typography>
                )
            }),
            columnHelper.accessor('diciembre', {
                header: 'Diciembre',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center cursor-pointer' color='primary' onClick={() => handleSupervisionDetail(12, row.original.titulo)}>
                        {row.original.diciembre || '-'}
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
            <Drawer
                open={open}
                anchor='right'
                variant='temporary'
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400, md: 1000 } } }}
                onClose={handleClose}
            >
                <div className='flex justify-between items-center pli-6 plb-5 border-be'>
                    <Typography variant='h5'>{detail}</Typography>
                    <IconButton size='small' onClick={handleClose}>
                        <i className='tabler-x text-2xl text-textPrimary' />
                    </IconButton>
                </div>
                <div>
                    <Card>
                        <CardContent>
                            <ApexLineChart
                                series={[{ data: chartData }]}
                            />
                        </CardContent>
                    </Card>
                </div>
                <div>
                    <Card>
                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                            <div className='flex items-center justify-between gap-4'>
                                <div className='flex items-center gap-2'>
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
            </Drawer>
        </div>
    )
}

export default ReporteCierreDetails
