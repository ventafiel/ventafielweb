

'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Checkbox from '@mui/material/Checkbox'
// import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'

// import Tooltip from '@mui/material/Tooltip'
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

// Type Imports
import type { ThemeColor } from '@core/types'

// import type { InvoiceType } from '@/types/apps/invoiceTypes'
// import type { Locale } from '@configs/i18n'
import type { ReasonForComplaint } from './SettingsType'

// Component Imports
import OptionMenu from '@core/components/option-menu'

// import CustomAvatar from '@core/components/mui/Avatar'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import SettingsStatusSelector from '../Complaints/Filters/SettingsStatusSelector'

// Request Imporst
import {GetReasonsComplaints, ChangeReasonsForComplaintsStatus, DeleteReasonsForComplaints} from '@/libs/Ecommerce/ComplaintsRequests'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// import fake-db
// import { db } from '@/fake-db/apps/invoice'
import {  Chip, Divider, } from '@mui/material'

// import spacing from '../../../../@core/theme/spacing';
// import typography from '../../../../@core/theme/overrides/typography';
// import { text } from 'stream/consumers'
// import { Skin } from '../../../../@core/types';
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import Buttonexport from '@/components/utils/Buttonexport'
import { ACTION_IDS } from '@/const/actionIds'

// import YearSelector from '@/components/Years, Moths & Days selectors/YearSelector'
// import MonthSelector from '@/components/Years, Moths & Days selectors/MonthSelector'
// import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
// import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
// import ComplainsStatusSelector from '@/components/E-Commerce/Satisfaction/Complaints/Filters/ComplainsStatusSelector'
// import DetailsDialog from '@/components/E-Commerce/Satisfaction/Complaints/Details/DetailsDialog'
// import { useEffectOnce } from 'react-use'
import ComplaintsSttingsForm from './ComplaintsSttingsForm'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ReasonTypewithAction = ReasonForComplaint & {
  action?: string
}

type ReasonStatusObj = {
  [key: number]: {
    label: String,
    icon: string
    color: ThemeColor
  }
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

// Vars
const ReasonStatusObj: ReasonStatusObj = {
  0: { label: 'Inactivo', color: 'secondary', icon: 'tabler-x' },
  1: { label: 'Activo', color: 'success', icon: 'tabler-check' }
}

// Column Definitions
const columnHelper = createColumnHelper<ReasonTypewithAction>()

 const ComplaintsSettings = () => {

const [reasonStatus, setReasonStatus] = useState<number|null>()
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<ReasonForComplaint[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [open, setOpen] = useState(false);
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [actionForSttingsForm, setActionForSttingsForm] = useState<string>('');
  const [rowToEdit, setRowToEdit] = useState<ReasonTypewithAction>();

  // Hooks
  // const { lang: locale } = useParams()


  useEffect(() => {
    GetReasonsData();
  }, [])

  useEffect(() => {
    GetReasonsData(reasonStatus);
  }, [reasonStatus, setReasonStatus])

  // Functions

  const GetReasonsData = async (status?: number|null) => {
    const params = {
      empresaId: valor.empresaId,
      status: status
    }

    const reasonData: ReasonForComplaint[] = await GetReasonsComplaints(params)

    setData(reasonData)
  }

  // const OpenMotiveCreationDialog = () => {
  //   setOpen(true);
  // }

  // const CloseMotiveCreationDialog = () => {
  //   setOpen(false);
  // }

  const OpenReasonFormDialog = (action: string, row?: ReasonTypewithAction) => {
    setRowToEdit(row)
    setActionForSttingsForm(action)
    setOpen(true);
  }

  const CloseReasonFormDialog = () => {
    setOpen(false);
  }

  const ChangeReasonStatus = (reasonId: number, status: boolean) => {
    const params = {
      reasonId: reasonId,
      empresaId: valor.empresaId,
      status: !status
    }

    ChangeReasonsForComplaintsStatus(params)
    .then(() => {
      GetReasonsData(reasonStatus);
    })
  }

  const DeleteReasonStatus = (reasonId: number) => {
    const params = {
      reasonId: reasonId,
      empresaId: valor.empresaId,
      status: !status
    }

    DeleteReasonsForComplaints(params)
    .then(() => {
      GetReasonsData(reasonStatus);
    })
  }

  const OnSettingStatusChange = (value: number|null) => {
    setReasonStatus(value)
  }

  const updateTable = () => {
    GetReasonsData(reasonStatus);
  }

  const columns = useMemo<ColumnDef<ReasonTypewithAction, any>[]>(
    () => [
      // {
      //   id: 'select',
      //   header: ({ table }) => (
      //     <Checkbox
      //       {...{
        //         checked: table.getIsAllRowsSelected(),
      //         indeterminate: table.getIsSomeRowsSelected(),
      //         onChange: table.getToggleAllRowsSelectedHandler()
      //       }}
      //     />
      //   ),
      //   cell: ({ row }) => (
      //     <Checkbox
      //       {...{
      //         checked: row.getIsSelected(),
      //         disabled: !row.getCanSelect(),
      //         indeterminate: row.getIsSomeSelected(),
      //         onChange: row.getToggleSelectedHandler()
      //       }}
      //     />
      //   )
      // },
      columnHelper.accessor('action', {
        header: 'ACCIONES',
        cell: ({ row }) => (
          <div className='flex items-center'>
            {/* <IconButton>
              <i className='tabler-trash text-textSecondary' />
            </IconButton>
            <IconButton>
              <Link
                href={getLocalizedUrl(`apps/invoice/preview/${row.original.id}`, locale as Locale)}
                className='flex'
              >
                <i className='tabler-eye text-textSecondary' />
              </Link>
            </IconButton> */}
            <OptionMenu
              iconButtonProps={{ size: 'medium' }}
              iconClassName='text-textSecondary'
              options={[
                {
                  text: 'Editar',
                  icon: 'tabler-edit',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      OpenReasonFormDialog('EDITAR', row.original);
                    }
                  }
                },
                {
                  text: 'Cambiar Estado',
                  icon: 'tabler-switch',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      ChangeReasonStatus(row.original.id, row.original.isActive);
                    }
                  }

                },
                {
                  text: 'Eliminar',
                  icon: 'tabler-trash',
                 menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      DeleteReasonStatus(row.original.id);
                    }
                  }
                }
              ]}
              />
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('reasonType', {
        header: /*TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente*/"TIPO DE MOTIVO",
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.reasonType}
              </Typography>

            </div>
          </div>
        ),
        enableSorting: true
      }),
      columnHelper.accessor('isActive', {
        header: 'Status',
        cell: ({ row }) => (

            <Chip
              label={ReasonStatusObj[row.original.isActive === true? 1 : 0].label}

              //style={{ backgroundColor: invoiceStatusObj[row.original.invoiceStatus].color, color: invoiceStatusObj[row.original.invoiceStatus].color }}

              color={ReasonStatusObj[row.original.isActive === true? 1 : 0].color }
              size='small'
              variant='tonal'
              icon={<i className={classnames('bs-4 is-4', ReasonStatusObj[row.original.isActive === true? 1 : 0].icon)} />}
            >

            </Chip>

        )
      }),
      columnHelper.accessor('description', {
        header: /*TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente*/"DESCRIPCION",
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.description}
              </Typography>

            </div>
          </div>
        ),
        enableSorting: true
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as ReasonForComplaint[],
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
        pageSize: 6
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

  // useEffect(() => {
  //   const filteredData = invoiceData?.filter(invoice => {
  //     if (status && invoice.invoiceStatus.toLowerCase().replace(/\s+/g, '-') !== status) return false

  //     return true
  //   })

  //   setData(filteredData)
  // }, [status, invoiceData, setData])

  // const getAvatar = (params: Pick<OrdenType, 'imagenCliente' | 'Cliente'>) => {
  //   const { imagenCliente } = params

  //   if (imagenCliente) {
  //     return <CustomAvatar src={imagenCliente} skin='light' size={34} />
  //   } else {
  //     return <CustomAvatar skin='light' size={34}></CustomAvatar>
  //   }
  // }

  return (
    <Card>
      <CardHeader title='Lista de tipos de Reclamaciones'/>

      <CardContent className='flex justify-between flex-wrap items-start gap-4'>
        <div className='flex items-center justify-between gap-4'>

          <div className='flex items-center gap-2'>
            <SettingsStatusSelector SetReasonSettingsStatus={OnSettingStatusChange} showOptionAll={true}/>
          </div>

        </div>
        <Divider />
      </CardContent>
      <CardContent className='flex justify-between flex-wrap items-start gap-4'>
        <div className='flex flex-col sm:flex-row max-sm:is-full items-start sm:items-center gap-4'>
          <Typography className='hidden sm:block'>Show</Typography>
            <CustomTextField
              select
              value={table.getState().pagination.pageSize}
              onChange={e => table.setPageSize(Number(e.target.value))}
              className='is-[70px]'
            >
              <MenuItem value='6'>10</MenuItem>
              <MenuItem value='24'>50</MenuItem>
              <MenuItem value='50'>100</MenuItem>
            </CustomTextField>


        </div>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder='Search Invoice'
            className='max-sm:is-full sm:is-[250px]'
          />
          </div>
          <div className='step-4'>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ORDENES}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
          </div>
          <Button
            variant='contained'
            startIcon={<i className='tabler-plus' />}
            onClick={() => OpenReasonFormDialog('CREAR')}
            className='max-sm:is-full'
          >
            Crear Motivo De Queja
          </Button>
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
      <ComplaintsSttingsForm 
        openDialog={open} 
        SetDialogClose={CloseReasonFormDialog} 
        action={actionForSttingsForm}
        UpdateComplaintSettingsTable={updateTable}
        EditingData={rowToEdit}
      />
    </Card>
  )
}

export default ComplaintsSettings
