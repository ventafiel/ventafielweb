// 'use client'

// import React, { useMemo, useState, useEffect } from 'react'
// import Typography from '@mui/material/Typography'
// import TablePagination from '@mui/material/TablePagination'
// import Card from '@mui/material/Card'
// import Checkbox from '@mui/material/Checkbox'
// import IconButton from '@mui/material/IconButton'
// import Menu from '@mui/material/Menu'
// import MenuItem from '@mui/material/MenuItem'
// import Avatar from '@mui/material/Avatar'
// import MoreVertIcon from '@mui/icons-material/MoreVert'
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
// import { Box } from '@mui/material'

// export type Usuario = {
//   id: number
//   nombre: string
//   correo: string
//   telefono: string
//   direccion: string
//   habilitado: boolean
//   avatar?: string
// }

// // Fuzzy filter for global search
// export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
//   const itemRank = rankItem(String(row.getValue(columnId)), String(value))
  
//   addMeta({ itemRank })

//   return itemRank.passed
// }

// // Column Helper
// const columnHelper = createColumnHelper<Usuario>()

// interface UsuariosTableProps {
//   data: Usuario[]
//   searchTerm: string
// }

// const UsuariosTable: React.FC<UsuariosTableProps> = ({ data, searchTerm }) => {
//   const [rowSelection, setRowSelection] = useState({})
//   const [globalFilter, setGlobalFilter] = useState(searchTerm)
//   const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
//   const [selectedRowId, setSelectedRowId] = useState<number | null>(null)

//   const [params, setParams] = useState({
//     rows: 10,
//     page: 0,
//     total: '0'
//   })

//   useEffect(() => {
//     setGlobalFilter(searchTerm)
//   }, [searchTerm])

//   useEffect(() => {
//     setParams(prev => ({
//       ...prev,
//       total: data.length.toString()
//     }))
//   }, [data])

//   const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, rowId: number) => {
//     setAnchorEl(event.currentTarget)
//     setSelectedRowId(rowId)
//   }

//   const handleMenuClose = () => {
//     setAnchorEl(null)
//     setSelectedRowId(null)
//   }

//   const handleMenuSelect = (option: string) => {
//     console.log(`Select ${option}`)
//     handleMenuClose()
//   }

//   const columns = useMemo(() => [
//     {
//       id: 'select',
//       header: ({ table }: { table: any }) => (
//         <Checkbox
//           checked={table.getIsAllRowsSelected()}
//           indeterminate={table.getIsSomeRowsSelected()}
//           onChange={table.getToggleAllRowsSelectedHandler()}
//         />
//       ),
//       cell: ({ row }: { row: any }) => (
//         <Checkbox
//           checked={row.getIsSelected()}
//           onChange={row.getToggleSelectedHandler()}
//         />
//       ),
//       enableSorting: false
//     },
//     columnHelper.accessor('nombre', {
//       header: 'NOMBRE',
//       cell: ({ row }) => (
//         <Box sx={{ display: 'flex', alignItems: 'center' }}>
//           <Avatar src={row.original.avatar} alt={row.original.nombre} sx={{ width: 40, height: 40, mr: 2 }} />
//           <Typography className='font-medium' color='text.primary'>
//             {row.original.nombre}
//           </Typography>
//         </Box>
//       )
//     }),
//     columnHelper.accessor('correo', {
//       header: 'CORREO',
//       cell: ({ row }) => (
//         <Typography className='font-medium' color='text.primary'>
//           {row.original.correo}
//         </Typography>
//       )
//     }),
//     columnHelper.accessor('telefono', {
//       header: 'TELÉFONO',
//       cell: ({ row }) => (
//         <Typography className='font-medium' color='text.primary'>
//           {row.original.telefono}
//         </Typography>
//       )
//     }),
//     columnHelper.accessor('direccion', {
//       header: 'DIRECCIÓN',
//       cell: ({ row }) => (
//         <Typography className='font-medium' color='text.primary'>
//           {row.original.direccion}
//         </Typography>
//       )
//     }),
//     columnHelper.accessor('habilitado', {
//       header: 'HABILITADO',
//       cell: ({ row }) => (
//         <Typography
//           className='font-medium'
//           sx={{ color: row.original.habilitado ? 'green' : 'gray' }}
//         >
//           {row.original.habilitado ? 'Sí' : 'No'}
//         </Typography>
//       )
//     }),
//     {
//       id: 'actions',
//       header: '',
//       cell: ({ row }: { row: any }) => (
//         <div>
//           <IconButton onClick={(event) => handleMenuOpen(event, row.original.id)}>
//             <MoreVertIcon />
//           </IconButton>
//           <Menu
//             anchorEl={anchorEl}
//             open={Boolean(anchorEl) && selectedRowId === row.original.id}
//             onClose={handleMenuClose}
//           >
//             <MenuItem onClick={() => handleMenuSelect('1')}>Select 1</MenuItem>
//             <MenuItem onClick={() => handleMenuSelect('2')}>Select 2</MenuItem>
//             <MenuItem onClick={() => handleMenuSelect('3')}>Select 3</MenuItem>
//           </Menu>
//         </div>
//       ),
//       enableSorting: false
//     }
//   ], [anchorEl, selectedRowId])

//   const table = useReactTable({
//     data,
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
//                 .map(row => (
//                   <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
//                     {row.getVisibleCells().map(cell => (
//                       <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
//                     ))}
//                   </tr>
//                 ))}
//             </tbody>
//           )}
//         </table>
//       </div>

//       <TablePagination
//         component={() => (
//           <TablePaginationComponentv2
//             table={table as unknown as Table<unknown>}
//             total={Number(params.total)}
//             onChange={(newPage) => setParams(prev => ({ ...prev, page: newPage }))}
//             selectedPage={params.page}
//           />
//         )}
//         count={data.length}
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

// export default UsuariosTable
