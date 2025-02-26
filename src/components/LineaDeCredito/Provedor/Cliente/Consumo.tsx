'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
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
import { GetInfoTarjetasParaCards, getTarjetasPorClienteID } from "@/libs/CreditcLine/CreditLineCards";

// import {
//   getAllCustomers,
//   getAllCountries,
//   getAllStates,
//   getAllCities
// } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
//import type { Locale } from '@configs/i18n'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

// import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'
import type { TarjetaType } from '@/types/apps/LineaDeCredito/TarjetaType'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { CircularProgress, Grid } from '@mui/material'
import HorizontalWithSubtitle from './Cards/HorizontalWithSubtitle'
import { paramsNavigationLc } from './atoms'
import { useAtom } from 'jotai'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type TerminalsTypeWithAction = TarjetaType & {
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

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSupport = () => {
    //const valor = JSON.parse(localStorage.getItem('Values')!)

    const [estado, setEstado] = useState(0)

    const [rowSelection, setRowSelection] = useState({})

    //const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode).data

    //const [data, setData] = useState([])
    // esto se debe cambiar luego

    useEffect(() => { })

    const [globalFilter, setGlobalFilter] = useState('')

    // if (true) {
    //   setData(fakeTerminalsData)
    // }

    // Función para obtener la lista de 5 años con el año actual primero
    /* function getYearsList() {
      const currentYear = new Date().getFullYear() // Año actual
  
      // Crea una lista de 5 años, comenzando por el año actual
      const yearsList = []
  
      for (let i = 0; i < 5; i++) {
        yearsList.push(currentYear - i)
      }
  
      return yearsList
    } */

    // Hooks
    // const { lang: locale } = useParams()



    const [params] = useAtom(paramsNavigationLc);

    const [tarjetas, setTarjetas] = useState<TarjetaType[]>([]);

    const [isLoading, setIsLoading] = useState<boolean>(true);




    const fetchTarjetas = async () => {

        try {
            setIsLoading(true)
            const data = await getTarjetasPorClienteID(params.clienteId);

            setTarjetas(data);
            setIsLoading(false);
        } catch (error) {
            setIsLoading(false)
            setTarjetas([]);
            console.error(error);
        }
    }


    useEffect(() => {
        fetchTarjetas();
    }, []);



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
            columnHelper.accessor('numero', {
                header: 'Tarjeta ID',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.numero}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('tarjetahabiente', {
                header: 'Tarjeta habiente',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tarjetahabiente}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('balance', {
                header: 'Balance',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.balance}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('controlada', {
                header: 'Controlada',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.controlada}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('tipoConsumo', {
                header: 'Tipo Consumo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.tipoConsumo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('celular', {
                header: 'Placa',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.celular}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('vehiculo', {
                header: 'Vehiculo',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.vehiculo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('placa', {
                header: 'Placa',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.placa}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('kilometraje', {
                header: 'Kilometraje',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.kilometraje}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('status', {
                header: 'Estado',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.status}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('vence', {
                header: 'Vence',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.vence}
                            </Typography>
                        </div>
                    </div>
                )
            }),
        ],
        []
    )

    const table = useReactTable({
        data: tarjetas,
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

    interface TarjetasInfoResponse {
        totalTarjetas: number
        tarjetasACT: number
        tarjetasINA: number
        porcentajeCambioTotal: number
        porcentajeCambioACT?: number
        porcentajeCambioINA?: number
    }

    const [tarjetasInfo, setTarjetasInfo] = useState<TarjetasInfoResponse>({
        totalTarjetas: 0,
        tarjetasACT: 0,
        tarjetasINA: 0,
        porcentajeCambioTotal: 0,
        porcentajeCambioACT: 0,
        porcentajeCambioINA: 0,
    });

    const _GetInfoTarjetasParaCards = async () => {
        try {
            const data = await GetInfoTarjetasParaCards({ clienteID: params.clienteId });

            setTarjetasInfo({
                totalTarjetas: data[0].totalTarjetas ?? 0,
                tarjetasACT: data[0].tarjetasACT ?? 0,
                tarjetasINA: data[0].tarjetasINA ?? 0,
                porcentajeCambioTotal: data[0].porcentajeCambioTotal ?? 0,
                porcentajeCambioACT: data[0].porcentajeCambioACT ?? 0,
                porcentajeCambioINA: data[0].porcentajeCambioINA ?? 0,
            });

        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        _GetInfoTarjetasParaCards();
    }, []);


    const dataCards = tarjetasInfo ? [
        {
            title: 'Total',
            value: tarjetasInfo.totalTarjetas.toString(),
            porcentaje: tarjetasInfo.porcentajeCambioTotal.toString() + '%',
            porcentajeSubtitle: 'than last week',
            avatarIcon: 'tabler-truck',

        },
        {
            title: 'Activos',
            value: tarjetasInfo.tarjetasACT.toString(),
            porcentaje: (tarjetasInfo.porcentajeCambioACT ?? 0).toString() + '%',
            porcentajeSubtitle: 'than last week',
            avatarIcon: 'tabler-truck',

        },
        {
            title: 'Inactivos',
            value: tarjetasInfo.tarjetasINA.toString(),
            porcentaje: (tarjetasInfo.porcentajeCambioINA ?? 0).toString() + '%',
            porcentajeSubtitle: 'than last week',
            avatarIcon: 'tabler-truck',

        }
    ] : [];


    // ! cards de tarjeta
    return (
        <div>
            <Grid container spacing={4}>
                {dataCards.map((item, i) => (
                    <Grid key={i} item xs={4}>
                        <HorizontalWithSubtitle {...item} />
                    </Grid>
                ))}
            </Grid>
            <Card>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Tarjeta
                    </Typography>
                </CardContent>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            <Typography className='hidden sm:block'>Show</Typography>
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
                    </div>
                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                        <CustomTextField
                            select
                            id='select-sucursal'
                            value={estado}
                            onChange={e => setEstado(parseInt(e.target.value))}
                            className='is-[200px]'
                        >
                            <MenuItem value={0}>Nuevos</MenuItem>
                            <MenuItem value={3}>En progreso</MenuItem>
                            <MenuItem value={4}>Cerrada</MenuItem>
                            <MenuItem value={5}>Validada</MenuItem>
                            <MenuItem value={9}>Cancelada</MenuItem>
                            <MenuItem value={14}>Completada</MenuItem>
                        </CustomTextField>
                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder='Buscar'
                            className='is-[250px]'
                        />
                        <Button variant='contained'>Aceptar</Button>
                        <Buttonexport data={tarjetas} />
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
                                        {(isLoading) ?
                                            <CircularProgress disableShrink />
                                            :
                                            <p>NO DATA FOUND</p>
                                        }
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

export default TableSupport
