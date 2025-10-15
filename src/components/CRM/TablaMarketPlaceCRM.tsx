


'use client';

// React Imports
import { useState, useEffect, useMemo } from 'react';

// Next Imports
import { useParams } from 'next/navigation';

// MUI Imports
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';
import TablePagination from '@mui/material/TablePagination';
import {
  CircularProgress,/*, Grid*//*, Icon */
  Grid

  // , TextField
} from '@mui/material';
import Chip from '@mui/material/Chip'

// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import type { Dayjs } from 'dayjs';

// import dayjs from 'dayjs';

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
import TablePaginationComponent from '@components/TablePaginationComponent';
import CustomTextField from '@core/components/mui/TextField';
import OptionMenu from '@/@core/components/option-menu';

import type { TextFieldProps, } from '@mui/material/TextField'
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores';

// Util Imports
import { TraduccionPages } from '@/utils/TraduccionPages';

// import { GetProspectosList, DeleteProspecto, GetAllSupervisor } from '@/libs/CRMApi/ProspectosRequestApi';
import { GetAppsInfoMarketplace,  GetAppStatusStatistics } from '@/libs/CRMApi/AppsRequests'

// Style Imports
import tableStyles from '@core/styles/table.module.css';

// import TableAppCRMStyles from '@/components/CRM/AppModule/TableAppCRMStyles.module.css'

// Type Imports
//import type { ProspectosTableTypes } from '@/types/apps/CRM/ProspectosTableTypes';
import CustomAvatar from '@/@core/components/mui/Avatar';

// import Swal from 'sweetalert2';
// import type { filtroSupervisores } from '@/types/apps/CRM/ComisionesTableTypes';
// import { updateCards } from '@/components/Tutorial/atom';
// import { useAtom } from 'jotai';
// import { DataSupSellerState } from '@/store/datafiltroStoreSupVen';
import YearSelector from '@/components/Years, Moths & Days selectors/YearSelector';
import MonthSelector from '@/components/Years, Moths & Days selectors/MonthSelector'

import { /*atom,*/ useAtom } from 'jotai';



import { AppFromCRM } from './Atom';
import { type AppCRMTypes } from '@/types/apps/CRM/AppCRMTypes';

import AddStoreDialog from './AppModule/DialogCreation/AddStoreDialog';
import ViewStoresDialog from './AppModule/DialogCreation/ViewStoresDialog';
import { renderStatusChip } from './utils/renderStatusChip';




// import { position } from 'stylis';

// import { Values } from '../../../types/apps/UserInfo';
// import spacing from '../../../@core/theme/spacing';



declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>;
  }
  interface FilterMeta {
    itemRank: RankingInfo;
  }
}

type AppCRMTypesWithAction = AppCRMTypes & {
  Actions?: string;

};


type DateDiferences = {
  Difference_In_Days: number
  Difference_In_Hours: number
}

// Función de filtro fuzzy
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);

  addMeta({

    itemRank
  });

  return itemRank.passed;
};



// Componente de entrada con debounce
const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number;
  onChange: (value: string | number) => void;
  debounce?: number;
} & Omit<TextFieldProps, 'onChange'>) => {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value);
    }, debounce);

    return () => clearTimeout(timeout);
  }, [value, debounce, onChange]);

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />;
};

const columnHelper = createColumnHelper<AppCRMTypesWithAction>();



export const MarketplaceCRM = () => {
  const params = useParams();
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');

  // const [typePlanFilter, setTypePlanFilter] = useState<string>('');
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const [data, setData] = useState<Array<AppCRMTypes>>([]);
  const [, setCardStatistics] = useState<any>(null);

  const [contador, setContador] = useState(1);
  const [isLoading, setIsLoading] = useState(true)

  const [AppStatus, setAppStatus] = useState<number>(10) // 10 = Todos


  const [MonthFilter, setMonthFilter] = useState<number>(new Date().getMonth())
  const [ResponsibleId, setResponsibleId] = useState<number>(0)
  const [CreatorId, setCreatorId] = useState<number>(0)
  const [YearFilter, setYearFilter] = useState<number>(new Date().getFullYear())
  const [OpenAddStoreDialog, setOpenAddStoreDialog] = useState<boolean>(false)
  const [OpenViewStoresDialog, setOpenViewStoresDialog] = useState<boolean>(false)
  const [selectedMarketplaceId, setSelectedMarketplaceId] = useState<number | undefined>(undefined)
  const [selectedMarketplaceName, setSelectedMarketplaceName] = useState<string | undefined>(undefined)

  const [appFromCRM, setAppFromCRM] = useAtom(AppFromCRM)

  useEffect(() => {
    if (appFromCRM.fromCRM) {
      setGlobalFilter(appFromCRM.search)
      setAppFromCRM({ fromCRM: false, search: '' });
    }
  }, [appFromCRM])

  const CallGetAppsList = async (appStatus: number = 0, date: Date | null | undefined) => {
    let allMonth: boolean = false

    setData([])
    setIsLoading(true);
    const isoDate = date?.toISOString() || null;

    if (MonthFilter === -1) { allMonth = true } else { allMonth = false }

    await GetAppsInfoMarketplace({ AppStatus: appStatus, MonthAndYear: isoDate, CreatorId: CreatorId, ResponsibleId: ResponsibleId, AllMonths: allMonth }).then((resp: AppCRMTypes[]) => {

      setData(resp);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    })
  }

  const CallGetAppStatusStatistics = async () => {
    try {
      const statistics = await GetAppStatusStatistics();

      setCardStatistics(statistics);
    } catch (error) {
      console.error('Error loading app status statistics:', error);
    }
  }




  useEffect(() => {

    const MonthAndYear: Date | null | undefined = new Date(YearFilter, MonthFilter === -1 ? MonthFilter + 1 : MonthFilter) || null;

    CallGetAppsList(AppStatus, MonthAndYear);

  }, [AppStatus, MonthFilter, YearFilter, CreatorId, ResponsibleId])


  useEffect(() => {
    CallGetAppStatusStatistics();
  }, []);



  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }





  const formatDate = (date: Date | string): number | string => {


    let dateFormated: number | string = ""


    // if (typeof date !== typeof "") {

    const dateToDate = new Date(date)
    const month = dateToDate.getMonth() + 1



    dateFormated = dateToDate.getDate().toString() + "/" + month + "/" + dateToDate.getFullYear().toString()


    // }



    return dateFormated === "NaN/NaN/NaN" ? "" : dateFormated;
  }


  const GetDaysCountFromCreationDate = (date: Date | undefined): DateDiferences => {
    const actualDay: Date = new Date();

    let countSinceCreation: number = 0
    let Difference_In_Days: number = 0
    let Difference_In_Hours: number = 0

    if (date != undefined) {
      date = new Date(date)
      countSinceCreation = actualDay.getTime() - date.getTime();
      Difference_In_Days = Number((countSinceCreation / (1000 * 3600 * 24)).toFixed(0));
      Difference_In_Hours = Number((countSinceCreation / (1000 * 60 * 60)).toFixed(0));
    }

    return { Difference_In_Days: Difference_In_Days, Difference_In_Hours: Difference_In_Hours };

  }

  const GetDaysCountFromStatusChanged = (date: Date | undefined): DateDiferences => {
    const actualDay: Date = new Date();
    let countSinceCreation: number = 0
    let Difference_In_Days: number = 0
    let Difference_In_Hours: number = 0

    if (date != undefined) {
      date = new Date(date)
      countSinceCreation = actualDay.getTime() - date.getTime();
      Difference_In_Days = Number((countSinceCreation / (1000 * 3600 * 24)).toFixed(0));
      Difference_In_Hours = Number((countSinceCreation / (1000 * 60 * 60)).toFixed(0));
    }

    return { Difference_In_Days: Difference_In_Days, Difference_In_Hours: Difference_In_Hours };

  }

  const columns = useMemo<ColumnDef<AppCRMTypesWithAction, any>[]>(
    () => [
      columnHelper.accessor('Actions', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[0],
        cell: ({ row }) => (
          <div className='flex items-center'>

            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                
                {
                  text: 'Añadir Tienda',
                  icon: 'tabler-building-store text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      setSelectedMarketplaceId(row.original.empresaid);
                      setSelectedMarketplaceName(row.original.appName);
                      setOpenAddStoreDialog(true);
                    }
                  }
                },
                {
                  text: 'Ver Tiendas',
                  icon: 'tabler-eye text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      setSelectedMarketplaceId(row.original.empresaid);
                      setSelectedMarketplaceName(row.original.appName);
                      setOpenViewStoresDialog(true);
                    }
                  }
                },


              ]}
            />
          </div>
        ),
        enableSorting: false
      }),



      columnHelper.accessor('appName', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[1],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: 'person' })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.appName}
              </Typography>
            </div>
          </div>

        )
      }),

      columnHelper.accessor('appStatus', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[3],
        cell: ({ row }) => (
          <div className='flex items-center gap-3' style={{ width: 200 }}>
            <div className='flex flex-col m2'>
              {renderStatusChip(row.original.appStatus, TraduccionPages(params).AppModule.Status_list)}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tipoMarketplace', {
        header: 'Tipo Marketplace',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {row.original.tipoMarketplace && (
              <Chip
                label={row.original.tipoMarketplace}
                color={row.original.tipoMarketplace === 'Mall' ? 'success' : 'primary'}
                variant="filled"
                size="small"
                sx={{
                  backgroundColor: row.original.tipoMarketplace === 'Mall' ? '#4caf50' : '#2196f3',
                  color: 'white',
                  fontWeight: 'medium'
                }}
              />
            )}
          </div>
        )
      }),
      columnHelper.accessor('DaysSinceItsCreation', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[9],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {/* <Icon className='tabler-calendar-stats' style={{ position: 'relative', top: 5 }} /> */}
                <span></span>
                {/* {`${row.original.creationDate?.getDate().toString()}/${row.original.creationDate?.getMonth().toString()}/${row.original.creationDate?.getFullYear().toString()}`} */}
                {/* {row.original.creationDate?.toString()} */}
                {GetDaysCountFromCreationDate(row.original.creationDate).Difference_In_Days} Días
                <br />
                {GetDaysCountFromCreationDate(row.original.creationDate).Difference_In_Hours} Horas

              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('DaysSinceStatusChanged', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[10],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {/* <Icon className='tabler-calendar-stats' style={{ position: 'relative', top: 5 }} /> */}
                <span></span>
                {/* {`${row.original.creationDate?.getDate().toString()}/${row.original.creationDate?.getMonth().toString()}/${row.original.creationDate?.getFullYear().toString()}`} */}
                {/* {row.original.creationDate?.toString()} */}
                {GetDaysCountFromStatusChanged(row.original.lastStausUpdatedDate).Difference_In_Days} Días
                <br />
                {GetDaysCountFromStatusChanged(row.original.lastStausUpdatedDate).Difference_In_Hours} Horas

              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('responsibleName', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[4],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: row.original.responsiblePhoto || 'person' })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.responsibleName}
              </Typography>
            </div>
          </div>

        )
      }),
      columnHelper.accessor('sellerName', {
        header: 'Vendedor'/*TraduccionPages(params).AppModule.Tabla.Encabezados[4]*/,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: row.original.sellerPhoto || 'person' })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sellerName}
              </Typography>
            </div>
          </div>

        )
      }),

      columnHelper.accessor('sellerCellType', {
        header: 'Tipo de Celular',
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

      columnHelper.accessor('sellerPhonenumber', {
        header: 'Telefono',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>

            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sellerPhonenumber}
              </Typography>
            </div>
          </div>

        )
      }),
      columnHelper.accessor('empresaUserEmail', {
        header: 'Correo Proveedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>

            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.empresaUserEmail}
              </Typography>
            </div>
          </div>

        )
      }),

      columnHelper.accessor('creationDate', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[5],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {/* <Icon className='tabler-calendar-stats' style={{ position: 'relative', top: 5 }} /> */}
                <span></span>
                {/* {`${row.original.creationDate?.getDate().toString()}/${row.original.creationDate?.getMonth().toString()}/${row.original.creationDate?.getFullYear().toString()}`} */}
                {/* {row.original.creationDate?.toString()} */}
                {formatDate(row.original.creationDate || "")}

              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('lastStausUpdatedDate', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[6],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {/* <Icon className='tabler-calendar-stats' style={{ position: 'relative', top: 5 }} /> */}
                <span></span>

                {formatDate(row.original.lastStausUpdatedDate || "")}

              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('sellerName', {
        header: 'Servicio al Cliente',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {/* <Icon className='tabler-calendar-stats' style={{ position: 'relative', top: 5 }} /> */}

                {row.original.sellerName}

              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('empresaid', {
        header: TraduccionPages(params).AppModule.Tabla.Encabezados[8],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>

            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.empresaid}
              </Typography>
            </div>
          </div>

        )
      }),

      columnHelper.accessor('appRNC', {
        header: 'RNC',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>

            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.appRNC}
              </Typography>
            </div>
          </div>

        )
      }),

      
    ],
    []
  );



  const table = useReactTable({
    data: data as AppCRMTypes[],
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

  useEffect(() => {
    const handlePageChange = () => {
      const pagina = table.getState().pagination.pageIndex + 1;
      const resultado = pagina / 10;
      const entero = Number.isInteger(resultado);

      if (entero && resultado >= contador) {
        setContador(resultado + 1);
      }
    };

    handlePageChange();
  }, [table.getState().pagination.pageIndex, contador]);

  // const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
  //     const { avatar } = params

  //     return <CustomAvatar src={avatar} size={22} />
  // }

 

  const handleCreatorSellerSelect = (selectedSellerId: string) => {

    //setSeller(selectedSellerId)
    setCreatorId(Number(selectedSellerId))

    // getfilterdatos(selectedSellerId, typePlanFilter)
  }

  const handleResponsibleSellerSelect = (selectedSellerId: string) => {

    //setSeller(selectedSellerId)
    setResponsibleId(Number(selectedSellerId))

    // getfilterdatos(selectedSellerId, typePlanFilter)
  }

  const onYearChange = (newYear: number) => {
    setYearFilter(newYear)
  }

  const onMonthChange = (newMonth: number) => {
    setMonthFilter(newMonth)
  }





  return (
    <div>
      {/* Dashboard de Estados de Aplicaciones */}
      {/* <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={600} color="text.primary" mb={3}>
            📊 Estados de Aplicaciones
          </Typography>
          <AppStatusGrid counts={cardCounts} />
        </CardContent>
      </Card> */}

      {/* Contenido de la Tabla */}
      <Card>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={2} xs={12}>
            <Grid item xs={1} >
              <MonthSelector selectAll={true} label={TraduccionPages(params).AppModule.Encabezado.Titulos[0]} month={TraduccionPages(params).MesesDelAño} setMonth={onMonthChange} />
            </Grid>
            <Grid item xs={1}>
              <YearSelector label={TraduccionPages(params).AppModule.Encabezado.Titulos[1]} setYear={onYearChange} />
            </Grid>
            <Grid item xs={2} sx={{ mr: 10 }}>
              <CustomSelectVendedores label={TraduccionPages(params).AppModule.Tabla.Encabezados[11]} supervisor={0} onSellerSelect={handleCreatorSellerSelect} creator={true} />
            </Grid>
            <Grid item xs={2} sx={{ mr: 10 }}>
              <CustomSelectVendedores label={TraduccionPages(params).AppModule.Tabla.Encabezados[4]} supervisor={4} onSellerSelect={handleResponsibleSellerSelect} isProgramerOrDesigner={true} />
            </Grid>
            <Grid item xs={4} >
              <div className='flex items-center justify-between gap-4'>


                <div className='flex items-center gap-2' >

                  {/* {
                                valor.sellerId == '4' ? ( */}
                  <CustomTextField defaultValue={10} label={TraduccionPages(params).AppModule.Tabla.Encabezados[3]} select value={AppStatus} onChange={e => { setAppStatus(Number(e.target.value)) }} className='is-[250px]'>

                    <MenuItem value={10} >
                      {TraduccionPages(params).AppModule.Status_list[0]}
                    </MenuItem>
                    <MenuItem value={5} >
                      {TraduccionPages(params).AppModule.Status_list[1]}
                    </MenuItem>
                    <MenuItem value={0} >
                      {TraduccionPages(params).AppModule.Status_list[2]}
                    </MenuItem>
                    <MenuItem value={1} >
                      {TraduccionPages(params).AppModule.Status_list[3]}
                    </MenuItem>
                    <MenuItem value={4} >
                      {TraduccionPages(params).AppModule.Status_list[10]}
                    </MenuItem>
                    <MenuItem value={2} >
                      {TraduccionPages(params).AppModule.Status_list[4]}
                    </MenuItem>
                    <MenuItem value={6} >
                      {TraduccionPages(params).AppModule.Status_list[6]}
                    </MenuItem>
                    <MenuItem value={8} >
                      {TraduccionPages(params).AppModule.Status_list[8]}
                    </MenuItem>
                    <MenuItem value={3} >
                      {TraduccionPages(params).AppModule.Status_list[5]}
                    </MenuItem>
                    <MenuItem value={7} >
                      {TraduccionPages(params).AppModule.Status_list[7]}
                    </MenuItem>
                    <MenuItem value={9} >
                      {TraduccionPages(params).AppModule.Status_list[9]}
                    </MenuItem>

                  </CustomTextField>
                  <DebouncedInput
                    label={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
                    value={globalFilter ?? ''}
                    onChange={value => setGlobalFilter(String(value))}

                    //placeholder={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
                    className='is-[250px]'

                  />
                  {/* )
                                    : (<div></div>)
                            } */}



                </div>



              </div>
            </Grid>
            <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end', mt: 3 }}>
              <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                <CustomTextField
                  select
                  value={table.getState().pagination.pageSize}
                  onChange={e => table.setPageSize(Number(e.target.value))}
                  className='is-[70px]'
                >
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                  <MenuItem value={100}>100</MenuItem>
                </CustomTextField>
                <Buttonexport data={data} />
                {/* <Button variant='contained' color='primary' onClick={() => handleNuevoOpen(0)}>
                                    <i className='tabler-plus text-[24px]'></i> {TraduccionPages(params).AppModule.Btn_new}
                                </Button> */}
              </div>
            </Grid>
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
                    {TraduccionPages(params).NoHayDatos}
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
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page);
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>



      
      

      
      <AddStoreDialog
        open={OpenAddStoreDialog}
        handleClose={() => setOpenAddStoreDialog(false)}
        marketplaceId={selectedMarketplaceId}
      />

      <ViewStoresDialog
        open={OpenViewStoresDialog}
        handleClose={() => setOpenViewStoresDialog(false)}
        marketplaceId={selectedMarketplaceId}
        marketplaceName={selectedMarketplaceName}
      />
    </div>
  );
}