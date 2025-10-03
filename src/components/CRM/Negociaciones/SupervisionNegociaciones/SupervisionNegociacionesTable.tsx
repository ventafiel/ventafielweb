'use client'

import { useState, useMemo, useEffect } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Chip from '@mui/material/Chip'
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

import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'
import TablePaginationComponent from '@components/TablePaginationComponent'
import Buttonexport from '@/components/utils/Buttonexport'
import OptionMenu from '@/@core/components/option-menu'
import tableStyles from '@core/styles/table.module.css'
import { GetSupervisionNegociaciones} from '@/libs/CRMApi/NegotiationsRequests'
import CustomSelectVendedores from '../../CustomSelectVendedores'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import NewInteractionDialog from '@/components/Negotiations/kanban/Dialogs/NewInteractionDialog'


export interface SupervidorNegociacionDTO {
    number: number
    description: string
    tipo: string
    phase: string
    amount: number
    product: string
    sellerId: number
    sellerName: string
    sellerEmail: string
    sellerPhoto: string
    callings: number
    visits: number
    tasks: number
    solicitudes: number
}

const columnHelper = createColumnHelper<SupervidorNegociacionDTO>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const itemRank = rankItem(row.getValue(columnId), value)

    addMeta({
        itemRank
    })

    return itemRank.passed
}

const SupervisionNegociacionesTable = () => {
    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState('')
    const [selectedEtapa, setSelectedEtapa] = useState<string>('')
    const [selectedProducto, setSelectedProducto] = useState<string>('')
    const [selectedSellerId, setSelectedSellerId] = useState<string>('')
    const [selectedSellerName, setSelectedSellerName] = useState<string>('')
    const [selectedTipo, setSelectedTipo] = useState<string>('')
    const [data, setData] = useState<SupervidorNegociacionDTO[]>([])
    const [sellers, setSellers] = useState<SellerType[]>([])
    const [loading, setLoading] = useState(true)
    const [openInteractionDialog, setOpenInteractionDialog] = useState(false)
    const [selectedDealId, setSelectedDealId] = useState<number>(0)
    const [interactionType, setInteractionType] = useState<'LLAMADA' | 'VISITA'>('LLAMADA')

    const valor = JSON.parse(localStorage.getItem('Values')!)

    useEffect(() => {
        fetchData()
        fetchSellers()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const response = await GetSupervisionNegociaciones()

            setData(response)
        } catch (error) {
            console.error('Error al cargar datos de supervisión:', error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    const fetchSellers = async () => {
        try {
            let supervisorParam = valor.sellerId

            if (valor.sellerId === '4') {
                supervisorParam = 0
            }

            const response = await GetFilterVendedorBySupervisorId(supervisorParam)

            if (Array.isArray(response)) {
                setSellers(response)
            }
        } catch (error) {
            console.error('Error al cargar vendedores:', error)
            setSellers([])
        }
    }

    const handleSellerSelected = (selectedSellerId: string) => {
        setSelectedSellerId(selectedSellerId)

        // Encontrar el nombre del vendedor seleccionado
        if (selectedSellerId === '0' || !selectedSellerId) {
            setSelectedSellerName('')
        } else {
            const seller = sellers.find(s => String(s.sellerId) === selectedSellerId)

            if (seller) {
                setSelectedSellerName(seller.nombre)
            }
        }
    }

    const filteredData = useMemo(() => {
        return data.filter(item => {
            const etapaMatch = !selectedEtapa || item.phase === selectedEtapa
            const productoMatch = !selectedProducto || item.product === selectedProducto

            const vendedorMatch = !selectedSellerName ||
                item.sellerName.toLowerCase().includes(selectedSellerName.toLowerCase())

            const tipoMatch = !selectedTipo || item.tipo === selectedTipo

            return etapaMatch && productoMatch && vendedorMatch && tipoMatch
        })
    }, [data, selectedEtapa, selectedProducto, selectedSellerName, selectedTipo])

    const getAvatar = (params: { avatar: string; name: string }) => {
        const { avatar, name:string } = params

        return <CustomAvatar src={avatar} size={34} />
    }

    const columns = useMemo<ColumnDef<SupervidorNegociacionDTO, any>[]>(
        () => [
            columnHelper.display({
                id: 'action',
                header: '',
                cell: ({ row }) => (
                    <OptionMenu
                        iconClassName='text-[22px] text-textSecondary'
                        options={[
                            {
                                text: '+ Llamadas',
                                icon: 'tabler-phone text-[22px]',
                                menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => {
                                        setSelectedDealId(row.original.number)
                                        setInteractionType('LLAMADA')
                                        setOpenInteractionDialog(true)
                                    }
                                }
                            },
                            {
                                text: '+ Visitas',
                                icon: 'tabler-user-check text-[22px]',
                                menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => {
                                        setSelectedDealId(row.original.number)
                                        setInteractionType('VISITA')
                                        setOpenInteractionDialog(true)
                                    }
                                }
                            },
                            {
                                text: '+ Tareas',
                                icon: 'tabler-checkbox text-[22px]',
                                menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => {
                                        console.log('Agregar tarea:', row.original)
                                    }
                                }
                            }
                        ]}
                    />
                ),
                enableSorting: false
            }),
            columnHelper.accessor('number', {
                header: 'NUMERO',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.number}
                    </Typography>
                )
            }),
            columnHelper.accessor('tipo', {
                header: 'TIPO',
                cell: ({ row }) => (
                    <div className='flex justify-center'>
                        <Chip
                            label={row.original.tipo}
                            color={row.original.tipo === 'C' ? 'primary' : 'secondary'}
                            variant='tonal'
                            size='small'
                        />
                    </div>
                )
            }),
            columnHelper.accessor('description', {
                header: 'NEGOCIACIONES',
                cell: ({ row }) => (
                    <Typography className='font-medium' color='text.primary'>
                        {row.original.description}
                    </Typography>
                )
            }),
            columnHelper.accessor('phase', {
                header: 'ETAPA',
                cell: ({ row }) => (
                    <div className='flex justify-center'>
                        <Chip
                            label={row.original.phase}
                            color='success'
                            variant='tonal'
                            size='small'
                            icon={<i className='tabler-circle-check' />}
                        />
                    </div>
                )
            }),
            columnHelper.accessor('amount', {
                header: 'MONTO',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='warning.main'>
                        ${row.original.amount.toLocaleString()}
                    </Typography>
                )
            }),
            columnHelper.accessor('product', {
                header: 'PRODUCTO',
                cell: ({ row }) => (
                    <div className='flex justify-center'>
                        <Chip
                            label={row.original.product}
                            color='success'
                            variant='tonal'
                            size='small'
                        />
                    </div>
                )
            }),
            columnHelper.accessor('sellerName', {
                header: 'VENDEDOR',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        {getAvatar({ avatar: row.original.sellerPhoto, name: row.original.sellerName })}
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.sellerName}
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                                {row.original.sellerEmail}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('callings', {
                header: 'LLAMADAS',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.callings}
                    </Typography>
                )
            }),
            columnHelper.accessor('visits', {
                header: 'VISITAS',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.visits}
                    </Typography>
                )
            }),
            columnHelper.accessor('tasks', {
                header: 'TAREAS',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.tasks}
                    </Typography>
                )
            }),
            columnHelper.accessor('solicitudes', {
                header: 'SOLICITUDES',
                cell: ({ row }) => (
                    <Typography className='font-medium text-center' color='text.primary'>
                        {row.original.solicitudes}
                    </Typography>
                )
            })
        ],
        []
    )

    const table = useReactTable({
        data: filteredData,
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
            <NewInteractionDialog
                open={openInteractionDialog}
                onClose={() => setOpenInteractionDialog(false)}
                dealId={selectedDealId}
                type={interactionType}
            />
            <Card>
                <CardContent>
                    <Typography variant='h5' className='mb-6'>
                        Tabla de supervision de negociaciones
                    </Typography>

                    <div className='flex items-center gap-4 mb-6'>
                        <CustomTextField
                            select
                            value={selectedTipo}
                            onChange={e => setSelectedTipo(e.target.value)}
                            className='is-[200px]'
                            placeholder='Tipo'
                            SelectProps={{
                                displayEmpty: true
                            }}
                            disabled={loading}
                        >
                            <MenuItem value=''>Todos</MenuItem>
                            <MenuItem value='C'>Cliente</MenuItem>
                            <MenuItem value='P'>Prospecto</MenuItem>
                        </CustomTextField>

                        <CustomTextField
                            select
                            value={selectedEtapa}
                            onChange={e => setSelectedEtapa(e.target.value)}
                            className='is-[200px]'
                            placeholder='Etapa'
                            SelectProps={{
                                displayEmpty: true
                            }}
                            disabled={loading}
                        >
                            <MenuItem value=''>Etapa</MenuItem>
                            <MenuItem value='Nueva'>Nueva</MenuItem>
                            <MenuItem value='Presentación'>Presentación</MenuItem>
                            <MenuItem value='Cotización'>Cotización</MenuItem>
                            <MenuItem value='Firmado y Cerrado'>Firmado y Cerrado</MenuItem>
                            <MenuItem value='En el cliente'>En el cliente</MenuItem>
                        </CustomTextField>

                        <CustomTextField
                            select
                            value={selectedProducto}
                            onChange={e => setSelectedProducto(e.target.value)}
                            className='is-[200px]'
                            placeholder='Producto'
                            SelectProps={{
                                displayEmpty: true
                            }}
                            disabled={loading}
                        >
                            <MenuItem value=''>Productos</MenuItem>
                            <MenuItem value='VentaFiel'>VentaFiel</MenuItem>
                            <MenuItem value='CRM'>CRM</MenuItem>
                            <MenuItem value='MagyTrack'>MagyTrack</MenuItem>
                             <MenuItem value='NCF Movil'>NCF Movil</MenuItem>
                             <MenuItem value='APP'>APP</MenuItem>
                        </CustomTextField>

                        <CustomSelectVendedores label="" supervisor={0} onSellerSelect={handleSellerSelected} />
                    </div>

                    <div className='flex justify-between items-center'>
                        <CustomTextField
                            placeholder='Vendedor'
                            value={globalFilter ?? ''}
                            onChange={e => setGlobalFilter(e.target.value)}
                            className='is-[250px]'
                            disabled={loading}
                        />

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

                            <Buttonexport data={filteredData} />
                        </div>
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

export default SupervisionNegociacionesTable