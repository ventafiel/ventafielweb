'use client'

// React Imports
import { useState, useMemo, useEffect } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import Collapse from '@mui/material/Collapse'


import Box from '@mui/material/Box'

import TablePagination from '@mui/material/TablePagination'

import React from 'react'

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
    getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import Buttonexport from '@/components/utils/Buttonexport'

import CustomTextField from '@core/components/mui/TextField'

import tableStyles from '@core/styles/table.module.css'

import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
import TablePaginationComponent from '@/components/TablePaginationComponent'

declare module '@tanstack/table-core' {
    interface FilterFns {
        fuzzy: FilterFn<unknown>
    }
    interface FilterMeta {
        itemRank: RankingInfo
    }
}

// Tipo genérico para cualquier objeto
type GenericObject = Record<string, any>

type GenericObjectWithAction = GenericObject & {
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

// Función para formatear nombres de propiedades
const formatPropertyName = (property: string): string => {
    return property
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ')
        .toUpperCase()
}

// Función para formatear objetos de forma legible
const formatObjectValue = (obj: any, maxLength: number = 50): string => {
    if (typeof obj !== 'object' || obj === null) {
        return String(obj)
    }

    const entries = Object.entries(obj)
    const formatted = entries.map(([key, value]) => `${key}: ${value}`).join(', ')

    if (formatted.length <= maxLength) {
        return formatted
    }

    return formatted.substring(0, maxLength) + '...'
}

// Función para formatear fechas a yyyy-dd-mm
const formatDate = (dateValue: any): string => {
    if (!dateValue) return '-'

    try {
        const date = new Date(dateValue)

        if (isNaN(date.getTime())) return String(dateValue)

        const year = date.getFullYear()
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')

        return `${year}-${day}-${month}`
    } catch (error) {
        return String(dateValue)
    }
}

// Función para detectar si un valor es una fecha
const isDateValue = (value: any, property: string): boolean => {
    // Verificar si el nombre de la propiedad contiene 'fecha' o 'date'
    const propertyLower = property.toLowerCase()
    const isDateProperty = propertyLower.includes('fecha') || propertyLower.includes('date')

    if (!isDateProperty) return false

    // Verificar si el valor puede ser convertido a fecha
    if (typeof value === 'string' || typeof value === 'number') {
        const date = new Date(value)

        return !isNaN(date.getTime())
    }

    return false
}

// Función para renderizar objetos expandibles
const ExpandableObjectCell = ({ value, property }: { value: any, property: string }) => {
    const [expanded, setExpanded] = useState(false)

    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        // Para otros tipos, usar el manejo original
        let displayValue = value

        if (value === null || value === undefined) {
            displayValue = '-'
        } else if (typeof value === 'boolean') {
            displayValue = value ? 'Sí' : 'No'
        } else if (typeof value === 'number') {
            displayValue = value.toLocaleString()
        } else if (isDateValue(value, property)) {
            displayValue = formatDate(value)
        } else if (typeof value === 'string' && value.length > 50) {
            displayValue = value.substring(0, 50) + '...'
        }

        return (
            <div className='flex items-center gap-3'>
                <div className='flex flex-col'>
                    <Typography className='font-medium' color='text.primary'>
                        {displayValue}
                    </Typography>
                </div>
            </div>
        )
    }

    // Para objetos, mostrar expandible
    const entries = Object.entries(value).filter(([key]) =>
        !EXCLUDED_COLUMNS.includes(key.toLowerCase())
    )

    const formatted = formatObjectValue(value, 50)
    const isExpandable = entries.length > 0

    return (
        <div className='flex flex-col'>
            <div className='flex items-center gap-2'>
                <Typography className='font-medium' color='text.primary'>
                    {formatted}
                </Typography>
                {isExpandable && (
                    <IconButton
                        size="small"
                        onClick={() => setExpanded(!expanded)}
                        className='p-1'
                    >
                        <i className={`tabler-chevron-${expanded ? 'up' : 'down'} text-sm`} />
                    </IconButton>
                )}
            </div>

            {isExpandable && (
                <Collapse in={expanded}>
                    <Box className='mt-2 p-2 bg-gray-50 rounded text-sm'>
                        {entries.map(([key, val]) => (
                            <div key={key} className='mb-1'>
                                <span className='font-medium text-gray-700'>{key}:</span>{' '}
                                <span className='text-gray-600'>
                                    {(String(key).includes('olddata')) || (String(key).includes('newdata'))
                                        ? Object(val)
                                        : String(val)
                                    }
                                </span>
                            </div>
                        ))}
                    </Box>
                </Collapse>
            )}
        </div>
    )
}

// Columnas a excluir (constante compartida)
const EXCLUDED_COLUMNS = ['empresaid', 'usuarioid', 'clienteid', 'LocalidadId', 'ServicioId', 'ReservacionId', 'MesaId', 'DisponibilidadId', 'OperadorId']

// Función para generar columnas dinámicamente
const generateDynamicColumns = (data: GenericObject[]): ColumnDef<GenericObjectWithAction, any>[] => {
    if (!data || data.length === 0) {
        return []
    }

    // Obtener todas las propiedades únicas de todos los objetos
    const allProperties = new Set<string>()

    data.forEach(item => {
        Object.keys(item).forEach(key => allProperties.add(key))
    })

    // Convertir a array y filtrar columnas excluidas
    const filteredProperties = Array.from(allProperties)
        .filter(property => !EXCLUDED_COLUMNS.includes(property.toLowerCase()))

    // Separar ID del resto de propiedades
    const idProperty = filteredProperties.find(prop => prop.toLowerCase() === 'id')

    const otherProperties = filteredProperties
        .filter(prop => prop.toLowerCase() !== 'id')
        .sort()

    // Crear el array final con ID primero, luego el resto ordenado
    const properties = idProperty ? [idProperty, ...otherProperties] : otherProperties

    // Crear columnas dinámicas
    const dynamicColumns: ColumnDef<GenericObjectWithAction, any>[] = [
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
        }
    ]

    // Agregar columnas dinámicas para cada propiedad
    properties.forEach(property => {
        dynamicColumns.push({
            id: property,
            accessorKey: property,
            header: formatPropertyName(property),
            cell: ({ row }) => {
                const value = row.original[property]


                return <ExpandableObjectCell value={value} property={property} />
            }
        })
    })

    return dynamicColumns
}

type AuditTableProps = {
    data?: GenericObject[]
    title?: string
    setMes: (value: number) => void
    setYear: (value: number) => void
    mes: number
    year: number
    setEvento: (value: string) => void
    tabChange: boolean
}

const AuditTable = ({
    data = [],
    title = "Tabla Dinámica",
    mes = 0,
    year = 0,
    setMes,
    setYear,
    setEvento,
    tabChange
}: AuditTableProps) => {
    const [rowSelection, setRowSelection] = useState({})
    const [tableData, setTableData] = useState<GenericObject[]>([])

    const [globalFilter, setGlobalFilter] = useState('')

    const [selectedEvento, setSelectedEvento] = useState<string>(' ')

    useEffect(() => {
        if (tabChange) {
            setEventoOptions([])
            setSelectedEvento(' ')
        }
    }, [data, tabChange])

    // Generar columnas dinámicamente basándose en los datos
    const columns = useMemo<ColumnDef<GenericObjectWithAction, any>[]>(
        () => generateDynamicColumns(tableData),
        [tableData]
    )

    const table = useReactTable({
        data: tableData as GenericObjectWithAction[],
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

    // Obtener valores únicos de la columna 'evento'
    const [eventoOptions, setEventoOptions] = useState<string[]>([])


    // Actualizar opciones de evento cuando cambien los datos
    useEffect(() => {
        const newEventos = new Set(eventoOptions)

        tableData.forEach(item => {
            const eventoKey = Object.keys(item).find(key => key.toLowerCase() === 'evento')

            if (eventoKey && item[eventoKey]) {
                const eventoValue = item[eventoKey]

                if (typeof eventoValue === 'string' && eventoValue.trim()) {
                    newEventos.add(eventoValue.trim())
                }
            }
        })

        const sortedEventos = Array.from(newEventos).sort()

        setEventoOptions(sortedEventos)
    }, [tableData])


    // Función para parsear strings del tipo "nombre: marta, color: azul" a objetos
    const parseStringToObject = (str: string): Record<string, any> => {
        if (typeof str !== 'string' || !str.trim()) {
            return {}
        }

        try {
            const pairs = str.split(',').map(pair => pair.trim())
            const result: Record<string, any> = {}

            pairs.forEach(pair => {
                const [key, ...valueParts] = pair.split(':')

                if (key && valueParts.length > 0) {
                    const value = valueParts.join(':').trim()

                    // Remover comillas si existen
                    const cleanValue = value.replace(/^["']|["']$/g, '')

                    result[key.trim()] = cleanValue
                }
            })

            return result
        } catch (error) {
            console.warn('Error parsing string to object:', str, error)

            return {}
        }
    }

    const transformDataWithParsedFields = (data: GenericObject[]): GenericObject[] => {
        return data.map(item => {
            const transformedItem = { ...item }

            if (transformedItem.OldData) {
                transformedItem.OldData = parseStringToObject(transformedItem.OldData)
            }

            if (transformedItem.NewData) {
                transformedItem.NewData = parseStringToObject(transformedItem.NewData)
            }

            return transformedItem
        })
    }

    // Actualizar datos cuando cambien las props
    React.useEffect(() => {
        const transformedData = transformDataWithParsedFields(data)

        setTableData(transformedData)
    }, [data])

    return (
        <div>
            <Card className='mt-5'>
                <CardContent className='mt-5'>
                    <Typography variant='h2' component='h2'>
                        {title}
                    </Typography>
                </CardContent>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            <Typography className='hidden sm:block'>Show</Typography>
                            <CustomTextField
                                select
                                value={table.getState().pagination.pageSize}
                                onChange={(e) => {
                                    table.setPageSize(Number(e.target.value))
                                }}
                                className='is-[70px]'
                            >
                                <MenuItem value='10'>10</MenuItem>
                                <MenuItem value='25'>25</MenuItem>
                                <MenuItem value='50'>50</MenuItem>
                            </CustomTextField>
                        </div>
                    </div>
                    <div className='flex items-center gap-2'>
                        <CustomTextField
                            select
                            value={selectedEvento}
                            onChange={(e) => {
                                setSelectedEvento(e.target.value)
                                setEvento(e.target.value)
                            }}
                        >
                            <MenuItem value=' '> Evento </MenuItem>
                            {eventoOptions.map((evento) => (
                                <MenuItem key={evento} value={evento}>
                                    {evento}
                                </MenuItem>
                            ))}
                        </CustomTextField>
                        <MonthSelector2 onMonthChange={(e) => { setMes(Number(e)) }} initialMonth={mes} />
                        <YearSelector2 onYearChange={(e) => { setYear(Number(e)) }} initialYear={year} />
                        <Buttonexport data={{ ...tableData }} />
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
                                        No data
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
                    component={() =>
                        <TablePaginationComponent
                            table={table}
                        />}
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

export default AuditTable
