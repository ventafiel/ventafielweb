'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

import * as React from 'react'

// MUI Imports
// import Card from '@mui/material/Card'

// import Chip from '@mui/material/Chip'
// import { getLocalizedUrl } from '@/utils/i18n'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import OptionMenu from '@core/components/option-menu'

// import { useParams } from 'next/navigation'

// import { getInitials } from '@/utils/getInitials'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

// import CustomAvatar from '@core/components/mui/Avatar'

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

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

import tableStyles from '@core/styles/table.module.css'
import type { OrdenType } from '@/types/apps/Shopping/Ordenes'
import {
  Container,

  //Link,
  Paper,
  Box,
  Grid
} from '@mui/material'
import type { TooltipProps } from '@mui/material/Tooltip'
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip'

//import Grid from '@mui/material/Grid2'
import { styled } from '@mui/material/styles'

// import type { Locale } from '@/configs/i18n'
// import { TraduccionPages } from '@/utils/TraduccionPages'
// import Buttonexport from '@/components/utils/Buttonexport'

//import { GetOrders } from '@/libs/ShoppingApi/OrdenesRequest'
import { format } from 'date-fns'
import DialogCreateOportunidad from '@/components/Offers/DialogCrearOportunidad'
import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

import { ListadoUpdateTrigger } from '@/app/[lang]/(dashboard)/Offers/Listado/page'
import { useAtom } from 'jotai'
import { /*GetOfferta,*/ inactivarOfferta /*, activarOfferta, RemoveOfferta*/ } from '@/libs/OffersApi/ofertaRequest'
import Buttonexport from '../utils/Buttonexport'
import AccionPermisoWrapper from '../AccionPermisoWrapper'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '../PermisosAcciones'

//import CustomAvatar from '@/@core/components/mui/Avatar'
//import TableOffertStyles from './TableOffers.module.css'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type UsersTypeWithAction = any & {
  action?: string
}

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: theme.palette.text.secondary,
  elevation: 0, // Remove shadow
  boxShadow: 'none', // Explicitly remove box-shadow
  border: `1px solid ${theme.palette.divider}`, // Add a border to replace the shadow
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027'
  })
}))

const HtmlTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: '#f5f5f9',
    color: 'rgba(0, 0, 0, 0.87)',
    maxWidth: 500,
    fontSize: theme.typography.pxToRem(12),
    border: '1px solid #dadde9'
  }
}))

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

// interface StatusInfo {
//   label: string
//   color: 'success' | 'warning' | 'secondary' | 'error' // Ajusta los colores según sea necesario
// }

// Define el tipo para statusMap
// interface StatusMap {
//   [key: number]: StatusInfo
// }

type Props = {
  tableData: any
}

// Column Definitions
const columnHelper = createColumnHelper<UsersTypeWithAction>()

// const statusMap: StatusMap = {
//   2: { label: 'Success', color: 'success' },
//   3: { label: 'Warning', color: 'warning' },
//   4: { label: 'Secondary', color: 'secondary' },
//   5: { label: 'Error', color: 'error' }
// }

//params,

const TableOffers = ({ tableData }: Props) => {
  // const { lang: locale } = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const tableData: OrdenType[] = [
  //   {
  //      ID : number,
  //      ClienteID : number,
  //      EmpresaID : number,
  //      PaymentID : number,
  //      Subtotal : number,
  //      Total : number,
  //      StatusID : number,
  //      Fecha : Date,
  //      review : number,
  //      comment : string,
  //      Cliente :  string ,
  //      NombreEstado :  string ,
  //      Pago :  string
  //   }
  // ]

  useEffect(() => {
    // const params = {
    //   empresaid: valor.empresaId
    // }
    /*
    GetOrders(params)
      .then(result => {
        setData(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
      */
  }, [valor.empresaId])

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])


  const [globalFilter, setGlobalFilter] = useState('')
  const [openCreate, setOpenCreate] = useState<boolean>(false)

  const [dataOfertas, setDataOfertas] = useState<OfertaItemsType>()
  const [type, setType] = useState(0)

  const [updateTrigger, setUpdateTrigger] = useAtom(ListadoUpdateTrigger)

  useEffect(() => {
    setData(...[tableData])
  }, [tableData])

  // const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
  //   null
  // )

  const columns = useMemo<ColumnDef<UsersTypeWithAction, OrdenType>[]>(
    () => [
      columnHelper.accessor('action', {
        header: 'ACCIONES', //TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Accion,

        cell: ({ row }) => (
          <div className='flex items-center' style={{ width: '50px' }}>
            <PermisosAcciones
              submoduloId={SUBMODULE_IDS.CONTENIDO}
              options={[
                {
                  text: 'Editar Contenido',
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.EDITAR_CONTENIDO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1)
                    }
                  }
                },
                {
                  text: 'Eliminar Contenido',
                  icon: 'tabler-trash text-[22px]',
                  accionId: ACTION_IDS.ELIMINAR_CONTENIDO,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      console.log(
                        'updateTrigger: ',
                        updateTrigger,
                        'tableData:',
                        tableData,
                        'valor: ',
                        valor,
                        'row.original: ',
                        row.original
                      )
                      await inactivarOfferta({ id: row.original.id, empresaId: row.original.empresaid, usuarioid: valor.usuarioid })
                      setUpdateTrigger(!updateTrigger)
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-5'
                  tourProps={5}
                  tourClass='step-6'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('nombre', {
        header: 'CONTENIDO',

        // TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Orden,
        cell: ({ row }) => (
          <>
            <Box sx={{ height: '70px', width: '300px' }}>
              <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                <Grid
                  item
                  xs={4}
                  style={{ display: 'flex', alignContent: 'center', justifyContent: 'center', height: '65px' }}
                >
                  {/* <Item>size=8</Item> */}
                  {row.original?.img1?.includes('youtube') ? (
                    <iframe
                      width='100px'
                      height='50px'
                      src={row.original.img1.replace('watch?v=', 'embed/')}
                      title='YouTube video player'
                      frameBorder='0'
                      allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                      referrerPolicy='strict-origin-when-cross-origin'
                      allowFullScreen
                      style={{ borderRadius: '6px' }}
                    ></iframe>
                  ) : (
                    <img
                      src={row.original?.img1}
                      alt={row.original?.nombre}
                      width={'100px'}
                      height={'50px'}
                      style={{ borderRadius: '6px' }}
                    />
                  )}
                  {/* <img
                      className={TableOffertStyles.contentImg}
                      style={{ width: '100px', height: '50px' }}
                      //srcSet={`${row.img}?w=164&h=164&fit=crop&auto=format&dpr=2 2x`}
                      src={`${row.original.img1}?fit=crop&auto=format`}
                      alt={row.original.nombre}
                      loading='lazy'
                    /> */}
                </Grid>
                <Grid item xs={8} style={{ height: '65px', width: '200px' }}>
                  <HtmlTooltip
                    title={
                      <React.Fragment>
                        <Typography color='inherit'>
                          <h3>{row.original.nombre}</h3>
                        </Typography>
                      </React.Fragment>
                    }
                    placement='top'
                  >
                    <h3 style={{ width: '200px' }}>
                      {row.original.nombre.length > 30 ? row.original.nombre.slice(0, 30) + '...' : row.original.nombre}
                    </h3>
                  </HtmlTooltip>
                  <HtmlTooltip
                    title={
                      <React.Fragment>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{row.original.descripcion}</p>
                      </React.Fragment>
                    }
                    placement='bottom'
                  >
                    <p style={{ width: '200px' }}>
                      {row.original.descripcion.length > 35
                        ? row.original.descripcion.slice(0, 35) + '...'
                        : row.original.descripcion}
                    </p>
                  </HtmlTooltip>
                </Grid>
              </Grid>
            </Box>
          </>

          // console.log('row, ', row.original.nombre)`
        )
      }),
      columnHelper.accessor('views', {
        header: 'VISUALIZACIÓN', //TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Fecha,
        cell: ({ row }) => <Typography>{row.original.views}</Typography>
      }),
      columnHelper.accessor('likes', {
        header: 'LIKES', //TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Fecha,
        cell: ({ row }) => <Typography>{row.original.likes > 0 ? row.original.likes : 0}</Typography>
      }),
      columnHelper.accessor('likes', {
        header: 'DISLIKES', //TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Fecha,
        cell: ({ row }) => <Typography>{row.original.likes < 0 ? Math.abs(row.original.likes) : 0}</Typography>
      }),
      columnHelper.accessor('fecha_fin', {
        header: 'FECHA DE PUBLICACIÓN', //TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente,
        cell: ({ row }) => (
          <Typography>
            {row.original.fecha_fin ? format(new Date(row.original.fecha_fin), 'dd/MM/yyyy') : 'Sin fecha programada'}
          </Typography>

          // <div className='flex items-center gap-3'>
          //   {getAvatar({ imagenCliente: row.original.imagenCliente, Cliente: row.original.Cliente })}
          //   <div className='flex flex-col'>
          //     <Typography className='font-medium' color='text.primary'>
          //       {row.original.Cliente}
          //     </Typography>
          //   </div>
          // </div>
        )

        // <Typography>{row.original.customer}</Typography>
      }),
      columnHelper.accessor('fecha_inicio', {
        header: 'FECHA DE CREACIÓN', // TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Pago,
        cell: ({ row }) => (
          <Typography>
            {row.original.fecha_inicio ? format(new Date(row.original.fecha_inicio), 'dd/MM/yyyy') : 'Sin fecha programada'}
          </Typography>
        )
      }),
      columnHelper.accessor('comments', {
        header: 'COMENTARIO', //TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Estado,
        cell: ({ row }) => {
          //const statusInfo = row.original.estado // statusMap[row.original.estado] || { label: 'Unknown', color: 'default' }

          return (
            <div className='flex items-center gap-4'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.comments}
                {/* /<Chip label={row.original.NombreEstado || statusInfo} color={statusInfo} size='small' variant='tonal' /> */}
              </Typography>
            </div>
          )
        }
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as OrdenType[],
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
        pageSize: 10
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

  const handleClickOpen = (rowdata: any, type: number) => {
    console.log('rowdata: ', rowdata)
    setType(type)
    setDataOfertas(rowdata)
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = (/*type: number*/) => {
    setUpdateTrigger(updateTrigger => !updateTrigger)
    setOpenCreate(false)

    // setAlert({
    //   message: type == 1 ? 'Se ha modificado el contenido' : 'Se ha agregado un nuevo contenido',
    //   severity: 'success'
    // })
    //setOpen(true)
  }

  // const getAvatar = (params: Pick<OrdenType, 'imagenCliente' | 'Cliente'>) => {
  //   const { imagenCliente } = params

  //   if (imagenCliente) {
  //     return <CustomAvatar src={imagenCliente} skin='light' size={34} />
  //   } else {
  //     return <CustomAvatar skin='light' size={34}></CustomAvatar>
  //   }
  // }

  return (
    <>
      <DialogCreateOportunidad
        open={openCreate}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        data={dataOfertas}
        typeId={type}
      />
      <Container maxWidth={false}>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder={'Buscar' /*TraduccionPages(params).Compras.ComprasSubMenu.Funciones.Buscar*/}
            className='is-full sm:is-auto step-3'
          />
          <AccionPermisoWrapper
            submoduloId={SUBMODULE_IDS.CONTENIDO}
            accionId={ACTION_IDS.EXPORTAR}
          >
            <Buttonexport data={data} />
          </AccionPermisoWrapper>
        </div>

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
                    No se encontro ningun registro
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
        <Grid container spacing={2}>
          <Grid item xs={11}>
            <Item>
              <TablePagination
                component={() => <TablePaginationComponent table={table} />}
                count={table.getFilteredRowModel().rows.length}
                rowsPerPage={table.getState().pagination.pageSize}
                page={table.getState().pagination.pageIndex}
                onPageChange={(_, page) => {
                  table.setPageIndex(page)
                }}
              />
            </Item>
          </Grid>
          <Grid item xs={1} style={{ height: '100px' }}>
            <Item style={{ display: 'flex', alignContent: 'center', justifyContent: 'center', height: '72px' }}>
              <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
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

                {/* <div className='step-4'>
                  <Buttonexport data={data} />
                </div> */}
              </div>
            </Item>
          </Grid>
        </Grid>
      </Container>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default TableOffers
