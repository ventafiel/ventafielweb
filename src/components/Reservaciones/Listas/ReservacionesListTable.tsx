// 'use client'

// // React Imports
// import { useEffect, useState, useMemo } from 'react'

// // Next Imports
// // import Link from 'next/link'

// // MUI Imports
// import Card from '@mui/material/Card'
// import Typography from '@mui/material/Typography'
// import TablePagination from '@mui/material/TablePagination'
// import type { TextFieldProps } from '@mui/material/TextField'
// import MenuItem from '@mui/material/MenuItem'
// import AddReservacionDrawer from './AddReservacionDrawer'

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
// import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'

// // Component Imports
// import AddUserDrawer from './AddUserDrawer'
// import TablePaginationComponent from '@components/TablePaginationComponent'
// import CustomTextField from '@core/components/mui/TextField'

// // Util Imports

// // Style Imports
// import tableStyles from '@core/styles/table.module.css'
// import Buttonexport from '@/components/utils/Buttonexport'
// import { CardContent } from '@mui/material'
// import { TraduccionPages } from '@/utils/TraduccionPages'
// import { useParams } from 'next/navigation'
// import ButtonCrear from '@/components/E-Commerce/Categoria/ButtonCrear'
// import OptionMenu from '@/@core/components/option-menu'

// declare module '@tanstack/table-core' {
//   interface FilterFns {
//     fuzzy: FilterFn<unknown>
//   }
//   interface FilterMeta {
//     itemRank: RankingInfo
//   }
// }

// type ReservacionesTypeWithAction = ReservacionesType & {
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

// // Vars

// // Column Definitions
// const columnHelper = createColumnHelper<ReservacionesTypeWithAction>()



// const UserListTable = ({ tableData, tipo_negocio }: { tableData: any, tipo_negocio: number }) => {
//   const params = useParams()

//   // States
//   const [addUserOpen, setAddUserOpen] = useState(false)
//   const [rowSelection, setRowSelection] = useState({})
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   const [data, setData] = useState([tableData])
//   const [globalFilter, setGlobalFilter] = useState('')

//   useEffect(()=> {
//     setData(...[tableData])
//   })

//   const DrawerOptions = (resp: any) => {
//     if(resp == 1){
//       return <ButtonCrear buttonTitle={TraduccionPages(params)?.Reseervaciones.ListadoTabla.boton} Dialog={AddReservacionDrawer} />
//     }
//     else if(resp == 2){
//       return <ButtonCrear buttonTitle={TraduccionPages(params)?.Reseervaciones.ListadoTabla.boton} Dialog={AddReservacionDrawer} />
//     }
//     else {
//       return <ButtonCrear buttonTitle={TraduccionPages(params)?.Reseervaciones.ListadoTabla.boton} Dialog={AddReservacionDrawer} />
//     }
//   }

//   // Hooks

//   const columns = useMemo<ColumnDef<ReservacionesTypeWithAction, any>[]>(
//     () => [
//       columnHelper.accessor('id', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.id,
//         cell: ({ row }) => (
//           <div>
//              <div style={{ display: 'inline-block', marginRight: '10px' }}>
//                   <OptionMenu 
//                    iconClassName='text-[22px] text-textSecondary'
//                    options={[
//                     {
//                       text: 'Editar',
//                       icon: 'tabler-edit text-[22px]',
//                       linkProps: {
//                         className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary',
//                       },
//                     }
//                    ]}/>
//              </div>

//              <div style={{ display: 'inline-block' }}>
//              <Typography className='capitalize' color='primary'>
//            {row.original.id}
//           </Typography>
//               </div>
//           </div>


//         )
//       }),
//       columnHelper.accessor('title', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.Title,
//         cell: ({ row }) => (
//           <Typography className='capitalize' color='text.primary'>
//             {row.original.title}
//           </Typography>
//         )
//       }),
//       columnHelper.accessor('description', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.Descripcion,
//         cell: ({ row }) => (
//           <Typography className='capitalize' color='text.primary'>
//             {row.original.description}
//           </Typography>
//         )
//       }),
//       columnHelper.accessor('startDate', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.fecha,
//         cell: ({ row }) => (
//           <Typography className='capitalize' color='text.primary'>
//             {row.original}
//           </Typography>
//         )
//       }),
//       columnHelper.accessor('duracion', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.duracion,
//         cell: ({ row }) => (
//           <Typography className='capitalize' color='text.primary'>
//             {row.original.duracion+" h"}
//           </Typography>
//         )
//       }),
//       columnHelper.accessor('eventType', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.EventType,
//         cell: ({ row }) => (
//           <Typography className='capitalize' color='text.primary'>
//             {row.original.eventType}
//           </Typography>
//         )
//       }),
//       columnHelper.accessor('isEnable', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.isEnable,
//         cell: ({ row }) => (
//           <Typography className='capitalize' color='text.primary'>
//             {row.original.isEnable == true ? 'Si' : 'No'}
//           </Typography>
//         )
//       }),
//       columnHelper.accessor('executed', {
//         header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.Execute,
//         cell: ({ row }) => (
//           <Typography className='capitalize' color='text.primary'>
//             {row.original.executed == true ? 'Si' : 'No'}
//           </Typography>
//         )
//       })
//     ],
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//     []
//   )

//   const table = useReactTable({
//     data: data as any,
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
//     <>
//       <Card>
//         <CardContent>
//           <Typography
//             variant='h1' // Cambia el tamaño de la letra a un tamaño grande (h4)
//             fontWeight='bold' // Aplica negritas al texto
//             className='font-medium'
//             color='text.primary'
//           >
//             {TraduccionPages(params)?.Reseervaciones.ListadoTabla.Title}
//           </Typography>
//         </CardContent>
//         <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
//           <CustomTextField
//             select
//             value={table.getState().pagination.pageSize}
//             onChange={e => table.setPageSize(Number(e.target.value))}
//             className='is-[70px]'
//           >
//             <MenuItem value='10'>10</MenuItem>
//             <MenuItem value='25'>25</MenuItem>
//             <MenuItem value='50'>50</MenuItem>
//           </CustomTextField>
//           <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
//             <DebouncedInput
//               value={globalFilter ?? ''}
//               onChange={value => setGlobalFilter(String(value))}
//               placeholder='Buscar'
//               className='is-full sm:is-auto'
//             />

//             <Buttonexport data={data} />
//             {DrawerOptions(tipo_negocio)}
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
//         />
//       </Card>
//       <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} />
//     </>
//   )
// }

// export default UserListTable
