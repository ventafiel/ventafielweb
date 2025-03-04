'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { useAtom } from 'jotai';

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { createTheme, ThemeProvider } from '@mui/material/styles';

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


//import { getTarjetasPorClienteID } from "@/libs/CreditcLine/CreditLineCards";
import { getResumenConsumo } from '@/libs/CreditcLine/CreditLineCards'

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
import { FromDateAtom } from './ConsumptionSummaryAtoms';

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'
//import type { TarjetaType } from '@/types/apps/LineaDeCredito/TarjetaType'
import { type ResumenConsumoType } from '@/types/apps/LineaDeCredito/ResumenConsumo'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { CircularProgress/*, Grid */ } from '@mui/material'
//import HorizontalWithSubtitle, { type UserDataType } from './Cards/HorizontalWithSubtitle'
//import { paramsNavigationLc } from './atoms'
//import { useAtom } from 'jotai'
//import type { ResumenConsumoType } from '../../../../../types/apps/LineaDeCredito/ResumenConsumo';

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

// type TerminalsTypeWithAction = TarjetaType & {
//     action?: string
// }

type ListadoConsumoWithAction = ResumenConsumoType & {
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

const columnHelper = createColumnHelper<ListadoConsumoWithAction>()

const TableConsumptionSummary = () => {
    //const valor = JSON.parse(localStorage.getItem('Values')!)

    //const [estado, setEstado] = useState(0)

    const [DesdeFilter, setDesdeFilter] = useAtom(FromDateAtom);
    const [HastaFilter, setHastaFilter] = useState<Dayjs | null>(dayjs(new Date()));

    const [rowSelection, setRowSelection] = useState({})

    const [ListadoConsumos, setListadoConsumos] = useState<ResumenConsumoType[]>([])

    const UserInfo = JSON.parse(localStorage.getItem('Userinfo')!)

    //const [ResumenConsumoData, setResumenConsumoData] = useState<ResumenConsumoType>()

    //const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode).data

    //const [data, setData] = useState([])
    // esto se debe cambiar luego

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


    //FIXME: continuar arreglando la tabla


    //const [params] = useAtom(paramsNavigationLc);

    //const [tarjetas, setTarjetas] = useState<TarjetaType[]>([]);

    const [isLoading, setIsLoading] = useState<boolean>(true);



    /*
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
    */
    /*
      useEffect(() => {
        fetchTarjetas();
      }, []);
    */

    useEffect(() => {
        GetResumenConsumo();
    }, []);

    useEffect(() => {
        GetResumenConsumo();
    }, [DesdeFilter, HastaFilter]);

    const GetResumenConsumo = async () => {
        setIsLoading(true)

        const params = {
            rncEmpresa: UserInfo.rnc,
            fechaDesde: DesdeFilter,
            fechaHasta: HastaFilter

        }

        await getResumenConsumo(params).then((resp) => {

            setListadoConsumos(resp);
            setIsLoading(false)
        }).catch((err) => {
            setIsLoading(false)
            console.error('Error: ', err)

        })
    }


    const columns = useMemo<ColumnDef<ListadoConsumoWithAction, any>[]>(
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
            columnHelper.accessor('clienteid', {
                header: 'CODIGO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.clienteid}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('rnc', {
                header: 'RNC',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.rnc}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('nombre', {
                header: 'NOMBRE',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.nombre}
                            </Typography>
                        </div>
                    </div>
                )
            }),

            columnHelper.accessor('GASOLINA_PREMIUM', {
                header: 'GASOLINA PREMIUN',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.GASOLINA_PREMIUM}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('GASOLINA_REGULAR', {
                header: 'GASOLINA REGULAR',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.GASOLINA_REGULAR}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('DIESEL_OPTIMO', {
                header: 'DIESEL OPTIMO',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.DIESEL_OPTIMO}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('DIESEL_REGULAR', {
                header: 'DIESEL REGULAR',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.DIESEL_REGULAR}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('TOTAL', {
                header: 'TOTAL',
                cell: ({ row }) => (
                    <div className='flex items-center gap-3'>
                        <div className='flex flex-col'>
                            <Typography className='font-medium' color='text.primary'>
                                {row.original.TOTAL}
                            </Typography>
                        </div>
                    </div>
                )
            }),
        ],
        []
    )

    const table = useReactTable({
        data: ListadoConsumos,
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

    // Crear un tema personalizado para reducir el tamaño de los inputs
    const theme = createTheme({
        components: {
            MuiTextField: {
                styleOverrides: {
                    root: {
                        fontSize: '0.2rem', // Reduce el tamaño de la fuente
                        position: 'relative',
                        top: -4,
                        '& .MuiInputBase-root': {
                            padding: '10px',
                            height: '38px',
                            width: 'auto',    // Reducir el padding del input
                            overflow: 'hidden'
                        },
                        '& .MuiStack-root': {
                            overflow: 'hidden'
                        }

                    },
                },
            },
        },
    });

    /*
      const dataCards: UserDataType[] = [
        {
          title: 'Total',
          value: '42',
          porcentaje: '+18.2%',
          porcentajeSubtitle: 'than last week',
          avatarIcon: 'tabler-truck',
          avatarColor: 'primary'
        },
        {
          title: 'Total',
          value: '42',
          porcentaje: '+18.2%',
          porcentajeSubtitle: 'than last week',
          avatarIcon: 'tabler-truck',
          avatarColor: 'primary'
        },
        {
          title: 'Total',
          value: '42',
          porcentaje: '+18.2%',
          porcentajeSubtitle: 'than last week',
          avatarIcon: 'tabler-truck',
          avatarColor: 'primary'
        }
      ]
    */
    return (
        <div>
            {/* <Grid container spacing={4}>
        {dataCards.map((item, i) => (
          <Grid key={i} item xs={4}>
            <HorizontalWithSubtitle {...item} />
          </Grid>
        ))}
      </Grid> */}
            <Card>
                <CardContent>
                    <Typography variant='h2' component='h2'>
                        Resumen de Consumo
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
                        {/* <CustomTextField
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
                        </CustomTextField> */}
                        <ThemeProvider theme={theme}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DemoContainer components={['DatePicker', 'DatePicker']}>
                                    <DatePicker
                                        label="Desde"

                                        value={DesdeFilter}
                                        onChange={(newValue) => setDesdeFilter(newValue)}

                                    />
                                    <DatePicker
                                        label="Hasta"
                                        value={HastaFilter}
                                        onChange={(newValue) => setHastaFilter(newValue)}
                                    />
                                </DemoContainer>
                            </LocalizationProvider>
                        </ThemeProvider>
                        <DebouncedInput
                            value={globalFilter ?? ''}
                            onChange={value => setGlobalFilter(String(value))}
                            placeholder='Buscar'
                            className='is-[250px]'
                        />
                        <Button variant='contained'>Aceptar</Button>
                        <Buttonexport data={ListadoConsumos} />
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

export default TableConsumptionSummary;
