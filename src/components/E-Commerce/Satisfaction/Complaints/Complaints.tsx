

'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent'
import { CircularProgress, Menu, MenuItem } from '@mui/material'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Checkbox from '@mui/material/Checkbox'
// import IconButton from '@mui/material/IconButton'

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
import type { Locale } from '@configs/i18n'

// Component Imports
import OptionMenu from '@core/components/option-menu'
import CustomAvatar from '@core/components/mui/Avatar'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// import fake-db
// import { db } from '@/fake-db/apps/invoice'
import { Chip, Divider } from '@mui/material'

// import spacing from '../../../../@core/theme/spacing';
// import typography from '../../../../@core/theme/overrides/typography';
// import { text } from 'stream/consumers'
// import { Skin } from '../../../../@core/types';
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import Buttonexport from '@/components/utils/Buttonexport'
import { ACTION_IDS } from '@/const/actionIds'
import YearSelector from '@/components/Years, Moths & Days selectors/YearSelector'
import MonthSelector from '@/components/Years, Moths & Days selectors/MonthSelector'

// import YearSelector2 from '@/components/Years, Moths & Days selectors/YearSelector2'
// import MonthSelector2 from '@/components/Years, Moths & Days selectors/MonthSelector2'
import ComplainsStatusSelector from './Filters/ComplainsStatusSelector'
import DetailsDialog from './Details/DetailsDialog'
import StatusDialog from './StatusDialog'
import { GetComplaints,  /* new */ ChangeComplaintStatus } from '@/libs/Ecommerce/ComplaintsRequests'
import type { Complaint, TotalComplaints } from './ComplaintsTypes'

import SucursalSelector from './Filters/SucursalSelector'
import ComplaintMotiveSelector from './Filters/ComplaintMotiveSelector'
import { FormatDates } from '@/components/DateFormatter/DateFormatter'
import GenerateGiftCouponDrawer from './GenerateGiftCouponDrawer'
import { NotificationSendUser } from '@/libs/Notifications/NotificationMain'


declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ComplaintTypeWithAction = Complaint & {
  action?: string
}

type InvoiceStatusObj = {
  [key: string]: {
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
const invoiceStatusObj: InvoiceStatusObj = {
  1: { label: 'Nuevo', color: 'info', icon: 'tabler-arrow-down' },
  2: { label: 'En Proceso', color: 'warning', icon: 'tabler-send-2' },
  3: { label: 'Resuelto', color: 'success', icon: 'tabler-check' }
}

// Column Definitions
const columnHelper = createColumnHelper<ComplaintTypeWithAction>()

const Complaints = () => {
  // States
  const [status, setStatus] = useState<number>()
  const [motive, setMotive] = useState<number>()
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<Complaint[]>([])

  const [globalFilter, setGlobalFilter] = useState('')
  const [open, setOpen] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [openGiftCouponDrawer, setOpenGiftCouponDrawer] = useState(false);
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))
  const showSucursalFilter = !isBranchLimited
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint>({} as Complaint)
  const [ThisYear, setThisYear] = useState<number>(new Date().getFullYear())
  const [ThisMonth, setThisMonth] = useState<number>(new Date().getMonth() + 1)
  const [statusAnchorEl, setStatusAnchorEl] = useState<null | HTMLElement>(null)
  const [sucurasalId, setSucursalId] = useState<number>(() => isBranchLimited ? Number(valor.userSucursal) : 0)
  const [dataLoaded, setDataLoaded] = useState<boolean>(false)
  const [acutalPage, setActualPage] = useState<number>(1)
  const [actualPageSize, setActualPageSize] = useState<number>(10)
  const [totalComplaints, setTotalComplaints] = useState<number>(0)

  const openStatusMenu = Boolean(statusAnchorEl)

  const handleOpenStatusMenu = (event: React.MouseEvent<HTMLElement>) => {
    setStatusAnchorEl(event.currentTarget)
  }

  const handleCloseStatusMenu = () => {
    setStatusAnchorEl(null)
  }


  // Hooks
  const { lang: locale } = useParams()

  useEffect(() => {

    GetComplaintsData();
  }, [])

  useEffect(() => {
    GetComplaintsData();
  }, [
    sucurasalId,
    ThisYear,
    ThisMonth,
    motive,
    status,
    acutalPage,
    actualPageSize
  ])

  // Functions

  const GetComplaintsData = async () => {
    setDataLoaded(false);

    const params = {
      empresaid: valor.empresaId,
      sucursalId: sucurasalId,
      year: ThisYear,
      month: ThisMonth,
      motive: motive,
      status: status,
      pageNumber: acutalPage,
      pageSize: actualPageSize
    }

    const complaintsData: TotalComplaints = await GetComplaints(params);

    setTotalComplaints(complaintsData.total);
    setDataLoaded(true);
    setData(complaintsData.complaints);

  }

  const OpenDetailsDialog = (row: Complaint) => {
    setSelectedComplaint(row)
    setOpen(true);
  }

  const CloseDetailsDialog = () => {
    setOpen(false);
  }

  // const OpenStatusDialog = (row: Complaint) => {
  //   setSelectedComplaint(row)
  //   setOpenStatusDialog(true)
  // }

  const CloseStatusDialog = () => {
    setOpenStatusDialog(false)
  };

  const HandleStatusSave = async (newStatusId: number) => {
    try {
      const params = {
        complaintId: selectedComplaint.id,
        empresaId: valor.empresaId,
        statusId: newStatusId
      }

      await ChangeComplaintStatus(params)

      const statusName = invoiceStatusObj[newStatusId]?.label ?? 'Actualizado'

      // Notifica al cliente de la app después de actualizar la reclamación.
      try {
        await NotificationSendUser({
          empresaId: valor.empresaId,
          usuarioId: selectedComplaint.usuarioId,
          title: `Reclamación #${selectedComplaint.id} - ${statusName}`,
          body: `El estado de tu reclamación #${selectedComplaint.id} ha cambiado a: ${statusName}`,
          imageUrl: '',
          actionType: 'ComplaintStatus',
          orderId: selectedComplaint.orderId
        })
      } catch (notificationError) {
        // Un fallo de notificación no revierte el cambio de estado ya guardado.
        console.error('El estado cambió, pero no se pudo enviar la notificación:', notificationError)
      }

      await GetComplaintsData()
      CloseStatusDialog()
    } catch (error) {
      console.error('Failed to change status', error)
    }
  }


  const columns = useMemo<ColumnDef<ComplaintTypeWithAction, any>[]>(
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
                  text: 'Ver detalle',
                  icon: 'tabler-eye',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      OpenDetailsDialog(row.original);
                    }
                  }

                },
                {
                  text: 'Cambiar estado',
                  icon: 'tabler-edit',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: (e: any) => {
                      setSelectedComplaint(row.original)
                      handleOpenStatusMenu(e)
                    }
                  }
                },
                {
                  text: 'Generar Cupón de regalo',
                  icon: 'tabler-gift',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                      setSelectedComplaint(row.original)
                      setOpenGiftCouponDrawer(true)
                    }
                  }
                },

                // {
                //   text: 'Eliminar',
                //   icon: 'tabler-trash',
                //   menuItemProps: { className: 'flex items-center gap-2 text-textSecondary' }
                // }
              ]}
            />
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('orderId', {
        header: 'ORDEN',
        cell: ({ row }) => (
          <Typography
            component={Link}
            href={getLocalizedUrl(`apps/invoice/preview/${row.original.id}`, locale as Locale)}
            color='primary.main'
          >{`#${row.original.orderId}`}</Typography>
        )
      }),
      columnHelper.accessor('usuarioId', {
        header: /*TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente*/"USUARIO",
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>

            {getAvatar({ imageurl: row.original.usuarioImagerUrl, nombre: row.original.nombre })}

            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
              <Typography color={'text.primary'}>
                <small>
                  {row.original.correo}
                </small>
              </Typography>
            </div>
          </div>
        ),
        enableSorting: true
      }),
      columnHelper.accessor('reasonType', {
        header: /*TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente*/"Motivo",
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
      columnHelper.accessor('description', {
        header: /*TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente*/"Reclamación",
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

      // columnHelper.accessor('total', {
      //   header: 'Total',
      //   cell: ({ row }) => <Typography>{`$${row.original.total}`}</Typography>
      // }),
      columnHelper.accessor('creationDate', {
        header: 'FECHA',
        cell: ({ row }) => (
          <Typography>{FormatDates(row.original.creationDate, "datetime")}</Typography>


        )
      }),
      columnHelper.accessor('statusId', {
        header: 'ESTADO',

        cell: ({ row }) => (
          <div className='flex justify-center'>

            <Chip
              label={row.original.statusName}

              //style={{ backgroundColor: invoiceStatusObj[row.original.invoiceStatus].color, color: invoiceStatusObj[row.original.invoiceStatus].color }}
              color={row.original.statusId !== undefined ? invoiceStatusObj[row.original.statusId].color : 'default'}
              size='small'
              variant='tonal'


            // icon={<i className={classnames('bs-4 is-4',row.original.statusId !== undefined ? invoiceStatusObj[row.original.statusId].icon : '')} />}
            >

            </Chip>
          </div>

        )
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as Complaint[],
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

  const getAvatar = (params: Pick<Complaint, 'imageurl' | 'nombre'>) => {
    const { imageurl } = params

    if (imageurl) {
      return <CustomAvatar src={imageurl} skin='light' size={34} />
    } else {
      return <CustomAvatar skin='light' size={34}></CustomAvatar>
    }
  }

  const yearSelected = async (value: number) => {
    await setThisYear(value)

    // await GetComplaintsData();
  }

  const monthSelected = async (value: number) => {
    await setThisMonth(value)

    // await   GetComplaintsData();
  }


  const statusSelected = async (value: string) => {
    await setStatus(Number(value))

    // await   GetComplaintsData();
  }

  const changeStatus = async (id: number, status: string) => {
    console.log(id, status)
    await HandleStatusSave(id);

    // aquí puedes llamar tu API
  }

  const onPageSizeChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setActualPageSize(Number(e.target.value))
    table.setPageSize(Number(e.target.value))
  }

  return (
    <Card>
      <CardHeader title='Lista de Reclamaciones' />
      <CardContent className='flex justify-between flex-wrap items-start gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <YearSelector setYear={yearSelected} />
          </div>
          <div className='flex items-center gap-2'>
            <MonthSelector setMonth={monthSelected} />
          </div>
          <div className='flex items-center gap-2'>

            <ComplaintMotiveSelector setMotiveState={setMotive} />
          </div>
          <div className='flex items-center gap-2'>
            <ComplainsStatusSelector setStatus={statusSelected} />
          </div>
          {showSucursalFilter && (
            <div className='flex items-center gap-2'>
              <SucursalSelector setSucursal={setSucursalId} rnc={valor.rnc} />
            </div>
          )}
        </div>
        <Divider />
      </CardContent>
      <CardContent className='flex justify-between flex-wrap items-start gap-4'>
        <div className='flex flex-col sm:flex-row max-sm:is-full items-start sm:items-center gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder='Search Invoice'
            className='max-sm:is-full sm:is-[250px]'
          />

        </div>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <Typography className='hidden sm:block'>Show</Typography>
            <CustomTextField
              select
              value={table.getState().pagination.pageSize}
              onChange={e => onPageSizeChange(e)}
              className='is-[70px]'
            >
              <MenuItem value='1'>1</MenuItem>
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='50'>50</MenuItem>
              <MenuItem value='100'>100</MenuItem>
            </CustomTextField>
          </div>
          <div className='step-4'>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ORDENES}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
          </div>
          {/* <Button
            variant='contained'
            component={Link}
            startIcon={<i className='tabler-plus' />}
            href={getLocalizedUrl('apps/invoice/add', locale as Locale)}
            className='max-sm:is-full'
          >
            Create Invoice
          </Button> */}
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
          {!dataLoaded ?
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='flex justify-center items-center text-center'>
                  <CircularProgress />
                </td>
              </tr>
            </tbody>
            :
            table.getFilteredRowModel().rows.length === 0 ? (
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
        count={totalComplaints}
        rowsPerPage={table.getState().pagination.pageSize}
        page={table.getState().pagination.pageIndex}
        onPageChange={(_, page) => {
          setActualPage(page + 1)
          table.setPageIndex(page)
        }}
        onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
      />

      <GenerateGiftCouponDrawer
        open={openGiftCouponDrawer}
        onClose={() => setOpenGiftCouponDrawer(false)}
        complaint={selectedComplaint}
      />
      <DetailsDialog openDialog={open} SetDialogClose={CloseDetailsDialog} DataToview={selectedComplaint} />
      <StatusDialog
        open={openStatusDialog}
        currentStatus={selectedComplaint.statusId}
        onClose={CloseStatusDialog}
        onSave={HandleStatusSave}
      />
      <Menu
        anchorEl={statusAnchorEl}
        open={openStatusMenu}
        onClose={handleCloseStatusMenu}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
      >
        <MenuItem
          onClick={() => {
            changeStatus(1, 'Nuevo')
            handleCloseStatusMenu()
          }}
          className='flex justify-center'
        >
          <Chip label="Nuevo" color="info" size="small" variant='tonal' />
        </MenuItem>

        <MenuItem
          onClick={() => {
            changeStatus(2, 'En Proceso')
            handleCloseStatusMenu()
          }}
          className='flex justify-center'
        >
          <Chip label="En Proceso" color="warning" size="small" variant='tonal' />

        </MenuItem>

        <MenuItem
          onClick={() => {
            changeStatus(3, 'Resuelto')
            handleCloseStatusMenu()
          }}
          className='flex justify-center'
        >
          <Chip label="Resuelto" color="success" size="small" variant='tonal' />

        </MenuItem>
      </Menu>

    </Card>


  )
}

export default Complaints

