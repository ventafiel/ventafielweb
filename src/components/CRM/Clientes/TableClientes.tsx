'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'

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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports

// import type { ThemeColor } from '@core/types'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import { GetReferimientos } from '@/libs/ReferimientosAPi/ReferimientosRequest'

import { CircularProgress, Grid, /*IconButton,*/ TextField } from '@mui/material'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import OptionMenu from '@/@core/components/option-menu'
import type { ClientesTableTypes } from '@/types/apps/CRM/ClientesTableTypes'
import DialogInfo from '@/components/CRM/Clientes/DialogInformacionCliente'
import DialogCrearNegociacion from '@/components/CRM/Clientes/DialogCrearNegociacion'
import { GetClientesList } from '@/libs/CRMApi/ClientesRequestApi'
import CustomAvatar from '@/@core/components/mui/Avatar'

//import Button from '@mui/material/Button';

//import ClientCreationForm from '@/components/CRM/Clientes/DIalogCLientCreation'
import { atom, useAtom } from 'jotai'
import DialogClientDisable from './DialogClientDisable'
import CustomSelectVendedores from '../CustomSelectVendedores'
import { GetAllSupervisor } from '@/libs/CRMApi/VendedoresRequest'
import type { filtroSupervisores } from '@/types/apps/CRM/ComisionesTableTypes'
import { DataSupSellerState } from '@/store/datafiltroStoreSupVen'
import NewAppDialog from '@/components/CRM/AppModule/DialogCreation/AppDialogCreation'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import type { NegotiationClient } from '@/types/apps/CRM/Negotiations/NegotiationsTypes'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = ClientesTableTypes & {
  action?: string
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

const columnHelper = createColumnHelper<ProductsTypesWithAction>()

const ClientCreationFormTypeAtom = atom<number>(0)

const TableCRM = () => {
  const params = useParams()
  const [rowSelection, setRowSelection] = useState({})

  const [globalFilter, setGlobalFilter] = useState('')
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [loading, setLoading] = useState<boolean>(true)
  const [supervisorId, setSupervisorId] = useState<number>(0)
  const [supervisores, setSupervisores] = useState<Array<filtroSupervisores>>([])
  const { setSupSellerId } = DataSupSellerState();


  //const valor = JSON.parse(localStorage.getItem('Values')!)

  const [data, setData] = useState<Array<ClientesTableTypes>>([])

  useEffect(() => {
    setSupSellerId(String(supervisorId));
  }, [supervisorId])
  useEffect(() => {
    GetAllSupervisor().then(response => {
      setSupervisores(response)
    })
  }, [])

  useEffect(() => {
    if (valor.sellerId !== '4') {
      setSupervisorId(valor.sellerId)
    }
  }, [valor.sellerId, supervisorId])

  const [dataDetails, setDataDatails] = useState()

  //const [updated, setUpdateTable] = useState(false)
  const defaultSellerId = valor.sellerId == '4' ? '' : (String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : valor.sellerId)
  const [seller, setSeller] = useState(defaultSellerId)

  const [openInfo, setOpenInfo] = useState<boolean>(false)

  const [openClientCreation, setOpenClientCreation] = useState<boolean>(false)

  const [/*ClientCreationFormType*/, setClientCreationFormType] = useAtom(ClientCreationFormTypeAtom)

  //const [FormType, setFormType] = useAtom(ClientCreationFormTypeAtom)

  const [DisableClient, setDisableClient] = useState<boolean>(false)
  const [openCrearNegociacion, setOpenCrearNegociacion] = useState<boolean>(false)
  const [searchTerm, setSearchTerm] = useState('');
  
  //Estados para paginación del lado del servidor
  const [total, setTotal] = useState(0); // Total de registros desde el servidor
  const [rows, setRows] = useState(10); // Filas por página
  const [page, setPage] = useState(1); // Página actual

  const [negociaciones, setNegociaciones] = useState<NegotiationClient>({
    ClienteId: '',
    contactCode: '',
    contactName: '',
    ClienteName: '',
    clientCode: ''
  })

  useEffect(() => {
    if (!openClientCreation) {
      GetClientes()
    }
  }, [seller, openClientCreation, page, rows])

  const GetClientes = async () => {
    setLoading(true)


    const getEmail = () => {
      const userinfo = JSON.parse(localStorage.getItem('Values')!)

      return userinfo.correo;
    }

    const params = {
      companyId: valor.companycode,
      seller: seller,
      emial: getEmail(),
      page: page,
      rows: rows
    }

    await GetClientesList(params).then(response => {

      if (response == "Clientes no encontrados") {
        setData([])
        setLoading(false)
      }

      if (Array.isArray(response.items)) {
        setData(response.items)
        setTotal(response.total); // Guardar total de registros del servidor
        setLoading(false)
      }

    }).catch(() => {
      setLoading(false)
    })

  }


  // Filtro Por supervisor, Trae todas las comisiones de los vendedores que son supervisados por el supervisor seleccionado
  /*  useEffect(() => {
     if (supervisorId != 0) {
       const comisionesFiltradas: ComisionesTableTypes[] = []

       data.forEach(item => {

         const supervisorDataSelected = supervisores.find(item => item.supervisorData.sellerId == supervisorId)

         supervisorDataSelected?.sellerIdSupervisados.map(s => {
           if (s == Number(item.sellerId)) {
             comisionesFiltradas.push(item);
           }
         })

       })

       setDataFiltered(comisionesFiltradas)
     } else {
       setDataFiltered(data)
     }

   }, [supervisorId, data]) */

  useEffect(() => {
    setSeller("")
  }, [supervisorId])

  const handleClickOpen = (rowdata: any, type: number) => {
    if (type == 0) {
      setOpenInfo(true)
      setDataDatails(rowdata)
    }

  }

  const OpenClientEditForm = (rowdata: any, typeOfForm: number) => {
    if (typeOfForm = 1) {
      setOpenClientCreation(true);
      setClientCreationFormType(typeOfForm);
      setDataDatails(rowdata)
    }
  }

  const handleClientDisable = (rowdata: any) => {

    setDataDatails(rowdata)
    setDisableClient(true)

  }

  const CreateNegotation = (rowdata: any) => {
    setDataDatails(rowdata)
    setOpenCrearNegociacion(true)
  }

  const OnCloseDisableDialog = (val: boolean) => {
    setDisableClient(val)
  }

  const handleClose = () => {
    setOpenInfo(false)
  }

  const handleCloseUpdate = () => {
    setOpenInfo(false)
  }

  // const openClientCreationModal = () => {
  //   setOpenClientCreation(true);
  //   setClientCreationFormType(0);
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
                text: 'Informacion del Cliente',
                icon: 'tabler-edit text-[22px]',
                menuItemProps: {
                className: 'flex items-center gap-2 text-textSecondary',
                onClick: async () => {
                  handleClickOpen(row.original, 0)
                }
                }
              },
              {
                text: 'Editar Cliente',
                icon: 'tabler-edit text-[22px]',
                menuItemProps: {
                className: 'flex items-center gap-2 text-textSecondary',
                onClick: async () => {
                  OpenClientEditForm(row.original, 1)
                }
                }
              },
              {
                text: 'Deshabilitar Cliente',
                icon: 'tabler-accessible-off text-[22px]',
                menuItemProps: {
                className: 'flex items-center gap-2 text-textSecondary',
                onClick: async () => {
                  handleClientDisable(row.original)
                }
                }
              },
              {
                text: 'Crear Negociaciones',
                icon: 'tabler-plus text-[22px]',
                menuItemProps: {
                className: 'flex items-center gap-2 text-textSecondary',
                onClick: async () => {
                  CreateNegotation(row.original)
                  setNegociaciones({
                        ClienteId: String(row.original.empresaId) || '',
                        ClienteName: row.original.name || '',
                        contactCode: row.original.correoVendedor || '',
                        contactName: row.original.salesPersonName || '',
                        salesPersonName: row.original.salesPersonName || '',
                        customerService: row.original.customerService || '',
                        clientCode: row.original.clientCode || '',
                        salesPersonCode: row.original.salesPersonCode || ''
                      });
                }
                }
              },
              ]}
            />
            </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('empresaId', {
        header: 'Id Empresa',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Grid item xs={12}>
                <Typography className='font-medium' color='text.primary'>
                  {row.original.empresaId}
                </Typography>
              </Grid>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('name', {
        header: 'Cliente',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: '' })}
            </div>
            <div className='flex flex-col'>
              <Grid item xs={12}>
                <Typography className='font-medium' color='text.primary'>
                  {row.original.name}
                </Typography>
              </Grid>
              <Grid item>
                <Typography className='font-medium' color='text.secondary'>
                  {row.original.email}
                </Typography>
              </Grid>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('salesPersonName', {
        header: 'Vendedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {/* Foto del vendedor */}
            <div>
              {getAvatar({ avatar: row.original.salesPersonPhoto })}
            </div>
            {/* Nombre y correo del vendedor */}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.salesPersonName}
              </Typography>
              <Typography className='font-medium' color='text.secondary'>
                {row.original.correoVendedor}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('dealsCount', {
        header: 'Negociaciones',
        cell: ({ row }) => (
          <div className='flex items-center gap-3 justify-center '>
            <div className='flex flex-col'>
              <Grid item xs={12}>
                <Typography className='font-medium' color='text.primary'>
                  {row.original.dealsCount}
                </Typography>
              </Grid>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombreSupervisor', {
        header: 'Supervisor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {/* Foto del vendedor */}
            <div>
              {getAvatar({ avatar: row.original.fotoSupervisor })}
            </div>
            {/* Nombre y correo del vendedor */}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombreSupervisor}
              </Typography>
              <Typography className='font-medium' color='text.secondary'>
                {row.original.correoSupervisor}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('apps', {
        header: 'apps',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.apps}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombrePais', {
        header: 'Pais',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div>
              {getAvatar({ avatar: row.original.fotoPais })}
            </div>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombrePais}
              </Typography>

            </div>
          </div>
        )
      }),
      columnHelper.accessor('city', {
        header: 'ciudad',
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

      columnHelper.accessor('phoneNumber', {
        header: 'telefono',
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

      columnHelper.accessor('address', {
        header: 'Direccion',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.address}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('sector', {
        header: 'Sector',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sector}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('clientType', {
        header: 'tipo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.clientType}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('employeesQuantity', {
        header: 'tamaño',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.employeesQuantity}
              </Typography>
            </div>
          </div>
        )
      }),

      // columnHelper.accessor('verProductos', {
      //   header: 'Ver Productos',
      //   cell: ({ }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           <IconButton>
      //             <i className='tabler-eye text-[30px]'></i>
      //           </IconButton>
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),
    ],
    []
  )

  const table = useReactTable({
    data: data as ClientesTableTypes[],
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
        pageIndex: 0,
        pageSize: rows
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
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    manualPagination: true, //Paginación manual controlada desde el servidor
    pageCount: Math.ceil(total / rows) //Total de páginas calculado con datos del servidor
  })

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={22} />
  }

  const handleSellerSelect = (selectedSellerId: string) => {

    setSeller(selectedSellerId)
  }

  const filteredSupervisors = supervisores.filter(option =>
    option.supervisorData.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const OnDIalogCloses = (val: boolean) => {
    setOpenClientCreation(val)
  }

  return (
    <div>
      <DialogClientDisable ClientData={dataDetails} OpenDisableDialog={DisableClient} CloseDisableDialog={OnCloseDisableDialog} />
      <DialogCrearNegociacion
        open={openCrearNegociacion}
        onClose={() => setOpenCrearNegociacion(false)}
        prospect={negociaciones}
      />
      <DialogInfo open={openInfo} onClose={handleClose} onCloseUpdate={handleCloseUpdate} data={dataDetails} />
      {/* <ClientCreationForm openClientCreationModal={openClientCreation} ClientFormType={ClientCreationFormType} RowDataToEdit={dataDetails} closeClientCreationModal={(val) => setOpenClientCreation(val)} /> */}
      <NewAppDialog OpenDialog={openClientCreation} whatIsThisFor={5} CloseDialog={(val) => OnDIalogCloses(val)} RowDataToEdit={dataDetails} disableProspectSelector={true} />
      <Card>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
                className='is-[250px]'
              />
              {/* NUEVO: Filtro de supervisores con búsqueda en tiempo real (solo admins) */}
              {
                valor.sellerId == '4' ? (
                  <CustomTextField select value={supervisorId} onChange={e => setSupervisorId(Number(e.target.value))} className='is-[250px]'
                    onInput={e => e.stopPropagation()}
                    onKeyDown={e => e.stopPropagation()}
                    onKeyDownCapture={e => e.stopPropagation()}
                    onKeyUp={e => e.stopPropagation()}
                    onKeyUpCapture={e => e.stopPropagation()}
                    SelectProps={{
                      MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
                    }}
                  >
                    {/* Campo de búsqueda */}
                    <MenuItem>
                      <TextField
                        autoFocus
                        placeholder="Buscar..."
                        size="small"
                        fullWidth
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        onClick={e => e.stopPropagation()} // Evita que el menú se cierre
                        onMouseDown={e => e.stopPropagation()} // También evita el cierre
                      />
                    </MenuItem>
                    <MenuItem value={0} >
                      Todos los Supervisores
                    </MenuItem>
                    {filteredSupervisors.map(option => (
                      <MenuItem key={option.supervisorData.sellerId} value={option.supervisorData.sellerId}>
                        <div className='flex items-center'>
                          <div className='mr-2'>
                            {getFilterAvatar({ avatar: option.supervisorData.foto })}
                          </div>
                          <span>{option.supervisorData.nombre}</span>
                        </div>
                      </MenuItem>
                    ))}
                  </CustomTextField>) : (<div></div>)
              }
              <CustomSelectVendedores label="" supervisor={supervisorId} onSellerSelect={handleSellerSelect} />
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            {/* <Button variant="contained" size="medium" onClick={openClientCreationModal}>
              <i className='tabler-plus' />  Agregar Cliente
            </Button> */}
            <CustomTextField
              select
              value={table.getState().pagination.pageSize}
              onChange={(e) => {
                table.setPageSize(Number(e.target.value))

                setPage(1) // Resetear a página 1 cuando cambia el tamaño
                setRows(Number(e.target.value)) // Actualizar rows para la petición al servidor

              }}
              className='is-[70px]'
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
            </CustomTextField>
            <Buttonexport data={data} />
            {/* <ButtonCrear
            buttonTitle={TraduccionPages(params).Referimiento.ReferidosTabla.nuevoReferido}
            Dialog={DialogNuevoReferido}
            updateTable={updateTable}
          /> */}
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
                    {loading == true ?
                      (<CircularProgress></CircularProgress>) : ("No data available")
                    }

                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table
                  .getRowModel()
                  .rows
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
        {/* NUEVO: Paginación del servidor con TablePaginationComponentv2 */}
        <TablePagination
          component={() =>

            //TODO:  1. para implementar la paginación en otro componente, empezar por integrar este componente
            //total = numero total de los datos obtenidos, selectedPage = pagina seleccionada, cuando cambia la paginacion se dispara el onChange
            <TablePaginationComponentv2
              table={table}
              total={total}
              onChange={(e) => {
                setPage(Number(e))
              }}
              selectedPage={page}
            />}
          count={total}
          rowsPerPage={table.getState().pagination.pageSize}
          page={page - 1}
          onPageChange={() => {}}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </div>
  )
}

export default TableCRM
