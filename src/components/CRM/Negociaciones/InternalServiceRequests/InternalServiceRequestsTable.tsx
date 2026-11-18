import * as React from 'react';
import { useState, useEffect, useMemo, useRef } from 'react';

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

import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

// import DialogContentText from '@mui/material/DialogContentText';
// import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography'
import OptionMenu from '@/@core/components/option-menu'
import Chip from '@mui/material/Chip'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { GetInternalServiceRequestsByDealId } from '@/libs/CRMApi/NegotiationsRequests'
import CustomTextField from '@core/components/mui/TextField'
import MenuItem from '@mui/material/MenuItem'
import Buttonexport from '@/components/utils/Buttonexport'
import tableStyles from '@core/styles/table.module.css'
import classnames from 'classnames'
import TablePagination from '@mui/material/TablePagination'
import TablePaginationComponent from '@components/TablePaginationComponent'
import Add from '@mui/icons-material/Add';
import NewInternalServiceRequestForm from '@/components/CRM/Negociaciones/InternalServiceRequests/NewInternalServiceRequests/NewInternalServiceRequestForm'

export interface Employee {
  id: number;
  accountType: number | null;
  address: string | null;
  approaches: string | null;
  bankAccount: string | null;
  bloodType: number | null;
  cVtUrl: string | null;
  calculatedSalary: number | null;
  civilStatus: number | null;
  codEmployeer: string | null;
  commentSupervisor: string | null;
  companySelected: string | null;
  conductUrl: string | null;
  contractUrl: string | null;
  createdAt: string | null;
  dateOfBirth: string | null;
  deparmentId: number | null;
  depurateDate: string | null;
  direcctionID: number | null;
  documentNumber: string | null;
  documentUrl: string | null;
  email: string | null;
  extension: string | null;
  fleet: string | null;
  formPayment: number | null;
  isContractor: boolean | null;
  isForeigner: boolean | null;
  lastName: string | null;
  lastSalary: string | null;
  license: string | null;
  mapsUrl: string | null;
  medicalAnalysisUrl: string | null;
  motiveForDeletion: string | null;
  name: string | null;
  no_Pase: string | null;
  noteRRHH: string | null;
  payrollType: number | null;
  phoneNumber: string | null;
  positionID: number | null;
  profession: string | null;
  qtyChildren: string | null;
  requirements: string | null;
  salary: number | null;
  secondLastName: string | null;
  secondName: string | null;
  sex: number | null;
  cellType: number | null;
  startDate: string | null;
  status: string | null;
  superVisorID: number | null;
  turn: number | null;
  userID: number | null;
  imageUrl: string | null;
  pertainingCompany: string | null;
  urlImagen: string | null;
}

export interface AppUser {
  isEnabled: boolean;
  firstName: string;
  lastName: string;
  birthDate: string | null;
  salesPersonCode: string;
  supportSellerCode: number | null;
  customerServiceExec_: string;
  paymentAgentExec: string;
  companySelected: string;
  imageUrl: string;
}

export interface InternalServiceRequestsDto {
  id: number;
  isEnabled: boolean;
  isNull: boolean;
  isOpenByResponsable: boolean;
  openByResponsableAt: string | null;
  assignedAt: string | null;
  paymentDate: string | null;
  description: string;
  direcctionID: number | null;
  createdBy: number | null;
  createdAt: string;
  createdByUser: AppUser;
  updatedBy: number | null;
  updatedByUser: AppUser;
  lastUpdatedAt: string | null;
  supervisorId: number | null;
  supervisor: Employee;
  assessment: number;
  statusId: number;
  requestTypeId: number;
  responsableId: number | null;
  responsable: Employee;
  company: string;
  validated: boolean | null;
  statusSoftwareDeveloper: number | null;
  directionsTI: number | null;
  descriptionCorta: string;
  reasonToReopen: string;
  reopen: boolean;
  ratingComment: string;
  slaDays: number | null;
  idTaskGantt: number | null;
  departmentId: number | null;
  timeOntask: number | null;
  typeOfTime: string;
  dayOfWeek: string;
  weekNumber: number | null;
  executionDate: string | null;
  negotiationId: number | null;
  diasRetrasadosSla: number | null;
}

const columnHelper = createColumnHelper<InternalServiceRequestsDto>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({
    itemRank
  })

  return itemRank.passed
}



interface InternalServiceRequestsTableProps {
  setInternalServiceRequestsDialogOpen: (open: boolean) => void;
  internalRequestDialogOpen: boolean;
  dealId: number | undefined;
  sellerId: string;
  serviceRequestCreated?: () => void;
}

const InternalServiceRequestsTable = ({ setInternalServiceRequestsDialogOpen, internalRequestDialogOpen, dealId, sellerId, serviceRequestCreated }: InternalServiceRequestsTableProps) => {
  const [open, setOpen] = useState<boolean>(false);
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [internalRequestsData, setInternalRequestsData] = useState<InternalServiceRequestsDto[]>([]);
  const [loading, setLoading] = useState(true)
  const isFirstRun = useRef(true);
  const [newInternalRequestsDialogOpen, setNewInternalRequestsDialogOpen] = useState<boolean>(false);

  useEffect(() => {

    if (isFirstRun.current) {
      isFirstRun.current = false;

      return; // ⛔ evita ejecutar en el montaje
    }

    if (internalRequestDialogOpen) GetData();

    setOpen(internalRequestDialogOpen);
  }, [internalRequestDialogOpen]);

  //  const handleClickOpen = () => {
  //   setOpen(true);
  //   setInternalServiceRequestsDialogOpen(true);
  // };

  const GetData = async () => {

    setLoading(true);
    await GetInternalServiceRequestsByDealId(dealId || 0)
      .then((response: InternalServiceRequestsDto[]) => {
        setInternalRequestsData(response);
      })
      .catch((error) => {
        console.error('Error fetching internal service requests:', error);
      }).finally(() => {
        setLoading(false);
      });
  }

  const handleClose = () => {
    setOpen(false);
    setInternalServiceRequestsDialogOpen(false);
  };

  const handleOpenNewInternalRequest = () => {
    setNewInternalRequestsDialogOpen(true);
  }

  const getAvatar = (params: { avatar: string; name: string }) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const reFetchData = async () => {
    serviceRequestCreated && serviceRequestCreated();
    await GetData();
  }

  const columns = useMemo<ColumnDef<InternalServiceRequestsDto, any>[]>
    (
      () => [
        columnHelper.display({
          id: 'action',
          header: '',
          cell: (/*{ row }*/) => (
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: 'Ver Solicitud',
                  icon: 'tabler-eye text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => {
                    //  handleEditNegotiation(row.original.number, true)
                    }
                  }
                },

                // {
                //     text: 'Editar Negociación',
                //     icon: 'tabler-edit text-[22px]',
                //     menuItemProps: {
                //         className: 'flex items-center gap-2 text-textSecondary',
                //         onClick: () => {
                //             handleEditNegotiation(row.original.number, false)
                //         }
                //     }
                // },
                // {
                //     text: 'Agendar Cita',
                //     icon: 'tabler-calendar-plus text-[22px]',
                //     menuItemProps: {
                //         className: 'flex items-center gap-2 text-textSecondary',
                //         onClick: () => {
                //             setSelectedDealForCita({
                //                 id: row.original.number,
                //                 title: row.original.clientProspectName,
                //                 description: row.original.description
                //             })
                //             setTypeAgenda(1)
                //             setOpenAgendarCita(true)
                //         }
                //     }
                // },
                // {
                //     text: 'Agendar Llamada',
                //     icon: 'tabler-phone-plus text-[22px]',
                //     menuItemProps: {
                //         className: 'flex items-center gap-2 text-textSecondary',
                //         onClick: () => {
                //             setSelectedDealForCita({
                //                 id: row.original.number,
                //                 title: row.original.clientProspectName,
                //                 description: row.original.description
                //             })
                //             setTypeAgenda(3)
                //             setOpenAgendarCita(true)
                //         }
                //     }
                // },
                // {
                //     text: '+ Llamadas',
                //     icon: 'tabler-phone text-[22px]',
                //     menuItemProps: {
                //         className: 'flex items-center gap-2 text-textSecondary',
                //         onClick: () => {
                //             setSelectedDealId(row.original.number)
                //             setInteractionType('LLAMADA')
                //             setOpenInteractionDialog(true)
                //         }
                //     }
                // },
                // {
                //     text: '+ Visitas',
                //     icon: 'tabler-user-check text-[22px]',
                //     menuItemProps: {
                //         className: 'flex items-center gap-2 text-textSecondary',
                //         onClick: () => {
                //             setSelectedDealId(row.original.number)
                //             setInteractionType('VISITA')
                //             setOpenInteractionDialog(true)
                //         }
                //     }
                // },

                // /* {
                //      text: 'Agendar Llamada',
                //      icon: 'tabler-calendar-event text-[22px]',
                //      menuItemProps: {
                //          className: 'flex items-center gap-2 text-textSecondary',
                //          onClick: () => {
                //              handleOpenAgendarLlamada(
                //                  row.original.number,
                //                  row.original.clientProspectName,
                //                  row.original.description
                //              )
                //          }
                //      }
                //  },*/
                // {
                //     text: '+ Tareas',
                //     icon: 'tabler-checkbox text-[22px]',
                //     menuItemProps: {
                //         className: 'flex items-center gap-2 text-textSecondary',
                //         onClick: () => {
                //             //console.log('Agregar tarea:', row.original)
                //             // Aquí puedes abrir un diálogo o redirigir a otra página para agregar una tarea
                //             setActualDealId(row.original.number)
                //             setHandleNewTask(true)
                //         }
                //     }
                // },
                // {
                //     text: '+ Solicitudes',
                //     icon: 'tabler-ticket text-[22px]',
                //     menuItemProps: {
                //         className: 'flex items-center gap-2 text-textSecondary',
                //         onClick: () => {
                //             //console.log('Agregar tarea:', row.original)
                //             // Aquí puedes abrir un diálogo o redirigir a otra página para agregar una tarea
                //             setActualDealId(row.original.number)
                //             setInternalServiceRequestsDialogOpen(true)
                //         }
                //     }
                // }
              ]}
            />
          ),
          enableSorting: false
        }),
        columnHelper.accessor('id', {
          header: 'NUMERO',
          cell: ({ row }) => (
            <Chip
              label={row.original.id}
              color={'warning'}
              variant='tonal'
              size='small'
              sx={{ minWidth: '100px' }}
            />
          )
        }),

        // columnHelper.accessor('descr', {
        //     header: 'TIPO',
        //     cell: ({ row }) => (
        //         <div className='flex justify-center'>
        //             <Chip
        //                 label={row.original.tipo}
        //                 color={row.original.tipo === 'C' ? 'primary' : 'secondary'}
        //                 variant='tonal'
        //                 size='small'
        //             />
        //         </div>
        //     )
        // }),
        columnHelper.accessor('description', {
          header: 'DESCRIPCIÓN',
          cell: ({ row }) => (
            <Typography className='font-medium' color='text.primary'>
              {row.original.description}
            </Typography>
          )
        }),
        columnHelper.accessor('responsable.name', {
          header: 'RESPONSABLE',
          cell: ({ row }) => (
            <div className='flex items-center gap-3'>
              {getAvatar({ avatar: row.original.responsable?.imageUrl || '', name: row.original.responsable?.name || '' })}
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {row.original.responsable?.name}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {row.original.responsable?.email}
                </Typography>
              </div>
            </div>
          )
        }),
        columnHelper.accessor('createdByUser.firstName', {
          header: 'RESPONSABLE',
          cell: ({ row }) => (
            <div className='flex items-center gap-3'>
              {getAvatar({ avatar: row.original.createdByUser?.imageUrl || '', name: row.original.responsable?.name || '' })}
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {row.original.createdByUser?.firstName + ' ' + row.original.createdByUser?.lastName}
                </Typography>
                {/* <Typography variant='body2' color='text.secondary'>
                                      {row.original.createdByUser.email}
                                  </Typography> */}
              </div>
            </div>
          )
        }),

        // columnHelper.accessor('phase', {
        //     header: 'ETAPA',
        //     cell: ({ row }) => {


        //         const phaseConfig = getPhaseConfig(row.original.phaseID)

        //         const currentPhaseIndex = phases.findIndex(phase => phase.Id === row.original.phaseID)

        //         const isUpdating = updatingPhase[row.original.number] || false
        //         const showSuccess = phaseUpdateSuccess[row.original.number] || false


        //         const canMoveLeft = currentPhaseIndex > 1

        //         //const canMoveLeft = row.original.phaseID > 1

        //         const canMoveRight = currentPhaseIndex < phases.length - 1 && currentPhaseIndex !== -1

        //         //const canMoveRight = row.original.phaseID < Math.max(...nPhases.map(p => p.Id))

        //         return (
        //             <div className='flex items-center justify-center gap-1'>
        //                 <IconButton
        //                     size="small"
        //                     disabled={!canMoveLeft || isUpdating}
        //                     onClick={() => handlePhaseChange(row.original.number, 'left', row.original.phase, row.original.phaseID)}
        //                     sx={{
        //                         opacity: canMoveLeft && !isUpdating ? 1 : 0.3,
        //                         minWidth: '32px',
        //                         width: '32px',
        //                         height: '32px',
        //                         backgroundColor: canMoveLeft && !isUpdating ? 'action.hover' : 'transparent',
        //                         '&:hover': {
        //                             backgroundColor: canMoveLeft && !isUpdating ? 'primary.light' : 'transparent',
        //                         }
        //                     }}
        //                 >
        //                     <ArrowBackIcon sx={{ fontSize: 18, color: canMoveLeft && !isUpdating ? 'primary.main' : 'text.disabled' }} />
        //                 </IconButton>

        //                 <div className='flex items-center gap-1'>
        //                     <Chip
        //                         label={row.original.phase}
        //                         color={phaseConfig.color}
        //                         variant='tonal'
        //                         size='small'
        //                         icon={<i className={phaseConfig.icon} />}
        //                         sx={{ minWidth: '100px' }}
        //                     />

        //                     {isUpdating && (
        //                         <CircularProgress size={12} />
        //                     )}

        //                     {showSuccess && !isUpdating && (
        //                         <CheckIcon sx={{ color: 'success.main', fontSize: 12 }} />
        //                     )}
        //                 </div>

        //                 <IconButton
        //                     size="small"
        //                     disabled={!canMoveRight || isUpdating}
        //                     onClick={() => handlePhaseChange(row.original.number, 'right', row.original.phase, row.original.phaseID)}
        //                     sx={{
        //                         opacity: canMoveRight && !isUpdating ? 1 : 0.3,
        //                         minWidth: '32px',
        //                         width: '32px',
        //                         height: '32px',
        //                         backgroundColor: canMoveRight && !isUpdating ? 'action.hover' : 'transparent',
        //                         '&:hover': {
        //                             backgroundColor: canMoveRight && !isUpdating ? 'primary.light' : 'transparent',
        //                         }
        //                     }}
        //                 >
        //                     <ArrowForwardIcon sx={{ fontSize: 18, color: canMoveRight && !isUpdating ? 'primary.main' : 'text.disabled' }} />
        //                 </IconButton>
        //             </div>
        //         )
        //     }
        // }),
        // columnHelper.accessor('amount', {
        //     header: 'MONTO',
        //     cell: ({ row }) => (
        //         <div className='flex justify-center'>
        //             <Chip
        //                 label={`$${row.original.amount.toLocaleString()}`}
        //                 color={getAmountColor(row.original.amount)}
        //                 variant='tonal'
        //                 size='small'
        //             />
        //         </div>
        //     )
        // }),
        // columnHelper.accessor('product', {
        //     header: 'PRODUCTO',
        //     cell: ({ row }) => (
        //         <div className='flex justify-center'>
        //             <Chip
        //                 label={row.original.product}
        //                 color={getProductColor(row.original.product)}
        //                 variant='tonal'
        //                 size='small'
        //             />
        //         </div>
        //     )
        // }),
        // columnHelper.accessor('sellerName', {
        //     header: 'VENDEDOR',
        //     cell: ({ row }) => (
        //         <div className='flex items-center gap-3'>
        //             {getAvatar({ avatar: row.original.sellerPhoto, name: row.original.sellerName })}
        //             <div className='flex flex-col'>
        //                 <Typography className='font-medium' color='text.primary'>
        //                     {row.original.sellerName}
        //                 </Typography>
        //                 <Typography variant='body2' color='text.secondary'>
        //                     {row.original.sellerEmail}
        //                 </Typography>
        //             </div>
        //         </div>
        //     )
        // }),
        // columnHelper.accessor('LastUpdatedAt', {
        //     header: 'FECHA DE CIERRE',
        //     cell: ({ row }) => (
        //         <div className='flex items-center gap-3'>
        //             <div className='flex flex-col'>
        //                 <Typography className='font-medium' color='text.primary'>
        //                     {row.original.phase !== 'Ganadas' && row.original.phase !== 'Perdida'
        //                         ? 'Sin fecha de cierre'
        //                         : row.original.LastUpdatedAt && !isNaN(new Date(row.original.LastUpdatedAt).getTime())
        //                             ? new Date(row.original.LastUpdatedAt).toISOString().split('T')[0]
        //                             : 'Sin fecha de cierre'}
        //                 </Typography>
        //             </div>
        //         </div>
        //     )
        // }),
        // columnHelper.accessor('callings', {
        //     header: 'LLAMADAS',
        //     cell: ({ row }) => (
        //         <Typography
        //             className={`font-medium text-center ${row.original.callings > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
        //             color={row.original.callings > 0 ? 'primary' : 'text.primary'}
        //             onClick={() => row.original.callings > 0 && handleOpenDetalle(row.original.number, row.original.description, 'LLAMADA')}
        //             sx={row.original.callings > 0 ? {
        //                 textDecoration: 'underline',
        //                 '&:hover': {
        //                     fontWeight: 'bold'
        //                 }
        //             } : {}}
        //         >
        //             {row.original.callings > 0 ? row.original.callings : '-'}
        //         </Typography>
        //     )
        // }),
        // columnHelper.accessor('visits', {
        //     header: 'VISITAS',
        //     cell: ({ row }) => (
        //         <Typography
        //             className={`font-medium text-center ${row.original.visits > 0 ? 'cursor-pointer hover:text-primary' : ''}`}
        //             color={row.original.visits > 0 ? 'primary' : 'text.primary'}
        //             onClick={() => row.original.visits > 0 && handleOpenDetalle(row.original.number, row.original.description, 'VISITA')}
        //             sx={row.original.visits > 0 ? {
        //                 textDecoration: 'underline',
        //                 '&:hover': {
        //                     fontWeight: 'bold'
        //                 }
        //             } : {}}
        //         >
        //             {row.original.visits > 0 ? row.original.visits : '-'}
        //         </Typography>
        //     )
        // }),
        // columnHelper.accessor('tasks', {
        //     header: 'TAREAS',
        //     cell: ({ row }) => (
        //         <Typography className='font-medium text-center' color='text.primary'>
        //             {row.original.tasks > 0 ? row.original.tasks : '-'}
        //         </Typography>
        //     )
        // }),
        // columnHelper.accessor('solicitudes', {
        //     header: 'SOLICITUDES',
        //     cell: ({ row }) => (
        //         <Typography className='font-medium text-center' color='text.primary'>
        //             {row.original.solicitudes > 0 ? row.original.solicitudes : '-'}
        //         </Typography>
        //     )
        // })
      ],
      [internalRequestsData]
    )

  const table = useReactTable({
    data: internalRequestsData,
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
        pageSize: 100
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


  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        fullWidth
        maxWidth="lg"
      >

        <DialogContent>

          <div className='flex justify-between items-center'>
            <CustomTextField
              placeholder='Buscar por nombre'
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value)}
              className='is-[250px]'
              disabled={loading}
            />

            <div className='flex items-center gap-2'>
              <Button variant="contained" color="success" startIcon={<Add />} onClick={() => {
                handleOpenNewInternalRequest();
              }}>
                Nueva Solicitud
              </Button>

              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[70px]'
                disabled={loading}
              >
                <MenuItem value='100'>100</MenuItem>
                <MenuItem value='200'>200</MenuItem>
                <MenuItem value='500'>500</MenuItem>
              </CustomTextField>

              <Buttonexport data={internalRequestsData} />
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
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              {loading ? (
                <tbody>
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      Cargando...
                    </td>
                  </tr>
                </tbody>
              ) : table.getFilteredRowModel().rows.length === 0 ? (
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
        </DialogContent>
        <DialogActions>
          <Button variant='contained' onClick={handleClose}>Cerrar</Button>
          {/* <Button onClick={handleClose} autoFocus>
            Agree
          </Button> */}
        </DialogActions>
      </Dialog>
      <NewInternalServiceRequestForm
        internalRequestFormDialogOpen={newInternalRequestsDialogOpen}
        DealId={dealId}
        sellerId={sellerId}
        setInternalRequestFormDialogOpen={setNewInternalRequestsDialogOpen}
        resetTableData={ async () => reFetchData() }
      />
    </>
  )
}

export default InternalServiceRequestsTable;
