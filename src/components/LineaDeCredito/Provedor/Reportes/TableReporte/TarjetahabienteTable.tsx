// 'use client'

// import React, { useMemo, useState } from 'react'
// import Typography from '@mui/material/Typography'
// import TablePagination from '@mui/material/TablePagination'
// import Box from '@mui/material/Box'
// import Chip from '@mui/material/Chip'
// import Card from '@mui/material/Card'
// import Button from '@mui/material/Button'
// import MenuItem from '@mui/material/MenuItem'
// import CustomTextField from '@core/components/mui/TextField'
// import IconButton from '@mui/material/IconButton'
// import FileDownloadIcon from '@mui/icons-material/FileDownload'
// import SearchIcon from '@mui/icons-material/Search'
// import { rankItem } from '@tanstack/match-sorter-utils'
// import {
//   createColumnHelper,
//   flexRender,
//   getCoreRowModel,
//   useReactTable,
//   getFilteredRowModel,
//   getFacetedRowModel,
//   getFacetedUniqueValues,
//   getFacetedMinMaxValues,
//   getPaginationRowModel,
//   getSortedRowModel
// } from '@tanstack/react-table'
// import type { FilterFn, Table } from '@tanstack/react-table'
// import classnames from 'classnames'
// import tableStyles from '@core/styles/table.module.css'
// import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

// // Define the data type
// export type TarjetahabienteData = {
//   id: number
//   codigo: string
//   nombre: string
//   identificacion: string
//   correo: string
//   estatus: string
// }

// // Fuzzy filter for global search
// export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
//   const itemRank = rankItem(String(row.getValue(columnId)), String(value))
//   addMeta({ itemRank })
//   return itemRank.passed
// }

// // Column Helper
// const columnHelper = createColumnHelper<TarjetahabienteData>()

// // Props interface
// interface TarjetahabienteTableProps {
//   data: TarjetahabienteData[]
// }

// const TarjetahabienteTable: React.FC<TarjetahabienteTableProps> = ({ data }) => {
//   const [rowSelection, setRowSelection] = useState({})
//   const [globalFilter, setGlobalFilter] = useState('')
//   const [statusFilter, setStatusFilter] = useState('') 
//   const [params, setParams] = useState({
//     rows: 10,
//     page: 0,
//     total: data.length.toString()
//   })

//   // Función para exportar los datos a un archivo CSV
//   const handleExport = () => {
//     // Datos filtrados que se mostrarán en el CSV
//     const dataToExport = statusFilter 
//       ? data.filter(item => item.estatus === statusFilter)
//       : data

//     // Crear las cabeceras del CSV
//     const headers = ["CÓDIGO", "NOMBRE", "IDENTIFICACIÓN", "CORREO ELECTRÓNICO", "ESTATUS"]
    
//     // Convertir los datos a formato CSV
//     const csvContent = [
//       headers.join(','),
//       ...dataToExport.map(row => [
//         row.codigo,
//         row.nombre,
//         row.identificacion,
//         row.correo,
//         row.estatus
//       ].join(','))
//     ].join('\n')
    
//     // Crear el blob y descargar
//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
//     const url = URL.createObjectURL(blob)
//     const link = document.createElement('a')
//     link.setAttribute('href', url)
//     link.setAttribute('download', 'tarjetahabientes.csv')
//     link.style.visibility = 'hidden'
//     document.body.appendChild(link)
//     link.click()
//     document.body.removeChild(link)
//   }
  
//   // Define columns
//   const columns = useMemo(() => [
//     columnHelper.accessor('codigo', {
//       header: 'CÓDIGO',
//       cell: ({ row }) => (
//         <Typography className='font-medium' color='text.primary'>
//           {row.original.codigo}
//         </Typography>
//       )
//     }),
//     columnHelper.accessor('nombre', {
//       header: 'NOMBRE',
//       cell: ({ row }) => (
//         <Typography className='font-medium' color='text.primary'>
//           {row.original.nombre}
//         </Typography>
//       )
//     }),
//     columnHelper.accessor('identificacion', {
//       header: 'IDENTIFICACIÓN',
//       cell: ({ row }) => (
//         <Typography className='font-medium' color='text.primary'>
//           {row.original.identificacion}
//         </Typography>
//       )
//     }),
//     columnHelper.accessor('correo', {
//       header: 'CORREO ELECTRÓNICO',
//       cell: ({ row }) => (
//         <Typography className='font-medium' color='text.primary'>
//           {row.original.correo}
//         </Typography>
//       )
//     }),
//     columnHelper.accessor('estatus', {
//       header: 'ESTATUS',
//       cell: ({ row }) => (
//         <Chip 
//           label={row.original.estatus}
//           color={row.original.estatus === 'Activo' ? 'success' : 'error'}
//           size="small"
//           variant="outlined"
//         />
//       )
//     })
//   ], [])

//   // Get filtered data based on status filter
//   const filteredData = useMemo(() => {
//     if (!statusFilter) return data
//     return data.filter(item => item.estatus === statusFilter)
//   }, [data, statusFilter])

//   // Table configuration
//   const table = useReactTable({
//     data: filteredData,
//     columns,
//     filterFns: { fuzzy: fuzzyFilter },
//     state: {
//       rowSelection,
//       globalFilter
//     },
//     initialState: {
//       pagination: {
//         pageSize: params.rows
//       }
//     },
//     enableRowSelection: true,
//     globalFilterFn: fuzzyFilter,
//     onRowSelectionChange: setRowSelection,
//     getCoreRowModel: getCoreRowModel(),
//     onGlobalFilterChange: setGlobalFilter,
//     getFilteredRowModel: getFilteredRowModel(),
//     getSortedRowModel: getSortedRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//     getFacetedRowModel: getFacetedRowModel(),
//     getFacetedUniqueValues: getFacetedUniqueValues(),
//     getFacetedMinMaxValues: getFacetedMinMaxValues()
//   })

//   return (
//     <Card>
//       {/* Table header with controls */}
//       <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 2, alignItems: 'center' }}>
//         <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
//           <Box sx={{ mr: 2 }}>
//             <CustomTextField
//               select
//               value={params.rows.toString()}
//               onChange={(e) => setParams(prev => ({ ...prev, rows: Number(e.target.value) }))}
//               sx={{ width: '70px' }}
//             >
//               <MenuItem value="10">10</MenuItem>
//               <MenuItem value="25">25</MenuItem>
//               <MenuItem value="50">50</MenuItem>
//               <MenuItem value="100">100</MenuItem>
//             </CustomTextField>
//           </Box>
          
//           <Box sx={{ mx: 2 }}>
//             <CustomTextField
//               select
//               label="Estado"
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               sx={{ minWidth: '120px' }}
//             >
//               <MenuItem value="">Todos</MenuItem>
//               <MenuItem value="Activo">Activo</MenuItem>
//               <MenuItem value="Inactivo">Inactivo</MenuItem>
//             </CustomTextField>
//           </Box>
          
//           <Box>
//             <CustomTextField
//               placeholder="Buscar"
//               value={globalFilter || ''}
//               onChange={e => setGlobalFilter(e.target.value)}
//               sx={{ width: '200px' }}
//               InputProps={{
//                 endAdornment: (
//                   <IconButton size="small">
//                     <SearchIcon />
//                   </IconButton>
//                 )
//               }}
//             />
//           </Box>
//         </Box>
        
//         <Button 
//           variant="outlined" 
//           startIcon={<FileDownloadIcon />}
//           onClick={handleExport}
//         >
//           Exportar
//         </Button>
//       </Box>
      
//       {/* Table */}
//       <div className='overflow-x-auto'>
//         <table className={tableStyles.table}>
//           <thead>
//             {table.getHeaderGroups().map(headerGroup => (
//               <tr key={headerGroup.id}>
//                 {headerGroup.headers.map(header => (
//                   <th key={header.id}>
//                     {header.isPlaceholder ? null : (
//                       <div
//                         className={classnames({
//                           'flex items-center': header.column.getIsSorted(),
//                           'cursor-pointer select-none': header.column.getCanSort()
//                         })}
//                         onClick={header.column.getToggleSortingHandler()}
//                       >
//                         {flexRender(header.column.columnDef.header, header.getContext())}
//                         {{
//                           asc: <i className='tabler-chevron-up text-xl' />,
//                           desc: <i className='tabler-chevron-down text-xl' />
//                         }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
//                       </div>
//                     )}
//                   </th>
//                 ))}
//               </tr>
//             ))}
//           </thead>
//           {table.getFilteredRowModel().rows.length === 0 ? (
//             <tbody>
//               <tr>
//                 <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
//                   No hay datos disponibles
//                 </td>
//               </tr>
//             </tbody>
//           ) : (
//             <tbody>
//               {table
//                 .getRowModel()
//                 .rows.slice(0, table.getState().pagination.pageSize)
//                 .map(row => {
//                   return (
//                     <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
//                       {row.getVisibleCells().map(cell => (
//                         <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
//                       ))}
//                     </tr>
//                   )
//                 })}
//             </tbody>
//           )}
//         </table>
//       </div>

//       {/* Pagination */}
//       <TablePagination
//         component={() => (
//           <TablePaginationComponentv2
//             table={table as unknown as Table<unknown>}
//             total={Number(params.total)}
//             onChange={(newPage) => setParams(prev => ({ ...prev, page: newPage }))}
//             selectedPage={params.page}
//           />
//         )}
//         count={filteredData.length}
//         rowsPerPage={table.getState().pagination.pageSize}
//         page={table.getState().pagination.pageIndex}
//         onPageChange={(_, page) => {
//           table.setPageIndex(page)
//           setParams(prev => ({ ...prev, page }))
//         }}
//         onRowsPerPageChange={e => {
//           const newSize = Number(e.target.value)
//           table.setPageSize(newSize)
//           setParams(prev => ({ ...prev, rows: newSize }))
//         }}
//       />
//     </Card>
//   )
// }

// export default TarjetahabienteTable
