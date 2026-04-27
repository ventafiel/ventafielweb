'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

import DialogNewCliente from '@/components/LoyaltyComponents/Clientes/DialogNewCliente'

import TablePagination from '@mui/material/TablePagination'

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

import {
  getAllCustomers,
  getAllCountries,
  getAllStates,
  getAllCities
} from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { CustomersType } from '@/types/apps/Customers'

// import { valor } from '@/views/Login'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'

// import OptionMenu from '@/@core/components/option-menu'
import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'
import { useTour } from '@reactour/tour'

// import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
// import PermisosAcciones from '@/components/PermisosAcciones'
// import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'


declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = CustomersType & {
  action?: string
}

interface Country {
  countryId: number
  country: string
  countryCode: string
}

interface Cities {
  cityId: number
  city: string
}
interface State {
  regionId: number
  region: string
  code: string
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

type Props = {
  params: any
}

const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const ClientesListTable = ({ params }: Props) => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [pais, setPais] = useState<number>(0)
  const [paisName, setPaisName] = useState<string>('')
  const [prevPais, setPrevPais] = useState(pais)

  const [estado, setEstado] = useState<string>('')
  const [ciudad, setCiudad] = useState<string>('')

  //const [tipo, setTipo] = useState<string>('')
  const [dialogType] = useState<number>(0)

  const parmas = { pais: pais, empresaid: valor.empresaId, ciudad: ciudad, estado: estado/*, tipo: tipo */ }
  const datacustomers = UseFidelizacionRequestApi(getAllCustomers, parmas)
  const datacontries = UseFidelizacionRequestApi(getAllCountries)

  // const [countryOptions, setCountryOptions] = useState<Country[]>([])
  const [countryOptions, setCountryOptions] = useState<Country[]>([])

  const [estadoOptions, setEstadoOptions] = useState<State[]>([])
  const [ciudadOptions, setCiudadOptions] = useState<Cities[]>([])

  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [updateTrigger, setUpdateTrigger] = useState(false)

  const [dataCustomer] = useState<CustomerType>()
  const [search, setSearch] = useState<string>('')

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const params = { pais, empresaid: 8, ciudad, estado, tipo }
  //       const result = await getAllCustomers(params)

  //       setData(result)
  //     } catch (error) {
  //       console.error('Error fetching customers:', error)
  //     }
  //   }

  //   fetchData()
  // }, [])

  const [initialData, setInitialData] = useState<CustomersType[]>([])

  useEffect(() => {
    try {
      const parmas = { pais: pais, empresaid: valor.empresaId, ciudad: ciudad, estado: estado /*tipo: tipo*/ }

      // parmas.empresaid = 8

      getAllCustomers(parmas).then(result => {
        setData(result)
        setInitialData(result)
      })
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }, [updateTrigger, estado, pais, ciudad, /*tipo,*/ valor.empresaId])

  /*
  const handleClickOpen = (rowdata: any, type: number) => {
    setDialogType(type)

    if (type === 0) {
      getCustomer(rowdata.tarjetaid).then(result => {
        setDataCustomer(result)
      })
    } else {
      setDataCustomer(rowdata)
    }

    setOpenCreate(true)
  }
  */

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = () => {
    setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
    setOpenCreate(false)
  }

  useEffect(() => {
    if (datacontries) {
      setCountryOptions(datacontries.data)
    }
  }, [datacontries])

  const CustomersData = datacustomers.data

  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<CustomersType[]>([])

  // const [data, setData] = useState(...[CustomersData])


  /*const handleClick = async () => {
    try {
      // parmas.empresaid = 8
      parmas = { pais: pais, empresaid: valor.empresaId, ciudad: ciudad, estado: estado, tipo: tipo }

      const result = await getAllCustomers(parmas)

      setData(result)
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }*/

  // Hooks
  // const { lang: locale } = useParams()

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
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

      // columnHelper.accessor('action', {
      //   header: 'Action',
      //   cell: ({ row }) => (
      //     <div className='flex items-center'>
      //       <PermisosAcciones
      //         submoduloId={SUBMODULE_IDS.LOYALTY_CLIENTES}
      //         options={[
      //           {
      //             text: 'Editar Cliente',
      //             icon: 'tabler-edit text-[22px]',
      //             accionId: ACTION_IDS.EDITAR_CLIENTE_LOYALTY,
      //             linkProps: {
      //               className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
      //             },
      //             menuItemProps: {
      //               className: 'flex items-center gap-2 text-textSecondary',
      //               onClick: async () => {
      //                 handleClickOpen(row.original, 0)
      //               }
      //             }
      //           }
      //         ]}
      //       >
      //         {(filteredOptions) => (
      //           <OptionMenu
      //             iconClassName='text-[22px] text-textSecondary'
      //             options={filteredOptions}
      //           />
      //         )}
      //       </PermisosAcciones>
      //     </div>
      //   ),
      //   enableSorting: false
      // }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Nombre,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {getAvatar({ avatar: row.original.avatar, nombre: row.original.nombre })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('puntos', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Puntos,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.puntos}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('tarjetaid', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Tarjeta,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tarjetaid}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('telefono', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Telefono,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.telefono}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('correo', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Correo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.correo}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('country', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Pais,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.country}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('estado', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estado}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('city', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Ciudad,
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

      columnHelper.accessor('tipo', {
        header: TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Tipo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipo}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    [params]
  )

  const table = useReactTable({
    data: data as CustomersType[],
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  const getAvatar = (params: Pick<CustomersType, 'avatar' | 'nombre'>) => {
    const { avatar, nombre } = params

    if (avatar) {
      return <CustomAvatar src={avatar} skin='light' size={34} />
    } else {
      return (
        <CustomAvatar skin='light' size={34}>
          {nombre as string}
        </CustomAvatar>
      )
    }
  }

  // const EstadoOptions = []

  useEffect(() => {
    getAllStates(parmas.pais)
      .then(result => {
        setEstadoOptions(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })

    if (estado) {
      getAllCities(estado)
        .then(result => {
          setCiudadOptions(result)
        })
        .catch(error => {
          console.error('Error fetching cities:', error)
          setCiudadOptions([])
        })
    } else {
      setCiudadOptions([])
    }

    const filteredData = CustomersData?.filter(cliente => {
      if (
        cliente

        // (pais && cliente.pais !== pais) ||
        // (estado && cliente.estado !== estado) ||
        // (ciudad && cliente.ciudad !== ciudad) ||
        // (tipo && cliente.tipo !== tipo)
      ) {
        return false
      }

      return true
    })

    setPrevPais(pais)
    setData(filteredData)
  }, [pais, prevPais, parmas.pais, estado, ciudad, /*tipo*/ CustomersData, setData])

  /*const TipoOptions = [
    { id: 1, name: 'Estándar' },
    { id: 2, name: 'Premium' }
  ]
*/
  useEffect(() => {
    if (search === '') {
      setData(initialData)

      return
    }

    const filteredData = data.filter(cliente =>
      cliente.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      cliente.correo?.toLowerCase().includes(search.toLowerCase()) ||
      cliente.city?.toLowerCase().includes(search.toLowerCase()) ||
      cliente.country?.toLowerCase().includes(search.toLowerCase()) ||
      cliente.tarjetaid?.toString().includes(search.toLowerCase()) ||
      ((ciudad !== '' && ciudad != null) && cliente.city?.toLowerCase().includes(ciudad.toLowerCase())) ||
      ((estado !== '' && estado != null) && cliente.estado?.toLowerCase().includes(estado.toLowerCase())) ||
      ((paisName !== '' && paisName != null) && cliente.country?.toLowerCase().includes(paisName.toLowerCase()))
    )

    setData(filteredData)
  }, [search, estado, ciudad, paisName, initialData, data])

  return (
    <>
      <div className=''>
        <DialogNewCliente
          open={openCreate}
          onClose={handleClose}
          onCloseUpdate={handleCloseUpdate}
          type={dialogType}
          data={dataCustomer}
        />
      </div>
      <Card>
        <Grid container spacing={6}>
          <Grid item xs={15} sm={6} md={4} lg={2}>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
              <Typography
                variant='h1' // Cambia el tamaño de la letra a un tamaño grande (h4)
                fontWeight='bold' // Aplica negritas al texto
                className='font-medium'
                color='text.primary'
              >
                {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Clientes}
              </Typography>
            </CardContent>
          </Grid>
        </Grid>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={8} className='step-2'>
            <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                id='select-country'
                value={pais}
                onChange={(e) => {
                  setPaisName(countryOptions?.find(o => o.countryId == Number(e.target.value))?.country || '')
                  setPais(Number(e.target.value))
                  setEstado('')
                  setCiudad('')
                }}
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}

              // onClick={() => handleSelectCountryClick(parmas, getAllStates)}
              >
                <MenuItem key={0} value={0}>
                  Paises
                </MenuItem>
                {countryOptions.map(option => (
                  <MenuItem key={option.countryId} value={option.countryId}>
                    {option.country}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                fullWidth
                sx={{ mx:-20}}
                id='select-country'
                value={estado}
                onChange={e => {
                  setEstado(e.target.value)
                  setCiudad('')
                }}
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>
                  {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                </MenuItem>

                {estadoOptions?.map(option => (
                  <MenuItem key={option.regionId} value={option.regionId}>
                    {option.region}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                fullWidth
                sx={{ mx: -40}}
                id='select-country'
                value={ciudad}
                onChange={e => setCiudad(e.target.value)}
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>
                  {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Ciudad}
                </MenuItem>

                {/* Itera sobre las opciones del objeto */}
                {ciudadOptions.map(option => (
                  <MenuItem key={option.cityId} value={option.cityId}>
                    {option.city}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            {/*          <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField
                select
                id='select-country'
                value={tipo}
                onChange={e => setTipo(e.target.value)}
                className='is-[250px]'
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>
                  {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Tipo}
                </MenuItem>
                {TipoOptions.map(option => (
                  <MenuItem key={option.id} value={option.name}>
                    {option.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>*/}
          </Grid>
        </CardContent>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[70px]'
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
              </CustomTextField>
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <CustomTextField
              value={search}
              onChange={e => {
                setSearch(String(e.target.value))
              }}
              placeholder={TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.Funciones.Buscar}
              className='is-[250px]'
            />

            {/* <Button onClick={() => setIsOpen(true)}>Tour</Button> */}
            <div className='step-4'>
              {/* <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_LOYALTY}> */}
                <Buttonexport data={data} />
              {/* </AccionPermisoWrapper> */}
            </div>
            {/*
            <AccionPermisoWrapper accionId={ACTION_IDS.NUEVO_CLIENTE_LOYALTY}>
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                onClick={() => handleClickOpen(null, 1)}
                className='is-full sm:is-auto step-5'
              >
                {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.Funciones.NuevoCliente}
              </Button>
            </AccionPermisoWrapper> */}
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
      </Card>
    </>
  )
}

export default ClientesListTable
