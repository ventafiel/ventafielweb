'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// // Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'

// import CardHeader from '@mui/material/CardHeader'
// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Grid from
// import Chip from '@mui/material/Chip'
// import Checkbox from '@mui/material/Checkbox'

// import IconButton from '@mui/material/IconButton'

// import { styled } from '@mui/material/styles'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

// import Grid from '@mui/material/Grid'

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

// Type Imports
// import type { ThemeColor } from '@core/types'
// import type { UsersType } from '@/types/apps/userTypes'

// import type { Locale } from '@configs/i18n'

// Component Imports
//import TableFilters from './TableFilters'
//import AddUserDrawer from './AddUserDrawer'
// import OptionMenu from '@core/components/option-menu'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

import CustomAvatar from '@core/components/mui/Avatar'

// // Util Imports
// import { getInitials } from '@/utils/getInitials'

// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import FiltersGanadoresSorteo from '@/app/[lang]/(dashboard)/Sorteo/GanadoresSorteo/filtersGamdoresSorteo'
import { Button, CardHeader, Chip } from '@mui/material'
import Buttonexport from '@/components/utils/Buttonexport'
import DialogCrearCliente from './DialogCrearCliente'
import { EditIsEnable, GetClientes } from '@/libs/ShoppingApi/ClientesRequest'

// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { ClientesTypes } from '@/types/apps/Shopping/ClientesTypes'
import OptionMenu from '@/@core/components/option-menu'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Alert from '@mui/material/Alert'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

// import CustomAvatar from '@/@core/components/mui/Avatar'
// import { getInitials } from '@/utils/getInitials'

// import { TraduccionPages } from '@/utils/TraduccionPages'
// import Buttonexport from '../utils/Buttonexport'

// import AddNewProductDialog from './AddNewProduct'

// import CardsGanadoresSorteo from './cardsGanadoresSorteo'
// import FiltersGanadoresSorteo from './filtersGamdoresSorteo'
// import Table from '@mui/material/Table'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

type UsersTypeWithAction = any & {
    action?: string
}

// type UserRoleType = {
//   [key: string]: { icon: string; color: string }
// }

// type UserStatusType = {
//   [key: string]: ThemeColor
// }

// Styled Components
// const Icon = styled('i')({})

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

// Column Definitions
const columnHelper = createColumnHelper<UsersTypeWithAction>()

const TableUsuarios = ({ tableData }: { tableData?: any[] }) => {
    const params = useParams()
    const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

    const { usuarioid } = JSON.parse(localStorage.getItem('Values')!)

    // const DataRequest: any = UseFidelizacionHook(GetClientes, valor.empresaId)

    // States
    // const [addUserOpen, setAddUserOpen] = useState(false)
    const [rowSelection, setRowSelection] = useState({})
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [data, setData] = useState(...[tableData])
    const [globalFilter, setGlobalFilter] = useState('')
    const [updateTrigger, setUpdateTrigger] = useState(false)

    const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
        null
    )

    const [open, setOpen] = useState<boolean>(false)

    const handleClose = () => {
        setOpen(false)
    }

    const handleCloseUpdate = () => {
        setUpdateTrigger(!updateTrigger)
        setOpen(false)
    }

    const [type, setType] = useState<number>(0)
    const [dataCliente, setDataCliente] = useState<ClientesTypes>()

    const handleClickOpen = (rowdata: any, type: number) => {
        setType(type)
        setOpen(true)
        setDataCliente(rowdata)
    }

    useEffect(() => {
        const params = {
            empresaid: empresaId
        }

        GetClientes(params)
            .then(result => {
                setData(result)
            })
            .catch(error => {
                console.error('Error fetching states:', error)
            })
    }, [empresaId, updateTrigger])


    const EditHabilitar = async (row: ClientesTypes) => {
        try {
            const nuevoEstado = !row.isEnable

            await EditIsEnable({
                usuarioid: usuarioid,
                idProfile: row.idProfile,
                empresaId: row.empresaId,
                nombre: row.nombre,
                Apellido: row.apellido,
                correo: row.correo,
                password: row.contraseña,
                confirmPassword: row.contraseña,
                imageUrl: row.imageUrl,
                Direccion: row.direccion,
                Telefono: row.telefono,
                cedula: row.cedula,
                isEnable: nuevoEstado
            }).then(resp => {

                setAlert({ severity: 'success', message: (resp) })
                window.location.reload()
            })


        } catch (error) {
            console.error('Error al actualizar el estado habilitado:', error)
        }
    }



    const columns = useMemo<ColumnDef<UsersTypeWithAction, ClientesTypes>[]>(
        () => [
            columnHelper.accessor('acciones', {
                header: () => (
                    <div className='flex items-center'>
                        <i className='tabler-dots-vertical text-[22px]' />
                    </div>
                ),

                cell: ({ row }) => (
                    <div className='flex items-center'>
                        <PermisosAcciones
                            submoduloId={SUBMODULE_IDS.USUARIOS_ECOMMERCE || SUBMODULE_IDS.USUARIOS_SISTEMA || SUBMODULE_IDS.ECOMMERCE_USUARIOS_ADICIONAL}
                            options={[
                                {
                                    text: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Edit,
                                    icon: 'tabler-edit text-[22px]',
                                    accionId: ACTION_IDS.EDITAR_USUARIO_ECOMMERCE || ACTION_IDS.EDITAR_USUARIO_SISTEMA || ACTION_IDS.EDITAR_USUARIO_ECOMMERCE_ADICIONAL,
                                    linkProps: {
                                        className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                    },
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary ',
                                        onClick: async () => {
                                            handleClickOpen(row.original, 1)
                                        }
                                    }
                                },
                                {
                                    text: row.original.isEnable
                                        ? TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Deshabilitar
                                        : TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Habilitar,
                                    icon: row.original.isEnable
                                        ? 'tabler-user-off text-[22px]'
                                        : 'tabler-user-check text-[22px]',
                                    accionId: ACTION_IDS.DESHABILITAR_USUARIO_ECOMMERCE || ACTION_IDS.DESHABILITAR_USUARIO_SISTEMA || ACTION_IDS.DESHABILITAR_USUARIO_ECOMMERCE_ADICIONAL,
                                    linkProps: {
                                        className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                                    },
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            await EditHabilitar(row.original);
                                        }
                                    }
                                }
                            ]}
                        >
                            {(filteredOptions) => (
                                <OptionMenu
                                    iconClassName='text-[22px] text-textSecondary step-12'
                                    tourClass='step-13'
                                    tourProps={12}
                                    options={filteredOptions}
                                />
                            )}
                        </PermisosAcciones>
                    </div>
                )

            }),

            columnHelper.accessor('nombre', {
                header: TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Nombre,
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        {getAvatar({ imageUrl: row.original.imageUrl, nombre: row.original.nombre })}
                        <div className='flex flex-col'>
                            <Typography color='text.primary' className='font-medium'>
                                {row.original.nombre} {row.original.apellido}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('correo', {
                header: TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Correo,
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        <div className='flex flex-col'>
                            <Typography color='text.primary' className='font-medium whitespace-pre-wrap'>
                                {row.original.correo}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('telefono', {
                header: TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.telefono,
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        <div className='flex flex-col'>
                            <Typography color='text.primary' className='font-medium whitespace-pre-wrap'>
                                {row.original.telefono}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('direccion', {
                header: TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.direccion,
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        <div className='flex flex-col'>
                            <Typography color='text.primary' className='font-medium whitespace-pre-wrap'>
                                {/* {row.original.pais}
                <br />
                {row.original.estado}
                <br /> */}
                                {row.original.direccion}
                            </Typography>
                        </div>
                    </div>
                )
            }),
            columnHelper.accessor('isEnable', {
                header: TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Habilitado,
                cell: ({ row }) => (
                    <div className='flex items-center gap-4'>
                        <div className='flex flex-col'>
                            <Typography color='text.primary' className='font-medium'>
                                {row.original.isEnable === true ? (
                                    <Chip label={TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.si} color='success' size='small' variant='tonal' />
                                ) : row.original.isEnable === false ? (
                                    <Chip label={TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.no} color='secondary' size='small' variant='tonal' />
                                ) : (
                                    <Chip label={row.original.isEnable} color='error' size='small' variant='tonal' />
                                )}
                            </Typography>
                        </div>
                    </div>
                )
            })
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    )

    const table = useReactTable({
        data: data as ClientesTypes[],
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
        enableRowSelection: true, //enable row selection for all rows
        // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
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

    const getAvatar = (params: Pick<ClientesTypes, 'imageUrl' | 'nombre'>) => {
        const { imageUrl } = params

        if (imageUrl) {
            return <CustomAvatar src={imageUrl} skin='light' size={34} />
        } else {
            return (
                <CustomAvatar skin='light' size={34}>
                    {/* {getInitials(nombre as string)} */}
                </CustomAvatar>
            )
        }
    }

    return (
        <>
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
            <Card>
                <DialogCrearCliente
                    open={open}
                    onCloseUpdate={handleCloseUpdate}
                    onClose={handleClose}
                    data={dataCliente}
                    type={type}
                />
                <CardHeader title={TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.ListadoClientes} />
                <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
                    <DebouncedInput
                        value={globalFilter ?? ''}
                        onChange={value => setGlobalFilter(String(value))}
                        placeholder='Buscar'
                        className='is-full sm:is-auto'
                    />

                    <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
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
                        <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_USUARIOS_ECOMMERCE || ACTION_IDS.EXPORTAR_USUARIOS_SISTEMA || ACTION_IDS.EXPORTAR_USUARIOS_ECOMMERCE_ADICIONAL}>
                            <Buttonexport data={data != null ? data : []} />
                        </AccionPermisoWrapper>
                        <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_USUARIO_ECOMMERCE || ACTION_IDS.CREAR_USUARIO_SISTEMA || ACTION_IDS.CREAR_USUARIO_ECOMMERCE_ADICIONAL}>
                            <Button
                                className='step-9'
                                variant='contained'
                                startIcon={<i className='tabler-plus' />}
                                onClick={() => handleClickOpen(null, 0)}
                            >
                                {TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Crear}
                            </Button>
                        </AccionPermisoWrapper>
                    </div>
                </div>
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
                />
            </Card>
            {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
        </>
    )
}

export default TableUsuarios
