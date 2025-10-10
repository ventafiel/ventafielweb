'use client'

import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import { Card, TablePagination, Button, Box } from '@mui/material'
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
import ApexLineChart from '../../components/ApexLineChart'
import { GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests'
import CustomAvatar from '@/@core/components/mui/Avatar'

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
    CustomerServiceName: string | null
    CustomerServiceImage: string | null
    NameDeals: string | null
    Description: string | null
    ContacName: string | null
    Stage: string | null
    PhaseId: number
    CreatedAt: string
    StarDate: string | null
    EndDate: string | null
    iterationDescription: string | null
    Date: string | null
    Conclusion: string | null
    ClientName: string | null
    AppoimentId: number | null
    AppoimentTitle: string | null
    ImageCreator: string | null
    CreatorName: string | null
    SellerImage: string | null
    SellerName: string | null
}

const columnHelper = createColumnHelper<SalesSupervision>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const SupervisionDetailByMonth = ({ open, onClose, month, detail }: SupervisionDetailByMonthProps) => {
    const [data, setData] = useState<SalesSupervision[]>([])
    const [loading, setLoading] = useState(false)
    const [globalFilter, setGlobalFilter] = useState('')
    const [rowSelection, setRowSelection] = useState({})
    const [chartData, setChartData] = useState<number[]>([])
    const [UserID, setUserID] = useState<number>(0)
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

    const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
        const { avatar } = params

        return <CustomAvatar src={avatar} size={22} />
    }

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
                `https://apicloud.magycorp.com:48028/api/deals/GetSalesSupervisorDetails?CompanyId=TB&year=2025&Deteals=${detail}&month=${month}&deparmentId=0&SalesCode=0&currentUserId=${UserID}&CompanySelected=TB`,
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

    const toggleRowExpansion = (rowId: string) => {
        const newExpandedRows = new Set(expandedRows)

        if (newExpandedRows.has(rowId)) {
            newExpandedRows.delete(rowId)
        } else {
            newExpandedRows.add(rowId)
        }

        setExpandedRows(newExpandedRows)
    }

    const renderExpandableCell = (text: string | null, rowId: string, maxLength: number = 80) => {
        if (!text) return <Typography>-</Typography>

        const isExpanded = expandedRows.has(rowId)
        const shouldTruncate = text.length > maxLength

        const formatText = (fullText: string, expanded: boolean) => {
            if (expanded) {
                return fullText.split('\n').map((paragraph, index) => (
                    <Typography
                        key={index}
                        sx={{
                            marginBottom: '8px',
                            lineHeight: 1.5,
                            wordBreak: 'break-word',
                            whiteSpace: 'pre-wrap'
                        }}
                    >
                        {paragraph}
                    </Typography>
                ));
            } else {
                const truncated = fullText.substring(0, maxLength);


                return (
                    <Typography sx={{
                        lineHeight: 1.5,
                        wordBreak: 'break-word',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                    }}>
                        {truncated}
                        {shouldTruncate && '...'}
                    </Typography>
                );
            }
        };

        return (
            <Box sx={{
                maxWidth: '300px',
                minWidth: '200px',
                width: '100%'
            }}>
                <Box sx={{
                    maxHeight: isExpanded ? 'none' : '1.5rem',
                    overflow: 'hidden'
                }}>
                    {formatText(text, isExpanded)}
                </Box>
                {shouldTruncate && (
                    <Button
                        size="small"
                        onClick={() => toggleRowExpansion(rowId)}
                        sx={{
                            minWidth: 'auto',
                            padding: '4px 8px',
                            fontSize: '0.75rem',
                            marginTop: '4px',
                            textTransform: 'none'
                        }}
                        endIcon={
                            <i className={isExpanded ? 'tabler-chevron-up' : 'tabler-chevron-down'}
                                style={{ fontSize: '14px' }} />
                        }
                    >
                        {isExpanded ? 'Contraer' : 'Expandir'}
                    </Button>
                )}
            </Box>
        )
    }

    const getColumnsByDetail = (): ColumnDef<SalesSupervision, any>[] => {
        const baseActionColumn = columnHelper.accessor('DealsId', {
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
        })

        switch (detail) {
            case 'Negociaciones':
                return [
                    baseActionColumn,
                    columnHelper.accessor('Negociacion', {
                        header: 'Negociación',
                        cell: ({ row }) => <Typography>{row.original.NameDeals?.replace(/"/g, '') || '-'}</Typography>
                    }),
                    columnHelper.accessor('Description', {
                        header: 'Descripción',
                        cell: ({ row }) => renderExpandableCell(row.original.Description, `neg_desc_${row.original.DealsId || row.index}`)
                    }),
                    columnHelper.accessor('ContactName', {
                        header: 'Contacto',
                        cell: ({ row }) => <Typography>{row.original.ContacName || '-'}</Typography>
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) =>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                    }),
                    columnHelper.accessor('Stage', {
                        header: 'Etapa',
                        cell: ({ row }) => <Typography>{row.original.Stage || '-'}</Typography>
                    }),
                    columnHelper.accessor('Quantity', {
                        header: 'Cantidad',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Quantity || '-'}</Typography>
                    }),
                    columnHelper.accessor('Amount', {
                        header: 'Monto',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Amount || '-'}</Typography>
                    }),
                    columnHelper.accessor('CreatedAt', {
                        header: 'Fecha de Creación',
                        cell: ({ row }) => <>
                            <Typography>{new Date(row.original.CreatedAt).toLocaleDateString() || '-'}</Typography>
                        </>
                    })
                ]

            case 'Prospectos':
                return [
                    baseActionColumn,
                    columnHelper.accessor('ContactCode', {
                        header: 'Código Prospecto',
                        cell: ({ row }) => <Typography>{row.original.ContactCode || '-'}</Typography>
                    }),
                    columnHelper.accessor('CompanyName', {
                        header: 'Empresa',
                        cell: ({ row }) => <Typography>{row.original.CompanyName || '-'}</Typography>
                    }),
                    columnHelper.accessor('ContactAddress', {
                        header: 'Dirección',
                        cell: ({ row }) => <Typography>{row.original.ContactAddress || '-'}</Typography>
                    }),
                    columnHelper.accessor('City', {
                        header: 'Ciudad',
                        cell: ({ row }) => <Typography>{row.original.City || '-'}</Typography>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Creador',
                        cell: ({ row }) => (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                        )
                    })
                ]
            case 'Presentación':
                return [
                    baseActionColumn,
                    columnHelper.accessor('DealsId', {
                        header: 'ID',
                        cell: ({ row }) => <Typography>{row.original.DealsId || '-'}</Typography>
                    }),
                    columnHelper.accessor('Negociacion', {
                        header: 'Negociación',
                        cell: ({ row }) => <Typography>{row.original.Negociacion || '-'}</Typography>
                    }),
                    columnHelper.accessor('Quantity', {
                        header: 'Cantidad',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Quantity || '-'}</Typography>
                    }),
                    columnHelper.accessor('Amount', {
                        header: 'Monto',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Amount || '-'}</Typography>
                    }),
                    columnHelper.accessor('ContactName', {
                        header: 'Contacto',
                        cell: ({ row }) => <Typography>{row.original.ContactName || '-'}</Typography>
                    }),
                    columnHelper.accessor('SupportSellerId', {
                        header: 'Soporte de Venta',
                        cell: ({ row }) => <Typography>{row.original.SupportSellerId || '-'}</Typography>
                    }),
                    columnHelper.accessor('CustomerServiceName', {
                        header: 'Servicio al Cliente',
                        cell: ({ row }) => <Typography>{row.original.CustomerServiceName || '-'}</Typography>
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) =>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                    })
                ]

            case 'Ganadas':
                return [
                    baseActionColumn,
                    columnHelper.accessor('DealsId', {
                        header: 'ID',
                        cell: ({ row }) => <Typography>{row.original.DealsId || '-'}</Typography>
                    }),
                    columnHelper.accessor('Negociacion', {
                        header: 'Negociación',
                        cell: ({ row }) => <Typography>{row.original.Negociacion || '-'}</Typography>
                    }),
                    columnHelper.accessor('Quantity', {
                        header: 'Cantidad',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Quantity || '-'}</Typography>
                    }),
                    columnHelper.accessor('Amount', {
                        header: 'Monto',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Amount || '-'}</Typography>
                    }),
                    columnHelper.accessor('ContactName', {
                        header: 'Contacto',
                        cell: ({ row }) => <Typography>{row.original.ContactName || '-'}</Typography>
                    }),
                    columnHelper.accessor('SupportSellerId', {
                        header: 'Soporte de Venta',
                        cell: ({ row }) => <Typography>{row.original.SupportSellerId || '-'}</Typography>
                    }),
                    columnHelper.accessor('CustomerServiceName', {
                        header: 'Servicio al Cliente',
                        cell: ({ row }) => <Typography>{row.original.CustomerServiceName || '-'}</Typography>
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) =>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                    })
                ]

            case 'Perdidas':
                return [
                    baseActionColumn,
                    columnHelper.accessor('DealsId', {
                        header: 'ID',
                        cell: ({ row }) => <Typography>{row.original.DealsId || '-'}</Typography>
                    }),
                    columnHelper.accessor('Negociacion', {
                        header: 'Negociación',
                        cell: ({ row }) => <Typography>{row.original.Negociacion || '-'}</Typography>
                    }),
                    columnHelper.accessor('Quantity', {
                        header: 'Cantidad',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Quantity || '-'}</Typography>
                    }),
                    columnHelper.accessor('Amount', {
                        header: 'Monto',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Amount || '-'}</Typography>
                    }),
                    columnHelper.accessor('ContactName', {
                        header: 'Contacto',
                        cell: ({ row }) => <Typography>{row.original.ContactName || '-'}</Typography>
                    }),
                    columnHelper.accessor('SupportSellerId', {
                        header: 'Soporte de Venta',
                        cell: ({ row }) => <Typography>{row.original.SupportSellerId || '-'}</Typography>
                    }),
                    columnHelper.accessor('CustomerServiceName', {
                        header: 'Servicio al Cliente',
                        cell: ({ row }) => <Typography>{row.original.CustomerServiceName || '-'}</Typography>
                    })

                ]
            case 'Indice de Cierre':
                return [
                    baseActionColumn,
                    columnHelper.accessor('DealsId', {
                        header: 'ID',
                        cell: ({ row }) => <Typography>{row.original.DealsId || '-'}</Typography>
                    }),
                    columnHelper.accessor('Negociacion', {
                        header: 'Negociación',
                        cell: ({ row }) => <Typography>{row.original.Negociacion || '-'}</Typography>
                    }),
                    columnHelper.accessor('Quantity', {
                        header: 'Cantidad',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Quantity || '-'}</Typography>
                    }),
                    columnHelper.accessor('Amount', {
                        header: 'Monto',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Amount || '-'}</Typography>
                    }),
                    columnHelper.accessor('ContactName', {
                        header: 'Contacto',
                        cell: ({ row }) => <Typography>{row.original.ContactName || '-'}</Typography>
                    }),
                    columnHelper.accessor('SupportSellerId', {
                        header: 'Soporte de Venta',
                        cell: ({ row }) => <Typography>{row.original.SupportSellerId || '-'}</Typography>
                    }),
                    columnHelper.accessor('CustomerServiceName', {
                        header: 'Servicio al Cliente',
                        cell: ({ row }) => <Typography>{row.original.CustomerServiceName || '-'}</Typography>
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) =>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                    })
                ]

            case 'Cotizaciones':
                return [
                    baseActionColumn,
                    columnHelper.accessor('DealsId', {
                        header: 'ID',
                        cell: ({ row }) => <Typography>{row.original.DealsId || '-'}</Typography>
                    }),
                    columnHelper.accessor('CompanyName', {
                        header: 'Empresa',
                        cell: ({ row }) => <Typography>{row.original.CompanyName || '-'}</Typography>
                    }),
                    columnHelper.accessor('Quantity', {
                        header: 'Cantidad',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Quantity || '-'}</Typography>
                    }),
                    columnHelper.accessor('Amount', {
                        header: 'Monto',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Amount || '-'}</Typography>
                    }),
                    columnHelper.accessor('ContactName', {
                        header: 'Contacto',
                        cell: ({ row }) => <Typography>{row.original.CompanyName || '-'}</Typography>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) => <Typography>{row.original.SellerName || '-'}</Typography>
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    })
                ]

            case 'Llamadas':
                return [
                    baseActionColumn,
                    columnHelper.accessor('Date', {
                        header: 'Fecha',
                        cell: ({ row }) => <Typography>{new Date(row.original.Date || '').toLocaleDateString() || '-'}</Typography>
                    }),
                    columnHelper.accessor('Date', {
                        header: 'Hora',
                        cell: ({ row }) => {
                            const date = new Date(row.original.Date || '')
                            const hours = date.getHours().toString().padStart(2, '0')
                            const minutes = date.getMinutes().toString().padStart(2, '0')

                            return <Typography>{`${hours}:${minutes}` || '-'}</Typography>
                        }
                    }),
                    columnHelper.accessor('iterationDescription', {
                        header: 'Tipo',
                        cell: ({ row }) => <Typography>{row.original.iterationDescription || '-'}</Typography>
                    }),
                    columnHelper.accessor('ClientName', {
                        header: 'Cliente',
                        cell: ({ row }) => <Typography>{row.original.ClientName || '-'}</Typography>
                    }),
                    columnHelper.accessor('Description', {
                        header: 'Descripción',
                        cell: ({ row }) => renderExpandableCell(row.original.Description, `call_desc_${row.original.DealsId || row.index}`)
                    }),
                    columnHelper.accessor('Conclusion', {
                        header: 'Conclusión',
                        cell: ({ row }) => renderExpandableCell(row.original.Conclusion, `call_conc_${row.original.DealsId || row.index}`)
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) =>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                    })
                ]

            case 'Citas':
                return [
                    baseActionColumn,
                    columnHelper.accessor('AppoimentId', {
                        header: 'ID',
                        cell: ({ row }) => <Typography>{row.original.AppoimentId || '-'}</Typography>
                    }),
                    columnHelper.accessor('AppoimentTitle', {
                        header: 'Titulo',
                        cell: ({ row }) => <Typography>{row.original.AppoimentTitle || '-'}</Typography>
                    }),
                    columnHelper.accessor('Description', {
                        header: 'Descripcion',
                        cell: ({ row }) => renderExpandableCell(row.original.Description, `appt_desc_${row.original.AppoimentId || row.index}`)
                    }),
                    columnHelper.accessor('ContactName', {
                        header: 'Prospecto',
                        cell: ({ row }) => <Typography>{row.original.ContactName || '-'}</Typography>
                    }),
                    columnHelper.accessor('StarDate', {
                        header: 'Fecha inicio',
                        cell: ({ row }) => <Typography>{new Date(row.original.StarDate || '').toLocaleDateString() || '-'}</Typography>
                    }),
                    columnHelper.accessor('EndDate', {
                        header: 'Fecha fin',
                        cell: ({ row }) => <Typography>{new Date(row.original.EndDate || '').toLocaleDateString() || '-'}</Typography>
                    }),
                    columnHelper.accessor('Amount', {
                        header: 'Monto',
                        cell: ({ row }) => <Typography className='text-center'>{row.original.Amount || '-'}</Typography>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) =>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    })
                ]

            case 'Visitas':
                return [
                    baseActionColumn,
                    columnHelper.accessor('Date', {
                        header: 'Fecha',
                        cell: ({ row }) => <Typography>{new Date(row.original.Date || '').toLocaleDateString() || '-'}</Typography>
                    }),
                    columnHelper.accessor('Date', {
                        header: 'Hora',
                        cell: ({ row }) => {
                            const date = new Date(row.original.Date || '')
                            const hours = date.getHours().toString().padStart(2, '0')
                            const minutes = date.getMinutes().toString().padStart(2, '0')


                            return <Typography>{`${hours}:${minutes}` || '-'}</Typography>
                        }
                    }),
                    columnHelper.accessor('iterationDescription', {
                        header: 'Tipo',
                        cell: ({ row }) => <Typography>{row.original.iterationDescription || '-'}</Typography>
                    }),
                    columnHelper.accessor('ClientName', {
                        header: 'Cliente',
                        cell: ({ row }) => <Typography>{row.original.ClientName || '-'}</Typography>
                    }),
                    columnHelper.accessor('SellerName', {
                        header: 'Vendedor',
                        cell: ({ row }) =>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getFilterAvatar({ avatar: row.original.ImageSeller || '' })}
                                <Typography>{row.original.SellerName || '-'}</Typography>
                            </div>
                    }),
                    columnHelper.accessor('CreatorName', {
                        header: 'Creador',
                        cell: ({ row }) => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getFilterAvatar({ avatar: row.original.ImageCreator || '' })}
                            <Typography>{row.original.CreatorName || '-'}</Typography>
                        </div>
                    }),
                    columnHelper.accessor('Description', {
                        header: 'Descripción',
                        cell: ({ row }) => renderExpandableCell(row.original.Description, `visit_desc_${row.original.DealsId || row.index}`)
                    })
                ]

            default:
                return [baseActionColumn]
        }
    }

    const columns = useMemo(() => getColumnsByDetail(), [detail, expandedRows])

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

export default SupervisionDetailByMonth
