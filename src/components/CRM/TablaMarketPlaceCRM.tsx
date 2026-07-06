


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
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Skeleton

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



// Util Imports
import { TraduccionPages } from '@/utils/TraduccionPages';

import { GetProspectosList } from '@/libs/CRMApi/ProspectosRequestApi';
import { GetAppsInfoMarketplace,  GetAppStatusStatistics } from '@/libs/CRMApi/AppsRequests'

// Style Imports
import tableStyles from '@core/styles/table.module.css';



// Type Imports

import CustomAvatar from '@/@core/components/mui/Avatar';

import YearSelector from '@/components/Years, Moths & Days selectors/YearSelector';
import MonthSelector from '@/components/Years, Moths & Days selectors/MonthSelector'

import { /*atom,*/ useAtom } from 'jotai';



import { AppFromCRM } from './Atom';
import { type AppCRMTypes } from '@/types/apps/CRM/AppCRMTypes';

import AddStoreDialog from './AppModule/DialogCreation/AddStoreDialog';
import ViewStoresDialog from './AppModule/DialogCreation/ViewStoresDialog';
import DialogCrearMarketplace from '@/components/CRM/DialogCrearMarketplace';

import type { ProspectoResponse } from '@/types/apps/CRM/ProspectosTableTypes';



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



// Función de filtro fuzzy
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);

  addMeta({

    itemRank
  });

  return itemRank.passed;
};



// Componente de entrada con debounce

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

  const [AppStatus, ] = useState<number>(10) // 10 = Todos


  const [MonthFilter, setMonthFilter] = useState<number>(new Date().getMonth())
  const [ResponsibleId, ] = useState<number>(0)
  const [CreatorId, ] = useState<number>(0)
  const [YearFilter, setYearFilter] = useState<number>(new Date().getFullYear())
  const [OpenAddStoreDialog, setOpenAddStoreDialog] = useState<boolean>(false)
  const [OpenViewStoresDialog, setOpenViewStoresDialog] = useState<boolean>(false)
  const [selectedMarketplaceId, setSelectedMarketplaceId] = useState<number | undefined>(undefined)
  const [selectedMarketplaceName, setSelectedMarketplaceName] = useState<string | undefined>(undefined)

  const [appFromCRM, setAppFromCRM] = useAtom(AppFromCRM)

  // Crear Marketplace desde un prospecto: selector de prospecto -> DialogCrearMarketplace
  const [openSelectProspecto, setOpenSelectProspecto] = useState<boolean>(false)
  const [openMarketplaceDialog, setOpenMarketplaceDialog] = useState<boolean>(false)
  const [selectedProspectForMarketplace, setSelectedProspectForMarketplace] = useState<ProspectoResponse | null>(null)
  const [prospectos, setProspectos] = useState<ProspectoResponse[]>([])
  const [prospectoSearch, setProspectoSearch] = useState<string>('')
  const [loadingProspectos, setLoadingProspectos] = useState<boolean>(false)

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

  // Trae los prospectos para el selector, filtrando por texto (mismo patrón que AppDialogCreation).
  const CallGetProspectos = async (search: string = '') => {
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const param = {
      companyCode: 'TB',
      pageNumber: 1,
      typePlan: '',
      sellerId: '0',
      supervisorId: 0,
      currentUserEmail: valor?.correo ?? '',
      search
    }

    try {
      setLoadingProspectos(true)
      const resp: ProspectoResponse[] = await GetProspectosList(param)

      resp.sort((a, b) => (a.companyName && b.companyName ? a.companyName.localeCompare(b.companyName) : 0))
      setProspectos(resp)
    } catch (error) {
      console.error('Error cargando prospectos:', error)
      setProspectos([])
    } finally {
      setLoadingProspectos(false)
    }
  }

  // Abre el selector de prospecto desde el botón "+ Nuevo".
  const handleNuevoOpen = () => {
    setProspectoSearch('')
    CallGetProspectos('')
    setOpenSelectProspecto(true)
  }

  // Al elegir un prospecto: si no tiene Marketplace se crea; si ya existe, se filtra en esta misma tabla.
  const handleProspectoSelected = (prospecto: ProspectoResponse) => {
    setOpenSelectProspecto(false)

    if (prospecto.appStatus == null) {
      setSelectedProspectForMarketplace(prospecto)
      setOpenMarketplaceDialog(true)
    } else {
      // Ya existe: estamos en la tabla de Marketplace, así que filtramos por el nombre de la app.
      setGlobalFilter(String(prospecto.appName))
    }
  }

  // Refresca la tabla de Marketplace tras crear uno nuevo.
  const refreshMarketplaceList = () => {
    const MonthAndYear = new Date(YearFilter, MonthFilter === -1 ? MonthFilter + 1 : MonthFilter)

    CallGetAppsList(AppStatus, MonthAndYear)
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
        header: 'NAME',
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

      columnHelper.accessor('tipoMarketplace', {
        header: 'Tipo Marketplace',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {row.original.tipoMarketplace && (
              <Chip
                label={row.original.tipoMarketplace}
                variant="filled"
                size="small"
                sx={{
                  backgroundColor: row.original.tipoMarketplace === 'Mall' ? '#ddf6e8' : '#e3f2fd',
                  color: row.original.tipoMarketplace === 'Mall' ? '#28c76f' : '#42a5f5',
                  fontWeight: 'bold'
                }}
              />
            )}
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
                <Button variant='contained' color='primary' onClick={handleNuevoOpen}>
                  <i className='tabler-plus text-[24px]'></i> {TraduccionPages(params).AppModule.Btn_new}
                </Button>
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

      {/* Selector de prospecto para crear un Marketplace nuevo */}
      <Dialog
        open={openSelectProspecto}
        onClose={() => setOpenSelectProspecto(false)}
        maxWidth='sm'
        fullWidth
        PaperProps={{ sx: { minWidth: { sm: 480 } } }}
      >
        <DialogTitle>
          <div className='flex items-center justify-between'>
            <Typography variant='h5'>Seleccionar Prospecto</Typography>
            <IconButton size='small' onClick={() => setOpenSelectProspecto(false)}>
              <i className='tabler-x text-textPrimary' />
            </IconButton>
          </div>
        </DialogTitle>
        <DialogContent>
          <CustomTextField
            fullWidth
            placeholder='Buscar por nombre o RNC...'
            value={prospectoSearch}
            onChange={e => {
              setProspectoSearch(e.target.value)
              CallGetProspectos(e.target.value)
            }}
            className='mb-3'
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='tabler-search text-xl text-textSecondary' />
                </InputAdornment>
              )
            }}
          />

          {loadingProspectos ? (
            <List sx={{ maxHeight: 340, overflow: 'hidden' }}>
              {[...Array(5)].map((_, i) => (
                <div key={i} className='flex items-center gap-3 plb-2 pli-3'>
                  <Skeleton variant='circular' width={38} height={38} />
                  <div className='flex-1'>
                    <Skeleton variant='text' width='55%' height={20} />
                    <Skeleton variant='text' width='35%' height={16} />
                  </div>
                </div>
              ))}
            </List>
          ) : prospectos.length === 0 ? (
            <div className='flex flex-col items-center justify-center gap-2 plb-10'>
              <i className='tabler-user-search text-[48px] text-textSecondary' />
              <Typography color='text.secondary'>No se encontraron prospectos</Typography>
            </div>
          ) : (
            <List sx={{ maxHeight: 340, overflow: 'auto' }}>
              {prospectos.map(prospecto => (
                <ListItemButton
                  key={prospecto.contactCode ?? prospecto.id}
                  onClick={() => handleProspectoSelected(prospecto)}
                  sx={{
                    borderRadius: 1,
                    mb: 1,
                    '&:hover': { backgroundColor: 'action.hover' }
                  }}
                >
                  <ListItemAvatar>
                    <CustomAvatar size={38}>{prospecto.companyName?.charAt(0) ?? '?'}</CustomAvatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography className='font-medium' color='text.primary'>
                        {prospecto.companyName}
                      </Typography>
                    }
                    secondary={
                      <Typography variant='body2' color='text.secondary'>
                        {prospecto.vatRegistrationNumber}
                      </Typography>
                    }
                  />
                  {prospecto.appStatus != null && (
                    <Chip label='Ver marketplace' size='small' variant='tonal' color='info' sx={{ mr: 2 }} />
                  )}
                  <i className='tabler-chevron-right text-xl text-textSecondary' />
                </ListItemButton>
              ))}
            </List>
          )}
        </DialogContent>
      </Dialog>

      <DialogCrearMarketplace
        open={openMarketplaceDialog}
        onClose={() => setOpenMarketplaceDialog(false)}
        prospectData={selectedProspectForMarketplace}
        onSuccess={refreshMarketplaceList}
      />
    </div>
  );
}