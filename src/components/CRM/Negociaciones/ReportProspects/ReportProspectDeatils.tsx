//TODO: Hacer que el reporte llame a crm negociaciones NewProspectsReportDetails

'use client'

import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';


// MUI Imports
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import FiltroTipoPlan from '../../FiltroTipoPlan';
import MenuItem from '@mui/material/MenuItem';
import TablePagination from '@mui/material/TablePagination';
import { Button, CircularProgress, Grid/*, TextField/*, Grid*/ } from '@mui/material';
import Chip from '@mui/material/Chip'

// Third-party Imports
import classnames from 'classnames';
import { rankItem } from '@tanstack/match-sorter-utils';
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
} from '@tanstack/react-table';
import type { ColumnDef, FilterFn, ColumnFiltersState } from '@tanstack/react-table';
import type { RankingInfo } from '@tanstack/match-sorter-utils';

// Component Imports
import Buttonexport from '@/components/utils/Buttonexport';

import CustomTextField from '@core/components/mui/TextField';
import OptionMenu from '@/@core/components/option-menu';
import DialogGenerarLink from '@/components/CRM/DialogGenerarLink';
import DialogNuevoProspecto from '@/components/CRM/DialogNuevoProspecto';
import DialogEditProspecto from '@/components/CRM/DialogEditProspecto';

import NewAppDialog from '@/components/CRM/AppModule/DialogCreation/AppDialogCreation';
import DialogCrearMarketplace from '@/components/CRM/DialogCrearMarketplace';


// Util Imports
import { TraduccionPages } from '@/utils/TraduccionPages';
import { /*GetProspectosList,*/ DeleteProspecto, /*GetAllSupervisor,*/ GetProspectosListForReportDetail } from '@/libs/CRMApi/ProspectosRequestApi';

// Style Imports
import tableStyles from '@core/styles/table.module.css';

// Type Imports
import type { ProspectoResponse, ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes';
import CustomAvatar from '@/@core/components/mui/Avatar';
import Swal from 'sweetalert2';

// import type { filtroSupervisores } from '@/types/apps/CRM/ComisionesTableTypes';
import { updateCards } from '@/components/Tutorial/atom';
import { useAtom } from 'jotai';
import { DataSupSellerState } from '@/store/datafiltroStoreSupVen';



import type { NegotiationProspect } from '@/types/apps/CRM/Negotiations/NegotiationsTypes';

// import CustomSelectVendedores from '../../CustomSelectVendedores';
import { ProspectContactCode } from '../../AppModule/Atoms';
import { AppFromCRM } from '../../Atom';
import NegociacionProspecto from '../../Clientes/NegociacionProspecto';
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2';


declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>;
  }
  interface FilterMeta {
    itemRank: RankingInfo;
  }
}

type ProductsTypesWithAction = ProspectoResponse & {
  action?: string;
};

// Función de filtro fuzzy
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);

  addMeta({

    itemRank
  });

  return itemRank.passed;
};

const columnHelper = createColumnHelper<ProductsTypesWithAction>();

// import Typography from '@mui/material/Typography';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

type MonthTranslation = {
  monthNumber: number;
  englishName: string;
  spanishName: string;
};

export const monthsDictionary: Record<number, MonthTranslation> = {
  1: { monthNumber: 1, englishName: "January", spanishName: "enero" },
  2: { monthNumber: 2, englishName: "February", spanishName: "febrero" },
  3: { monthNumber: 3, englishName: "March", spanishName: "marzo" },
  4: { monthNumber: 4, englishName: "April", spanishName: "abril" },
  5: { monthNumber: 5, englishName: "May", spanishName: "mayo" },
  6: { monthNumber: 6, englishName: "June", spanishName: "junio" },
  7: { monthNumber: 7, englishName: "July", spanishName: "julio" },
  8: { monthNumber: 8, englishName: "August", spanishName: "agosto" },
  9: { monthNumber: 9, englishName: "September", spanishName: "septiembre" },
  10: { monthNumber: 10, englishName: "October", spanishName: "octubre" },
  11: { monthNumber: 11, englishName: "November", spanishName: "noviembre" },
  12: { monthNumber: 12, englishName: "December", spanishName: "diciembre" },
};

interface Props {
  openDialog: boolean;
  YearNumber: number;
  MonthNumber: number;
  SellerCode: number;
  SellerName: string;
  UserId: number;
  onClose: () => void;
}

const ReportProspectDeatils = ({ openDialog, YearNumber, MonthNumber, SellerCode, SellerName, /*UserId,*/ onClose }: Props) => {

  const [open, setOpen] = useState(false);
    const params = useParams();
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [typePlanFilter, setTypePlanFilter] = useState<string>('');
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const valor = JSON.parse(localStorage.getItem('Values')!);

  const [data, setData] = useState<Array<ProspectoResponse>>([]);

  const [openGenerar, setOpenGenerar] = useState<boolean>(false);
  const [openNuevo, setOpenNuevo] = useState<boolean>(false);
  const [openEdit, setOpenEdit] = useState<boolean>(false);
  const [openAppCreationDialog, setOpenAppCreationDialog] = useState<boolean>(false);
  const [openMarketplaceDialog, setOpenMarketplaceDialog] = useState<boolean>(false);
  const [whatIsThisFor, setwhatIsThisFor] = useState<number>(0)

  const [dataEdit, setDataForEdit] = useState<ProspectoResponse | undefined>(undefined);
  const [dataForClient, setDataForClient] = useState<ProspectoResponse | undefined>(undefined);
  const [selectedProspectForMarketplace, setSelectedProspectForMarketplace] = useState<ProspectoResponse | null>(null);
  const [dialogType /* setDialogType */] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true)
  const [update, setUpdate] = useState(false)
  const [, setUpdateCards] = useAtom(updateCards)
  const userInfo = JSON.parse(localStorage.getItem("Values")!)
  const [supervisorId, setSupervisorId] = useState<number>(0)

  // const [/*supervisores,*/ setSupervisores] = useState<Array<filtroSupervisores>>([])

  const [negociaciones, setNegociaciones] = useState<NegotiationProspect>({
    prospectId: '',
    contactCode: '',
    contactName: '',
    prospectName: '',
    customServiceCode: '',
    sellerId: 0
  })

  // Todos inician con su vendedor logueado. Supervisores pueden cambiar a "Todos" manualmente
  const defaultSellerId = String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId

  const [seller/*, setSeller*/] = useState(defaultSellerId)
  const { setSupSellerId } = DataSupSellerState();
  const [/*contacCode*/, setContactCode] = useAtom(ProspectContactCode);
  // const [searchTerm, setSearchTerm] = useState('');

  const router = useRouter()
  const [, setAppFromCRM] = useAtom(AppFromCRM)

  const [openNegociacion, setOpenNegociacion] = useState<boolean>(false)

  //pagination
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(10)

  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if(openDialog) LoadData();
    setOpen(openDialog);
  }, [openDialog])




  const LoadData = async () => {

    setData([]);

    setIsLoading(true);

    try {

      // const vendorCode = seller;

      const param = {
        companyCode: valor.companycode,
        pageNumber: page,
        limit: rows,
        typePlan: typePlanFilter,
        sellerId: SellerCode,
        supervisorId: valor.sellerId == '4' ? supervisorId : valor.sellerId,
        currentUserEmail: valor.correo,
        search: search,
        year: YearNumber,
        month: MonthNumber
      };

      // aplicando algunas validaciones de campos

      /* if (vendorCode == '' && supervisorId == 0 && userInfo.correo === "abalaguer@tennosbusiness.com") {

         param.sellerId = '0';
         vendorCode = '0';

       }

       if (vendorCode == '' && (supervisorId != 4 && supervisorId == 0 && userInfo.correo !== "abalaguer@tennosbusiness.com")) {

         setIsLoading(false)

         return;
       }

       /* if (vendorCode == '0' && supervisorId != 4 && userInfo.correo !== "abalaguer@tennosbusiness.com") {
         setIsLoading(false);

         return;
       } */

      /* if (param.sellerId === '') {

         param.sellerId = '0';
       }

       if (param.sellerId === '') {
         setData([]);

         return;
       }*/

      const response = await GetProspectosListForReportDetail(param);

      setIsLoading(false);

      if (Array.isArray(response)) {
        setData(response)
        setTotal(response[0]?.totalPages || 0)
      }

    } catch (error) {
      console.error('Next Error Le pattern')
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 2000)
    }
  }


  useEffect(() => {
    setIsLoading(true);
    LoadData();
  }, [rows, page])

  useEffect(() => {
    setIsLoading(true);
    LoadData()
  }, [typePlanFilter, seller, update, supervisorId])


  useEffect(() => {
    setSupSellerId(String(supervisorId));
  }, [supervisorId])


  useEffect(() => {
    LoadData()
    setPage(1)
  }, [typePlanFilter])

  //  const handleSellerSelect = (selectedSellerId: string) => {

  //   setSeller(selectedSellerId)

  //   //getfilterdatos(selectedSellerId, typePlanFilter)
  //   //LoadData se ejecuta automáticamente por useEffect[seller], evita duplicados
  //   // LoadData()
  //   setPage(1)
  // }


  // useEffect(() => {
  //   const loadVendors = async () => {
  //     const vendors = await GetAllSupervisor();

  //     if (Array.isArray(vendors)) {
  //       setSupervisores(vendors)
  //     }

  //   }

  //   loadVendors();
  //   setIsLoading(true);

  // }, [])

    useEffect(() => {

    if (valor.sellerId === 4 && supervisorId === 4) {
      setSupervisorId(0)

    }


    if (valor.sellerId !== '4') {

      setSupervisorId(valor.sellerId)

      // Se comenta para no sobrescribir seller ya inicializado
      // setSeller(String(valor.sellerId))
    }
  }, [])

   const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const formatCurrency = (value: number) => {
    const formattedValue = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      currencyDisplay: 'narrowSymbol'
    }).format(value);

    return `US ${formattedValue.replace(/\s?US\$|\s?\$$/, '').trim()}`;
  };

  const formatAmount = (value: number) => {
    const formattedValue = new Intl.NumberFormat('en-US', {
      currencyDisplay: 'narrowSymbol'
    }).format(value);

    return `${formattedValue.replace(/\s?US\$|\s?\$$/, '').trim()}`;
  };

  // const handleClickOpen = () => {
  //   setOpen(true);
  // };

  const handleProspectDetailClose = () => {
    setOpen(false);
    onClose();
  };


  const handleClose = () => {
    setOpenGenerar(false);
    setOpenNuevo(false);
    setOpenEdit(false);
  };

  const handleNuevoOpen = () => {
    setOpenNuevo(true);
  };

  const handleCloseUpdate = () => {
    setOpenGenerar(false);
    setOpenNuevo(false);
    setOpenEdit(false);
    setUpdate(prev => !prev)
    setUpdateCards(prev => !prev)
  };

  const handleCloseAppCreationDialog = () => {
    setContactCode("")
    setOpenAppCreationDialog(false);
  }

   const handleClickOpenAppCreationDialog = (rowdata: ProspectoResponse) => {

    setContactCode(rowdata.contactCode)
    setDataForClient(rowdata)
    setwhatIsThisFor(0)
    setOpenAppCreationDialog(true);
  }

  const ReloadData = async () => {
    await LoadData();
  }

  const handleClickOpen = (rowdata: ProspectoResponse, type: number) => {

    if (type === 0) {
      setOpenEdit(true);
      setDataForEdit(rowdata);
    } else if (type === 1) {
      setOpenGenerar(true);
      setDataForEdit(rowdata); // Asegúrate de que 'dataEdit' esté definido si es necesario
    } else if (type === 2) {

      Swal.fire({
        title: '¿Estás seguro?',
        text: "No podrás revertir esta acción",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar!',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          // Si el usuario confirma, ejecuta la función de eliminar
          setIsLoading(true);
          DeleteProspecto(rowdata.id).then(() => {
            setUpdate(prev => !prev)
            setUpdateCards(prev => !prev)
          });
          Swal.fire(
            'Eliminado!',
            'El prospecto ha sido eliminado.',
            'success'
          );

        }
      });
    }
  };


  // const filteredSupervisors = supervisores.filter(option =>
  //   option.supervisorData.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  // );

  const ValorData = (datos: String) => {
    setTypePlanFilter(String(datos));

  }

  // const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
  //   const { avatar } = params

  //   return <CustomAvatar src={avatar} size={22} />
  // }

  const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
    () => [
      columnHelper.accessor('acciones', {
        header: '',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: 'Editar',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 0);
                    }
                  }
                },
                {
                  text: (row.original.appStatus == null) ? 'Crear App' : 'Ir a App',
                  icon: `tabler-${(row.original.appStatus == null) ? 'apps' : 'device-mobile'} text-[22px]`,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      if (row.original.appStatus == null) {
                        handleClickOpenAppCreationDialog(row.original);
                      } else {
                        setAppFromCRM({
                          fromCRM: true,
                          search: String(row.original.appName)
                        })
                        router.push('/AppModule')
                      }

                    }
                  }
                },
                {
                  text: 'Crear negociación',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      setOpenNegociacion(true);
                      setNegociaciones({
                        prospectId: String(row.original.contactCode),
                        prospectName: row.original.companyName || '',
                        contactCode: row.original.contactCode || '',
                        contactName: row.original.fullName || '',
                        customServiceCode: String(row.original.supportSellerId) || '',
                        sellerId: row.original.sellerId || 0,
                        sucursalesAmount: row.original.sucursalesAmount
                      });
                    }
                  }
                },
                {
                  text: (row.original.appStatus == null) ? 'Crear Marketplace' : 'Ir a Marketplace',
                  icon: `tabler-building-store text-[22px]`,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      if (row.original.appStatus == null) {
                        setSelectedProspectForMarketplace(row.original);
                        setOpenMarketplaceDialog(true);
                      } else {
                        setAppFromCRM({
                          fromCRM: true,
                          search: String(row.original.appName)
                        })
                        router.push('/AppModule')
                      }

                    }
                  }
                },
                {
                  text: 'Generar Link de Venta',
                  icon: 'tabler-external-link text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1);
                    }
                  }
                },

                ...(
                  userInfo.correo == "abalaguer@tennosbusiness.com" ? [
                    {
                      text: 'Eliminar',
                      icon: 'tabler-trash text-[22px]',
                      menuItemProps: {
                        className: 'flex items-center gap-2 text-textSecondary',
                        onClick: async () => {
                          handleClickOpen(row.original, 2);
                        }
                      }
                    }

                  ] : []
                )
              ]}
            />
          </div>
        ),
        enableSorting: false
      }),

      columnHelper.accessor('companyName', {
        header: 'Prospecto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: 'person' })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.companyName}
              </Typography>
            </div>
          </div>

        )
      }),
      columnHelper.accessor('typePlan', {
        header: 'Plan',
        cell: ({ row }) => (
          <div className='flex items-center gap-3' style={{ width: 100 }}>
            <div className='flex flex-col m2'>
              {
                row.original.typePlan?.includes("2,000") &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={' USD 2,000'} color='info' variant='tonal' />
                    {/* <Grid item>
                      <Typography className='font-medium' color='text.secundary'>
                        {'USD 2,000'}
                      </Typography>
                    </Grid> */}
                  </>
                )
              }
              {
                row.original.typePlan?.includes("4,000") &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={'USD 4,000'} color='warning' variant='tonal' />
                  </>
                )
              }
              {
                row.original.typePlan?.includes("7,000") &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={'USD 7,000'} color='success' variant='tonal' />
                  </>
                )
              }
              {
                row.original.typePlan?.includes("10,000") &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={'USD 10,000'} color='primary' variant='tonal' />
                  </>
                )
              }
              {/* <Grid container>
                <Grid item xs={12}>
                  <Typography className='font-medium' color='text.primary'>
                    {row.original.typePlan}
                  </Typography>
                </Grid>
                <Grid item>
                  <Typography className='font-medium' color='text.secundary'>
                    {row.original.email}
                  </Typography>
                </Grid>
              </Grid> */}
            </div>
          </div>
        )
      }),

      columnHelper.accessor('appStatus', {
        header: "Apps", //TraduccionPages(params).AppModule.Tabla.Encabezados[3],
        cell: ({ row }) => (
          <div className='flex items-center gap-3' style={{ width: 200 }}>
            <div className='flex flex-col m2'>
              {
                row.original.appStatus === 5 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[1]} style={{ color: 'grey' }} variant='tonal' />
                    {/* <Grid item>
                              <Typography className='font-medium' color='text.secundary'>
                                {'USD 2,000'}
                              </Typography>
                            </Grid> */}
                  </>
                )
              }
              {
                row.original.appStatus === 0 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[2]} color='info' variant='tonal' />
                    {/* <Grid item>
                              <Typography className='font-medium' color='text.secundary'>
                                {'USD 2,000'}
                              </Typography>
                            </Grid> */}
                  </>
                )
              }
              {
                row.original.appStatus === 1 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[3]} color='warning' variant='tonal' />
                  </>
                )
              }
              {
                row.original.appStatus === 2 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[4]} color='success' variant='tonal' />
                  </>
                )
              }
              {
                row.original.appStatus === 3 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',
                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[5]} color='primary' variant='tonal' />
                  </>
                )
              }
              {
                row.original.appStatus === 4 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[10]} style={{
                      backgroundColor: "#2196F3",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                row.original.appStatus === 6 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[6]} style={{
                      backgroundColor: "#4CAF50",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                row.original.appStatus === 7 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[7]} style={{
                      backgroundColor: "#FF9800",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                row.original.appStatus === 8 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[8]} style={{
                      backgroundColor: "#9C27B0",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }
              {
                row.original.appStatus === 9 &&
                (
                  <>

                    <Chip sx={{
                      height: 'auto',
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal',

                      },
                    }} label={TraduccionPages(params).AppModule.Status_list[9]} style={{
                      backgroundColor: "#E91E63",
                      color: "white"
                    }} variant='tonal' />
                  </>
                )
              }

            </div>
          </div>
        )
      }),

      columnHelper.accessor('sellerName', {
        header: 'Vendedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: row.original.pictureDirectory })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sellerName}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('dealsCount', {
        header: 'Negociaciones',
        cell: ({ row }) => (
          <div className='flex items-center justify-center gap-3 column-width'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {Number(row.original.dealsCount)}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('facturacionTransaccion', {
        header: 'Facturación por transacciones',
        cell: ({ row }) => (
          <div className='flex items-center justify-center gap-3 column-width'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {formatCurrency(Number(row.original.facturacionTransaccion))}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('sucursalesAmount', {
        header: 'Sucursales',
        cell: ({ row }) => (
          <div className='flex items-center justify-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {formatAmount(Number(row.original.sucursalesAmount))}

              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('transacciones_diarias', {
        header: 'Transacciones Diarias',
        cell: ({ row }) => (
          <div className='flex items-center justify-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {formatAmount(Number(row.original.transacciones_diarias))}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('superviorName', {
        header: 'Supervisor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: row.original.supervisorFoto })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.superviorName}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('countryName', {
        header: 'Pais',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: row.original.bandera })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.countryName}
              </Typography>

            </div>
          </div>
        )
      }),
      columnHelper.accessor('city', {
        header: 'Ciudad',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.city}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('contactAddress', {
        header: 'Direccion',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.contactAddress}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('city', {
        header: 'Celular',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.phoneNumber}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('sellerCellType', {
        header: 'Tipo Celular',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              {
                row.original.sellerCellType === 0 &&
                <Chip color='success' label='Android' variant='outlined' />
              }
              {
                row.original.sellerCellType === 1 &&
                <Chip color='info' label='IOS' variant='outlined' />
              }
              {
                row.original.sellerCellType === 2 &&
                <Chip color='secondary' label='Ambos' variant='outlined' />
              }
              {
                row.original.sellerCellType === null &&
                <Chip color='error' label='sin tipo' variant='outlined' />
              }
            </div>
          </div>
        )
      }),
      columnHelper.accessor('email', {
        header: 'Correo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.email}
              </Typography>
            </div>
          </div>
        )
      }),
    ],
    []
  );

  const table = useReactTable({
    data: data as ProspectoResponse[],
    columns,
    filterFns: {
      fuzzy: fuzzyFilter,
    },
    state: {
      rowSelection,
      globalFilter,
      columnFilters, // Incluir columnFilters en el estado
    },
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters, // Manejar cambios en columnFilters
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
  });



  return (
    <div>
      <BootstrapDialog
        onClose={handleProspectDetailClose}
        aria-labelledby="customized-dialog-title"
        open={open}
        maxWidth={'xl'}
      >
        <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title" className={'flex items-center justify-center'}>
          Prospectos creados por {SellerName} en el mes de {MonthNumber > 0 && monthsDictionary[MonthNumber].spanishName}
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={handleProspectDetailClose}
          sx={(theme) => ({
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme.palette.grey[500],
          })}
        >
          <CloseIcon />
        </IconButton>

        <DialogContent dividers>
          <Card>
            <CardContent className='flex flex-col gap-4'>
              {/* Botones Exportar y Nuevo arriba a la derecha */}
              <div className='flex justify-end items-center gap-2'>
                <Buttonexport data={data} />
                <Button variant='contained' color='primary' onClick={handleNuevoOpen}>
                  <i className='tabler-plus text-[24px]'></i>Nuevo
                </Button>
              </div>
              <Grid container spacing={2}>
                {/* Business Information */}

                <div className='flex flex-col gap-4'>
                  {/* Fila de filtros */}
                  {/* <div className='flex items-center gap-2 flex-wrap'>


                  </div> */}

                  {/* Fila del buscador */}
                  <div className='flex items-center gap-2'>
                    <CustomTextField
                      select
                      value={table.getState().pagination.pageSize}
                      onChange={(e) => {
                        table.setPageSize(Number(e.target.value))
                        setPage(1)
                        setRows(Number(e.target.value))
                      }}
                      className='is-[70px]'
                    >
                      <MenuItem value={10}>10</MenuItem>
                      <MenuItem value={25}>25</MenuItem>
                      <MenuItem value={50}>50</MenuItem>
                      <MenuItem value={100}>100</MenuItem>
                    </CustomTextField>
                    <FiltroTipoPlan ValorData={ValorData} size='is-[250px]' valordefecto="Todos" />
                    <CustomTextField
                      placeholder='Buscar...'
                      fullWidth
                      className='is-full sm:is-auto'
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                    <Button variant='contained' color='primary' onClick={() => { LoadData() }}>
                      <i className='tabler-search text-[24px]'></i> Buscar
                    </Button>
                  </div>
                </div>
              </Grid>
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
                                  asc: <i className="tabler-chevron-up text-xl" />,
                                  desc: <i className="tabler-chevron-down text-xl" />
                                }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                              </div>
                            </>
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                {table.getFilteredRowModel().rows.length === 0 ? isLoading ? (
                  <tbody>
                    <tr>
                      <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                        <CircularProgress disableShrink />
                      </td>
                    </tr>
                  </tbody>
                ) : (
                  <tbody>
                    <tr>
                      <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                        No hay datos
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
                        );
                      })}
                  </tbody>
                )}
              </table>
            </div>
            <TablePagination
              component={() =>
                <TablePaginationComponentv2
                  table={table}
                  total={total}
                  onChange={(e: number) => {
                    setPage(Number(e))
                  }}
                  selectedPage={page}
                />}
              count={table.getFilteredRowModel().rows.length}
              rowsPerPage={table.getState().pagination.pageSize}
              page={table.getState().pagination.pageIndex}
              onPageChange={(_, page) => {
                table.setPageIndex(page)
                setPage(page)
              }}
              onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
            />
          </Card>
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={handleProspectDetailClose}>
            Cerrar
          </Button>
        </DialogActions>
      </BootstrapDialog>
      <NegociacionProspecto
        open={openNegociacion}
        onClose={() => { setOpenNegociacion(false) }}
        OnCreatedSuccessfull={ async () => {await ReloadData()}}
        prospect={negociaciones}
      />
      <DialogGenerarLink
        open={openGenerar}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        type={dialogType}
        data={dataEdit}
      />
      <DialogNuevoProspecto
        open={openNuevo}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        type={dialogType}
      />
      <DialogEditProspecto
        open={openEdit}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        type={dialogType}
        data={dataEdit}
      />
      <NewAppDialog
        OpenDialog={openAppCreationDialog}
        CloseDialog={handleCloseAppCreationDialog}
        whatIsThisFor={whatIsThisFor}
        dataForForm={
          dataEdit
            ? {
              ...dataEdit,
              appStatus: dataEdit.appStatus === null ? undefined : dataEdit.appStatus
            }
            : undefined
        }
        disableProspectSelector={true}
        dataForClient={dataForClient as ProspectosTableTypes}
      />
      <DialogCrearMarketplace
        open={openMarketplaceDialog}
        onClose={() => setOpenMarketplaceDialog(false)}
        prospectData={selectedProspectForMarketplace}
        onSuccess={() => {
          setUpdate(!update);
        }}
      />
    </div>
  );
}

export default ReportProspectDeatils;
