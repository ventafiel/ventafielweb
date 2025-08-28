


'use client';

// React Imports
import React from 'react';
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
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import type { TextFieldProps, } from '@mui/material/TextField'
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores';

// Util Imports
import { TraduccionPages } from '@/utils/TraduccionPages';

// import { GetProspectosList, DeleteProspecto, GetAllSupervisor } from '@/libs/CRMApi/ProspectosRequestApi';
import { GetAppInformation, GetAppsList, GetAppStatusStatistics } from '@/libs/CRMApi/AppsRequests'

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
import { type AppCRMTypes, type AppCRMDetailTypes, initialDataToEdit } from '../../../types/apps/CRM/AppCRMTypes';
import NewAppDialog from './DialogCreation/AppDialogCreation';
import AppStoresInfoDialog from './StoresInfo/AppStoresInfo';
import YearSelector from '@/components/Years, Moths & Days selectors/YearSelector';
import MonthSelector from '@/components/Years, Moths & Days selectors/MonthSelector'
import AppStatusGrid from './AppStatusGrid';
import { /*atom,*/ useAtom } from 'jotai';
import { atomWithReset, useResetAtom } from 'jotai/utils';
import type { ClientesInfo } from '@/types/apps/CRM/ClientesTableTypes';
import { AppFromCRM } from '../Atom';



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

const initialDataToEditAtom = atomWithReset(initialDataToEdit)


const TableAppCRM = () => {
    const params = useParams();
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState('');

    // const [typePlanFilter, setTypePlanFilter] = useState<string>('');
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

    const [data, setData] = useState<Array<AppCRMTypes>>([]);
    const [cardStatistics, setCardStatistics] = useState<any>(null);

    // const [openGenerar, setOpenGenerar] = useState<boolean>(false);
    const [openNuevo, setOpenNuevo] = useState<boolean>(false);

    const [dataEdit, setDataForEdit] = useAtom(initialDataToEditAtom);
    const resetDataToEdit = useResetAtom(initialDataToEditAtom);
    const [AppDetailDataToEdit, setAppDetailDataToEdit] = useState<AppCRMDetailTypes | undefined>(undefined);

    // const [dialogType /* setDialogType */] = useState<number>(0);
    const [contador, setContador] = useState(1);
    const [isLoading, setIsLoading] = useState(true)

    // const [update, setUpdate] = useState(false)
    // const [, setUpdateCards] = useAtom(updateCards)
    // const userInfo = JSON.parse(localStorage.getItem("Values")!)
    const [AppStatus, setAppStatus] = useState<number>(10) // 10 = Todos

    // const [supervisores, setSupervisores] = useState<Array<filtroSupervisores>>([])

    // const defaultSellerId = valor.sellerId == '4' ? '0' : (String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId)

    // const [seller, setSeller] = useState(defaultSellerId)
    // const { setSupSellerId } = DataSupSellerState();
    const [AppStorefrom, setAppStorefrom] = useState<number>(0)
    const [OpenAppStoreDialog, setOpenAppStoreDialog] = useState<boolean>(false)
    const [whatIsThisFor, setwhatIsThisFor] = useState<number>(0)
    const [MonthFilter, setMonthFilter] = useState<number>(new Date().getMonth())
    const [ResponsibleId, setResponsibleId] = useState<number>(0)
    const [CreatorId, setCreatorId] = useState<number>(0)
    const [YearFilter, setYearFilter] = useState<number>(new Date().getFullYear())
    const [openClientCreation, setOpenClientCreation] = useState<boolean>(false)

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

        await GetAppsList({ AppStatus: appStatus, MonthAndYear: isoDate, CreatorId: CreatorId, ResponsibleId: ResponsibleId, AllMonths: allMonth }).then((resp: AppCRMTypes[]) => {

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

        // const appListFiltered = data.filter(app => app.appStatus === AppStatus)

        // setData(appListFiltered)
    }, [AppStatus, MonthFilter, YearFilter, CreatorId, ResponsibleId])


    useEffect(() => {
        CallGetAppStatusStatistics();
    }, []);

    // Mapear datos de estadísticas del backend al formato de counts para los cards
    const cardCounts = useMemo(() => {
        if (!cardStatistics) return undefined;

        return {
            sinIniciar: cardStatistics.sinIniciar || 0,
            enDiseno: cardStatistics.enDiseno || 0,
            enPersonalizacion: cardStatistics.enPersonalizacion || 0,
            pruebaGoogleIos: cardStatistics.prueba_Google_Ios || 0,
            produccionGoogle: cardStatistics.produccion_google || 0,
            produccionIos: cardStatistics.produccion_Ios || 0,
            produccionGoogleIos: cardStatistics.produccion_Google_Ios || 0
        };
    }, [cardStatistics]);


    // const handleNuevoOpen = (WhatIsThisFor: number = 0) => {
    //     setwhatIsThisFor(WhatIsThisFor)
    //     setOpenNuevo(true);
    // };

    // const handleEditOpen = (rowdata: AppCRMTypes) => {
    //     setOpenNuevo(true);
    //     setDataForEdit(rowdata);
    // };

    const onAppCreationDialogClose = (isOpen: boolean) => {
        resetDataToEdit();
        const MonthAndYear: Date | null | undefined = new Date(YearFilter, MonthFilter === -1 ? MonthFilter + 1 : MonthFilter) || null;

        CallGetAppsList(AppStatus, MonthAndYear);
        CallGetAppStatusStatistics(); // Actualizar estadísticas también
        setOpenNuevo(isOpen)

    }

    const onAppStoreInfoDialogClose = (isOpen: boolean) => {
        const MonthAndYear: Date | null | undefined = new Date(YearFilter, MonthFilter === -1 ? MonthFilter + 1 : MonthFilter) || null;

        CallGetAppsList(AppStatus, MonthAndYear);
        setOpenAppStoreDialog(isOpen);
    }


    const getAvatar = (params: Pick<any, 'avatar'>) => {
        const { avatar } = params

        return <CustomAvatar src={avatar} size={34} />
    }


    const handleClicOpenAppCreationDialog = (WhatIsThisFor: number = 0, rowdata: AppCRMTypes = {}) => {
        setwhatIsThisFor(WhatIsThisFor)
        setDataForEdit(rowdata);
        setOpenNuevo(true);
    }

    const [dataRowEdit, setDataRowEdit] = useState<ClientesInfo>()

    

    const handleEditApp = async (empresaid: number) => {

        await GetAppInformation({ empresaid: empresaid })
            .then((res) => {
                setwhatIsThisFor(6)
                setDataRowEdit(res.items as ClientesInfo);
                setOpenClientCreation(true);
            })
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

                        <IconButton aria-label="Playstore" size="small" onClick={() => openPlayStore(row.original.appDetails?.filter(apd => apd.store_to_be_Uploaded === 1)[0], row.original.id)}>
                            <SvgIcon>

                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd" d="M4 3.71004V20.29C4.00008 20.5401 4.13353 20.7711 4.35009 20.8961C4.56666 21.0211 4.83345 21.0211 5.05 20.896L19.672 12.476C19.8424 12.3778 19.9473 12.1962 19.9473 11.9995C19.9473 11.8029 19.8424 11.6212 19.672 11.523L5.05 3.10404C4.8333 2.97892 4.56629 2.979 4.34966 3.10423C4.13303 3.22947 3.99972 3.46081 4 3.71104V3.71004Z" stroke="#2F2B3D" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                    <path d="M15 9L4.5 20.5" stroke="#2F2B3D" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                    <path d="M4.5 3.5L15 15" stroke="#2F2B3D" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                            </SvgIcon>
                        </IconButton>
                        <IconButton aria-label="Appstore" size="small" onClick={() => openAppStore(row.original.appDetails?.filter(apd => apd.store_to_be_Uploaded === 2)[0], row.original.id)}>
                            <SvgIcon>

                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="12" cy="12" r="9" stroke="#2F2B3D" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                    <path d="M7.34444 15.6357C7.14322 15.9977 7.2736 16.4543 7.63566 16.6556C7.99771 16.8568 8.45433 16.7264 8.65556 16.3643L7.34444 15.6357ZM9.76156 14.3743C9.96278 14.0123 9.8324 13.5557 9.47034 13.3544C9.10829 13.1532 8.65167 13.2836 8.45044 13.6457L9.76156 14.3743ZM9.8504 11.1237C9.6492 11.4858 9.77961 11.9424 10.1417 12.1436C10.5037 12.3448 10.9604 12.2144 11.1616 11.8523L9.8504 11.1237ZM13.6556 7.36431C13.8568 7.00224 13.7264 6.54562 13.3643 6.34442C13.0022 6.14322 12.5456 6.27363 12.3444 6.63569L13.6556 7.36431ZM8.65556 16.3643L9.76156 14.3743L8.45044 13.6457L7.34444 15.6357L8.65556 16.3643ZM11.1616 11.8523L13.6556 7.36431L12.3444 6.63569L9.8504 11.1237L11.1616 11.8523Z" fill="#2F2B3D" fill-opacity="0.7" />
                                    <path d="M7 13.25C6.58579 13.25 6.25 13.5858 6.25 14C6.25 14.4142 6.58579 14.75 7 14.75V13.25ZM12 14.75C12.4142 14.75 12.75 14.4142 12.75 14C12.75 13.5858 12.4142 13.25 12 13.25V14.75ZM14.9 13.25C14.4858 13.25 14.15 13.5858 14.15 14C14.15 14.4142 14.4858 14.75 14.9 14.75V13.25ZM17 14.75C17.4142 14.75 17.75 14.4142 17.75 14C17.75 13.5858 17.4142 13.25 17 13.25V14.75ZM7 14.75H12V13.25H7V14.75ZM14.9 14.75H17V13.25H14.9V14.75Z" fill="#2F2B3D" fill-opacity="0.7" />
                                    <path d="M15.3444 16.3642C15.5455 16.7263 16.0021 16.8568 16.3642 16.6556C16.7263 16.4545 16.8568 15.9979 16.6556 15.6358L15.3444 16.3642ZM14.1456 11.1178C13.9444 10.7557 13.4878 10.6252 13.1258 10.8264C12.7637 11.0275 12.6332 11.4841 12.8344 11.8462L14.1456 11.1178ZM11.3474 9.16929C11.5486 9.53136 12.0052 9.66178 12.3673 9.46058C12.7294 9.25939 12.8598 8.80278 12.6586 8.44071L11.3474 9.16929ZM11.6556 6.63571C11.4544 6.27364 10.9978 6.14322 10.6357 6.34442C10.2736 6.54561 10.1432 7.00222 10.3444 7.36429L11.6556 6.63571ZM16.6556 15.6358L14.1456 11.1178L12.8344 11.8462L15.3444 16.3642L16.6556 15.6358ZM12.6586 8.44071L11.6556 6.63571L10.3444 7.36429L11.3474 9.16929L12.6586 8.44071Z" fill="#2F2B3D" fill-opacity="0.7" />
                                </svg>
                            </SvgIcon>
                        </IconButton>
                        <OptionMenu
                            iconClassName='text-[22px] text-textSecondary'
                            options={[
                                {
                                    text: TraduccionPages(params).AppModule.Actions_Helper.Ver,
                                    icon: 'tabler-eye text-[22px]',
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            handleClicOpenAppCreationDialog(1, row.original);

                                            //handleClickOpen(row.original, 0);
                                        }
                                    }
                                },
                                {
                                    text: TraduccionPages(params).AppModule.Actions_Helper.Cambiar_estado,
                                    icon: 'tabler-arrow-forward-up text-[22px]',
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            handleClicOpenAppCreationDialog(4, row.original);

                                            //handleClickOpen(row.original, 0);
                                        }
                                    }
                                },
                                {
                                    text: TraduccionPages(params).AppModule.Actions_Helper.Modificar,
                                    icon: 'tabler-edit text-[22px]',
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            //handleClickOpen(row.original, 0);
                                            handleClicOpenAppCreationDialog(2, row.original);
                                        }
                                    }
                                },
                                {
                                    text: TraduccionPages(params).AppModule.Actions_Helper.Modify_products,
                                    icon: 'tabler-edit text-[22px]',
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            //handleClickOpen(row.original, 0);
                                            await handleEditApp(Number(row.original.empresaid));
                                        }
                                    }
                                },

                                {
                                    text: TraduccionPages(params).AppModule.Actions_Helper.Eliminar,
                                    icon: 'tabler-trash text-[22px]',
                                    menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: async () => {
                                            handleClicOpenAppCreationDialog(3, row.original);
                                        }
                                    }
                                }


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

            // columnHelper.accessor('creatorName', {
            //     header: TraduccionPages(params).AppModule.Tabla.Encabezados[2],
            //     cell: ({ row }) => (
            //         <div className='flex items-center gap-3'>
            //             <div>
            //                 {getAvatar({ avatar: row.original.creatorPhoto || 'person' })}
            //             </div>
            //             <div className='flex flex-col'>

            //                 <Typography className='font-medium' color='text.primary'>
            //                     {row.original.creatorName}
            //                 </Typography>
            //             </div>
            //         </div>

            //     )
            // }),
            columnHelper.accessor('appStatus', {
                header: TraduccionPages(params).AppModule.Tabla.Encabezados[3],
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
                            {
                                row.original.appStatus === 10 &&
                                (
                                    <>

                                        <Chip sx={{
                                            height: 'auto',
                                            '& .MuiChip-label': {
                                                display: 'block',
                                                whiteSpace: 'normal',

                                            },
                                        }} label={TraduccionPages(params).AppModule.Status_list[11]} style={{
                                            backgroundColor: "#ffe043",
                                            color: "black"
                                        }} variant='tonal' />
                                    </>
                                )
                            }

                        </div>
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

    const openPlayStore = (appData: AppCRMDetailTypes | undefined, AppId: number | undefined) => {

        setAppStorefrom(1);
        setAppDetailDataToEdit({ ...appData, app_Id: AppId });
        setOpenAppStoreDialog(true);
    }

    const openAppStore = (appData: AppCRMDetailTypes | undefined, AppId: number | undefined) => {

        setAppStorefrom(2)
        setAppDetailDataToEdit({ ...appData, app_Id: AppId });
        setOpenAppStoreDialog(true)
    }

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

    const OnDIalogCloses = (val: boolean) => {
        setOpenClientCreation(val)
    }



    return (
        <div>
            {/* Dashboard de Estados de Aplicaciones */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h5" fontWeight={600} color="text.primary" mb={3}>
                        📊 Estados de Aplicaciones
                    </Typography>
                                        <AppStatusGrid counts={cardCounts}/>
                </CardContent>
            </Card>
            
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
                                        {/* {supervisores.map(option => (
                                            <MenuItem key={option.supervisorData.sellerId} value={option.supervisorData.sellerId}>
                                                <div className='flex items-center'>
                                                    <div className='mr-2'>
                                                        {getFilterAvatar({ avatar: option.supervisorData.foto })}
                                                    </div>
                                                    <span>{option.supervisorData.nombre}</span>
                                                </div>
                                            </MenuItem>
                                        ))} */}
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
            {whatIsThisFor !== 6 ?
                <NewAppDialog OpenDialog={openNuevo} CloseDialog={onAppCreationDialogClose} whatIsThisFor={whatIsThisFor} dataForForm={dataEdit} disableProspectSelector={false} />
                :
                <NewAppDialog OpenDialog={openClientCreation} CloseDialog={(val) => OnDIalogCloses(val)} whatIsThisFor={6} RowDataToEdit={dataRowEdit} disableProspectSelector={true} />
            }


            <AppStoresInfoDialog OpenDialog={OpenAppStoreDialog} ThisAppId={AppDetailDataToEdit?.app_Id} /*dataDetails={AppDetailDataToEdit}*/ CloseDialog={onAppStoreInfoDialogClose} StoreFrom={AppStorefrom} />
        </div>
    );
}

export default TableAppCRM;
