// 'use client'

// // React Imports
// import { useState, useEffect, useMemo } from 'react'

// // Next Imports
// // import Link from 'next/link'
// // import { useParams } from 'next/navigation'

// // MUI Imports
// import Card from '@mui/material/Card'

// // import Button from '@mui/material/Button'
// import Typography from '@mui/material/Typography'
// import Checkbox from '@mui/material/Checkbox'
// import MenuItem from '@mui/material/MenuItem'
// import Grid from '@mui/material/Grid'

// import TablePagination from '@mui/material/TablePagination'

// import type { TextFieldProps } from '@mui/material/TextField'

// // Third-party Imports
// import classnames from 'classnames'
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
// import type { ColumnDef, FilterFn } from '@tanstack/react-table'
// import type { RankingInfo } from '@tanstack/match-sorter-utils'

// // Type Imports
// import TablePaginationComponent from '@components/TablePaginationComponent'

// // import type { ThemeColor } from '@core/types'
// import type { ReferidoType } from '@/types/apps/Referimientos/ReferidoType'

// // import type { Locale } from '@configs/i18n'

// // Component Imports

// import CustomTextField from '@core/components/mui/TextField'

// // Util Imports
// // import { getLocalizedUrl } from '@/utils/i18n'

// // Style Imports
// import tableStyles from '@core/styles/table.module.css'
// import { GetReferidos } from '@/libs/ReferimientosAPi/ReferimientosRequest'
// import { Drawer, IconButton } from '@mui/material'
// import { useParams } from 'next/navigation'
// import { TraduccionPages } from '@/utils/TraduccionPages'
// import { useTour } from '@reactour/tour'

// declare module '@tanstack/table-core' {
//   interface FilterFns {
//     fuzzy: FilterFn<unknown>
//   }
//   interface FilterMeta {
//     itemRank: RankingInfo
//   }
// }

// type ProductsTypesWithAction = ReferidoType & {
//   action?: string
// }

// const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
//   // Rank the item
//   const itemRank = rankItem(row.getValue(columnId), value)

//   // Store the itemRank info
//   addMeta({
//     itemRank
//   })

//   // Return if the item should be filtered in/out
//   return itemRank.passed
// }

// const DebouncedInput = ({
//   value: initialValue,
//   onChange,
//   debounce = 500,
//   ...props
// }: {
//   value: string | number
//   onChange: (value: string | number) => void
//   debounce?: number
// } & Omit<TextFieldProps, 'onChange'>) => {
//   // States
//   const [value, setValue] = useState(initialValue)

//   useEffect(() => {
//     setValue(initialValue)
//   }, [initialValue])

//   useEffect(() => {
//     const timeout = setTimeout(() => {
//       onChange(value)
//     }, debounce)

//     return () => clearTimeout(timeout)
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [value])

//   return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
// }

// const columnHelper = createColumnHelper<ProductsTypesWithAction>()

// type Props = {
//   open: boolean
//   setOpen: (open: boolean) => void
//   titulo: string
//   userId: string
// }

// const DetallesReferidos = ({ open, setOpen, titulo, userId }: Props) => {
//   // param = useParams()

//   const { setCurrentStep, currentStep } = useTour()

//   useEffect(() => {
//     if (open && currentStep < 6) {
//       setCurrentStep(6)
//     }
//   }, [open])

//   const params = useParams()
//   const [rowSelection, setRowSelection] = useState({})
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   const [globalFilter, setGlobalFilter] = useState('')

//   const [data, setData] = useState<Array<ReferidoType>>([])

//   const handleOpen = () => {
//     setOpen(false)
//     setCurrentStep(7)
//   }

//   useEffect(() => {
//     GetReferidos(userId).then(response => {
//       if (Array.isArray(response)) {
//         setData(response)
//       }
//     })
//   }, [open])

//   const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
//     () => [
//       {
//         id: 'select',
//         header: ({ table }) => (
//           <Checkbox
//             {...{
//               checked: table.getIsAllRowsSelected(),
//               indeterminate: table.getIsSomeRowsSelected(),
//               onChange: table.getToggleAllRowsSelectedHandler()
//             }}
//           />
//         ),
//         cell: ({ row }) => (
//           <Checkbox
//             {...{
//               checked: row.getIsSelected(),
//               disabled: !row.getCanSelect(),
//               indeterminate: row.getIsSomeSelected(),
//               onChange: row.getToggleSelectedHandler()
//             }}
//           />
//         )
//       },

//       columnHelper.accessor('nombre', {
//         header: TraduccionPages(params).Referimiento.ReferidosTablaDetalles.referido,
//         cell: ({ row }) => (
//           <div className='flex items-center gap-3'>
//             <div className='flex flex-col'>
//               <Grid container>
//                 <Grid item xs={12}>
//                   <Typography className='font-medium' color='text.primary'>
//                     {row.original.}
//                   </Typography>
//                 </Grid>
//                 <Grid item>
//                   <Typography className='font-medium' color='text.secundary'>
//                     {row.original.correo}
//                   </Typography>
//                 </Grid>
//               </Grid>
//             </div>
//           </div>
//         )
//       }),
//       columnHelper.accessor('telefono', {
//         header: TraduccionPages(params).Referimiento.ReferidosTablaDetalles.telefono,
//         cell: ({ row }) => (
//           <div className='flex items-center gap-3'>
//             <div className='flex flex-col'>
//               <Typography className='font-medium' color='text.primary'>
//                 {row.original.telefono}
//               </Typography>
//             </div>
//           </div>
//         )
//       }),
//       columnHelper.accessor('codigo', {
//         header: TraduccionPages(params).Referimiento.ReferidosTablaDetalles.codigo,
//         cell: ({ row }) => (
//           <div className='flex items-center gap-3'>
//             <div className='flex flex-col'>
//               <Typography className='font-medium' color='text.primary'>
//                 {row.original.codigo}
//               </Typography>
//             </div>
//           </div>
//         )
//       }),
//       columnHelper.accessor('porcentaje_referido', {
//         header: TraduccionPages(params).Referimiento.ReferidosTablaDetalles.porcentaje_referido,
//         cell: ({ row }) => (
//           <div className='flex items-center gap-3'>
//             <div className='flex flex-col'>
//               <Typography className='font-medium' color='text.primary'>
//                 {row.original.porcentaje_referido == undefined || null ? 0 : row.original.porcentaje_referido}
//               </Typography>
//             </div>
//           </div>
//         )
//       })
//     ],
//     []
//   )

//   const table = useReactTable({
//     data: data as ReferidoType[],
//     columns,
//     filterFns: {
//       fuzzy: fuzzyFilter
//     },
//     state: {
//       rowSelection,
//       globalFilter
//     },
//     initialState: {
//       pagination: {
//         pageSize: 10
//       }
//     },
//     enableRowSelection: true, //enable row selection for all rows
//     // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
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
//     <Drawer
//       open={open}
//       anchor='right'
//       variant='temporary'
//       onClose={handleOpen}
//       ModalProps={{ keepMounted: true }}
//       sx={{ '& .MuiDrawer-paper': { width: { xs: 532, sm: 632 } } }}
//     >
//       {/* <div className='flex items-center justify-between plb-5 pli-6'>
//         <Typography variant='h5'>{titulo}</Typography>
//         <IconButton>
//           <i className='tabler-x text-textPrimary' />
//         </IconButton>
//       </div> */}
//       <Card className='step-7'>
//         <div className='flex items-center justify-between pl-5 pt-5'>
//           <Typography variant='h5'>{titulo}</Typography>
//           <IconButton onClick={handleOpen}>
//             <i className='tabler-x text-textPrimary' />
//           </IconButton>
//         </div>

//         <div className='flex justify-between flex-col items-start md:items-center md:flex-row px-5 pt-1 pb-6'>
//           <div className='flex items-center justify-between'>
//             <div className='flex items-center gap-2'>
//               <DebouncedInput
//                 value={globalFilter ?? ''}
//                 onChange={value => setGlobalFilter(String(value))}
//                 placeholder={TraduccionPages(params).Referimiento.ReferidosTablaDetalles.buscar}
//                 className='is-[250px]'
//               />
//             </div>
//           </div>
//           <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center'>
//             <CustomTextField
//               select
//               value={table.getState().pagination.pageSize}
//               onChange={e => table.setPageSize(Number(e.target.value))}
//               className='is-[70px]'
//             >
//               <MenuItem value='10'>10</MenuItem>
//               <MenuItem value='25'>25</MenuItem>
//               <MenuItem value='50'>50</MenuItem>
//             </CustomTextField>
//           </div>
//         </div>
//         <div className='overflow-x-auto'>
//           <table className={tableStyles.table}>
//             <thead>
//               {table.getHeaderGroups().map(headerGroup => (
//                 <tr key={headerGroup.id}>
//                   {headerGroup.headers.map(header => (
//                     <th key={header.id}>
//                       {header.isPlaceholder ? null : (
//                         <>
//                           <div
//                             className={classnames({
//                               'flex items-center': header.column.getIsSorted(),
//                               'cursor-pointer select-none': header.column.getCanSort()
//                             })}
//                             onClick={header.column.getToggleSortingHandler()}
//                           >
//                             {flexRender(header.column.columnDef.header, header.getContext())}
//                             {{
//                               asc: <i className='tabler-chevron-up text-xl' />,
//                               desc: <i className='tabler-chevron-down text-xl' />
//                             }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
//                           </div>
//                         </>
//                       )}
//                     </th>
//                   ))}
//                 </tr>
//               ))}
//             </thead>
//             {table.getFilteredRowModel().rows.length === 0 ? (
//               <tbody>
//                 <tr>
//                   <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
//                     No data available
//                   </td>
//                 </tr>
//               </tbody>
//             ) : (
//               <tbody>
//                 {table
//                   .getRowModel()
//                   .rows.slice(0, table.getState().pagination.pageSize)
//                   .map(row => {
//                     return (
//                       <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
//                         {row.getVisibleCells().map(cell => (
//                           <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
//                         ))}
//                       </tr>
//                     )
//                   })}
//               </tbody>
//             )}
//           </table>
//         </div>
//         <TablePagination
//           component={() => <TablePaginationComponent table={table} />}
//           count={table.getFilteredRowModel().rows.length}
//           rowsPerPage={table.getState().pagination.pageSize}
//           page={table.getState().pagination.pageIndex}
//           onPageChange={(_, page) => {
//             table.setPageIndex(page)
//           }}
//           onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
//         />
//       </Card>
//     </Drawer>
//   )
// }

// export default DetallesReferidos
