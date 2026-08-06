'use client'

// React Imports
import React, { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

import OptionMenu from '@/@core/components/option-menu'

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
import type { FacturaType } from '@/types/apps/Comprobantes/ComprobantesTypes'

//import { useAtom } from 'jotai'
//import { useParams } from 'next/navigation'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { Button } from '@mui/material'
import DialogCreateFactura from './DialogCreateFactura'

//import { GetAllConsumos, GetAllFiltrosConsumos } from '@/libs/ComprobantesApi/VentasRequest'

//import { GetAllComprobantes } from '@/libs/ComprobantesApi/ComprobantesRequest'
//import { ResValoresFiltro } from './atom'
//import { useAtom } from 'jotai'
import { ListTableOptions } from './ListTableOptions'
import type { FiltroType } from '@/types/apps/Comprobantes/Ventas'

//import { ResValoresFiltro } from './atom'
//import { GetAllConsumos } from '@/libs/ComprobantesApi/VentasRequest'
import { GetAllComprobantes } from '@/libs/ComprobantesApi/ComprobantesRequest'
import { FacturaComprobante, ResValoresFiltro } from './atom'
import { useAtom } from 'jotai'
import TablePaginationComponentv2 from '../TablePaginationComponentv2'
import { useRouter } from 'next/navigation'
import AnularComprobanteModal from './DialogAnularNcf'
import type { FormDataType } from './DialogAnularNcf'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '../PermisosAcciones'
import AccionPermisoWrapper from '../AccionPermisoWrapper'


declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = FacturaType & {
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

/*function getMonthsList() {
  const months = [
    { id: 1, name: 'Enero' },
    { id: 2, name: 'Febrero' },
    { id: 3, name: 'Marzo' },
    { id: 4, name: 'Abril' },
    { id: 5, name: 'Mayo' },
    { id: 6, name: 'Junio' },
    { id: 7, name: 'Julio' },
    { id: 8, name: 'Agosto' },
    { id: 9, name: 'Septiembre' },
    { id: 10, name: 'Octubre' },
    { id: 11, name: 'Noviembre' },
    { id: 12, name: 'Diciembre' }
  ]

  const currentMonthIndex = new Date().getMonth()

  const monthsList = months.slice(currentMonthIndex).concat(months.slice(0, currentMonthIndex))

  return monthsList
}

function getYearsList() {
  const currentYear = new Date().getFullYear()

  const yearsList = []

  for (let i = 0; i < 5; i++) {
    yearsList.push(currentYear - i)
  }

  return yearsList
}

const monthsList = getMonthsList()

const yearsList = getYearsList()
*/
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const ComprobantesListTable = ({ FiltroData, handleAnioState, handleMesState }: { FiltroData: FiltroType; handleAnioState: (state: string) => void; handleMesState: (state: string) => void }) => {
  const [ValoresFiltro, setValoresFiltro] = useAtom(ResValoresFiltro);
  const [globalFilter, setGlobalFilter] = useState('')

  const [año, setAnio] = useState<number>(Number(ValoresFiltro.anio))
  const [mes, setMes] = useState<number>(Number(ValoresFiltro.mes))
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const router = useRouter();


  const [dataFiltro, setDataFiltro] = useState(...[FiltroData])

  useEffect(() => {
    setDataFiltro(FiltroData)
  }, [FiltroData, setDataFiltro])

  //const [FiltroData, SetFiltroData] = useState([])

  const [data, setData] = useState<Array<FacturaType>>([])
  const [, setFactura] = useAtom(FacturaComprobante);
  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [openAnular, setOpenAnular] = useState<boolean>(false)

  // const [dialogType, setDialogType] = useState<number>(0)
  // eslint-disable-next-line @typescript-eslint/consistent-type-imports
  const [selectedFactura, setSelectedFactura] = useState<Partial<import('@/types/apps/Comprobantes/ComprobantesTypes').FacturaType> | undefined>()



  const params = {
    rnc: Values.rnc,
    clienteId: Values.clienteId,
    month: mes,
    year: año,
    page: 1,
    rows: 10,
    forma_pago: '',
    nombre_cliente: '',
    rnc_cliente: '',
    tipofactura: 0,
    producto: '',
    terminal: '',
    operario: '',

  }

  const [total, setTotal] = useState(0);



  useEffect(() => {
    handleAnioState(String(año))
    setAnio(Number(ValoresFiltro.anio))
  }, [año])

  useEffect(() => {
    handleMesState(String(mes))
    setMes(Number(ValoresFiltro.mes))
  }, [mes])

  // Hooks
  // const { lang: locale } = useParams()

  //TODO: traer comprobantes

  const handleClickOpen = (factura: FacturaType) => {
    setSelectedFactura(factura)
    setOpenAnular(true)
  }




  const GetComprobantes = async () => {

    setData(Array(params.rows).fill({
      tipoFactura: "Cargando...",
      numero: "Cargando...",
      fecha: "Cargando...",
      rnc: "Cargando...",
      rnc_cliente: "Cargando...",
      referencia: "Cargando...",
      nombre_cliente: "Cargando...",
      tarjetaHabiente: "Cargando...",
      identificacion: "Cargando...",
      producto: "Cargando...",
      tarjetaid: "Cargando...",
      cantidad: 0,
      monto: 0,
      impuesto: 0,
      total: 0,
      terminal: "Cargando...",
      operario: "Cargando...",
      grupo: "Cargando...",
      kilometraje: "Cargando...",
      rendimiento: "Cargando...",
      estado: "Cargando...",
      propina: 0,
      fecha_vence: "Cargando...",
      formapago: "Cargando..."
    }))

    try {
      const res = await GetAllComprobantes(params);

      setData(res.comprobantes);
      setTotal(res.total);
    } catch (e) {
      setData([]);
      console.error(e)
    }
  }

  //TODO: Se utiliza atom como manejador de estado para comunicarnos con el componente de los filtros >ListTableOptions
  useEffect(() => {
    params.year = Number(ValoresFiltro.anio);
    params.month = Number(ValoresFiltro.mes);
    params.page = ValoresFiltro.page;
    params.rows = ValoresFiltro.rows;
    params.forma_pago = (ValoresFiltro.metodoPago?.allSelected ? '' : ValoresFiltro.metodoPago?.metodo) || '';
    params.nombre_cliente = (ValoresFiltro.nombre_cliente?.allSelected ? '' : ValoresFiltro.nombre_cliente?.nombre_cliente) || '';
    params.rnc_cliente = ValoresFiltro.rnc?.allSelected ? '' : ValoresFiltro.rnc?.rnc || '';
    params.tipofactura = ValoresFiltro.tiposFacturas?.tipos?.allSelected ? 0 : Number(ValoresFiltro.tiposFacturas?.tipos?.tipo);
    params.producto = ValoresFiltro.producto?.allSelected ? '' : ValoresFiltro.producto?.producto || '';
    params.terminal = ValoresFiltro.terminal?.allSelected ? '' : ValoresFiltro.terminal?.terminal || '';
    params.operario = ValoresFiltro.operario?.allSelected ? '' : ValoresFiltro.operario?.operario || '';

  }, [ValoresFiltro])

  useEffect(() => {
    GetComprobantes();
  }, [ValoresFiltro.page, ValoresFiltro.rows])

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      {
        id: 'actions',
        header: () => null,
        cell: ({ row }) => (
          <div style={{ display: 'inline-block', marginRight: '10px' }}>
            <PermisosAcciones
              submoduloId={SUBMODULE_IDS.VOUCHERS}
              options={[
                {
                  text: 'Imprimir factura pequeña',
                  icon: 'tabler-file-type-pdf text-[22px]',
                  accionId: ACTION_IDS.IMPRIMIR_FACTURA_PEQUENA,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: false,
                    onClick: () => {
                      router.push('/Vouchers/Prints/FacturaPequena');
                      setFactura(row.original as FacturaType);
                    }
                  }
                },
                {
                  text: 'Imprimir factura grande',
                  icon: 'tabler-file-type-pdf text-[22px]',
                  accionId: ACTION_IDS.IMPRIMIR_FACTURA_GRANDE,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: false,
                    onClick: () => {
                      router.push('/Vouchers/Prints/FacturaGrande');
                      setFactura(row.original as FacturaType);
                    }
                  }
                },
                {
                  text: 'Anular comprobante',
                  icon: 'tabler-ban text-[22px]',
                  accionId: ACTION_IDS.ANULAR_COMPROBANTE,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: false,
                    onClick: () => {
                      handleClickOpen(row.original as FacturaType)
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        )
      },
      columnHelper.accessor('rnc', {
        header: 'Rnc',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.rnc_cliente}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre_cliente', {
        header: 'Nombre',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre_cliente}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('producto', {
        header: 'Producto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.producto}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('monto', {
        header: 'Monto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.monto}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('tipoFactura', {
        header: 'Tipo de Facturas',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipoFactura}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),

      columnHelper.accessor('fecha', {
        header: 'fecha',
        cell: ({ row }) => {
          const fecha = row.original.fecha;
          const isValidDate = fecha && !isNaN(new Date(fecha).getTime());
          const formattedDate = isValidDate ? new Date(fecha).toISOString().split('T')[0] : 'Cargando...';

          return (
            <div className='flex items-center gap-3'>
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {formattedDate}
                </Typography>
              </div>
            </div>
          );
        }
      }),
      columnHelper.accessor('numero', {
        header: 'Numero',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.numero}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('fecha_vence', {
        header: 'Vence',
        cell: ({ row }) => {
          const fecha = row.original.fecha_vence;
          const isValidDate = fecha && !isNaN(new Date(fecha).getTime());
          const formattedDate = isValidDate ? new Date(fecha).toISOString().split('T')[0] : 'Cargando...';

          return (
            <div className='flex items-center gap-3'>
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  {formattedDate}
                </Typography>
              </div>
            </div>
          );
        }
      }),
      columnHelper.accessor('operario', {
        header: 'Operario',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.operario}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('terminal', {
        header: 'Terminal',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.terminal}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: 'Cantidad',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cantidad}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('impuesto', {
        header: 'Itbis',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.impuesto}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('propina', {
        header: '10%Ley',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.propina}
              </Typography>
            </div>
          </div>
        )
      }), columnHelper.accessor('estado', {
        header: 'Estado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estado}
              </Typography>
            </div>
          </div>
        )
      }), columnHelper.accessor('formapago', {
        header: 'Forma de Pago',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.formapago}
              </Typography>
            </div>
          </div>
        )
      }),columnHelper.accessor('StatusDgii', {
        header: 'Estatus DGII',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.StatusDgii}
              </Typography>
            </div>
          </div>
        )
      }),columnHelper.accessor('encfTracker', {
        header: 'Codigo QR',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.encfTracker}
              </Typography>
            </div>
          </div>
        )
      }),columnHelper.accessor('ncfModificado', {
        header: 'Encf Modificado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.ncfModificado}
              </Typography>
            </div>
          </div>
        )
      }),columnHelper.accessor('fechaModificado', {
        header: 'Fecha Modificado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fechaModificado}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as FacturaType[],
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    },
    globalFilterFn: fuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })


  const OncloseHandler = () => {
    setOpenCreate(false)
  }

  const OncloseHandler2 = () => {
    setOpenAnular(false)
  }

  return (
    <>
      <div className=''>
        <AnularComprobanteModal
          open={openAnular}
          onClose={OncloseHandler2}
          data={selectedFactura ? ({
            ncf: '34',
            rnc_empresa: selectedFactura.rnc || '',
            rnc_cliente: selectedFactura.rnc_cliente || '',
            razon_social: selectedFactura.nombre_cliente || '',
            monto: selectedFactura.monto,
            itbis: selectedFactura.impuesto,
            formapago: selectedFactura.formapago,
            operario: selectedFactura.operario,
            terminal: selectedFactura.terminal,
            producto: selectedFactura.producto,
            date: selectedFactura.fecha,
            InformacionReferencia: {
              NCFModificado: selectedFactura.ncf || '',
              FechaNCFModificado: (() => {
                const targetDate = selectedFactura.fecha_vence || selectedFactura.fecha;

                if (!targetDate) return '';
                const d = new Date(targetDate);

                return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
              })(),
              CodigoModificacion: '',
              RazonModificacion: ''
            }
          } as Partial<FormDataType>) : undefined}
          onConfirm={(data) => {
            console.log('Anulación enviada:', data)
            GetComprobantes()
          }}
        />
      </div>
      <Card>
        <ListTableOptions
          FiltroData={dataFiltro}
          title='Comprobantes'
          formaPago={true}
        />

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder='Buscar'
                className='is-[250px] step-3'
              />
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Typography className='hidden sm:block'>Show</Typography>

            {/*//TODO:  2. Componente encargado de elegir el numero que se quiere traer de filas, el onChange dispara el cambio de rows*/}
            <CustomTextField
              select
              value={table.getState().pagination.pageSize}
              onChange={(e) => {
                table.setPageSize(Number(e.target.value))
                setValoresFiltro((prevValue) => ({
                  ...prevValue,
                  rows: Number(e.target.value),
                  page: 1
                }))

              }}
              className='is-[70px]'
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
            </CustomTextField>
            <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={() => { GetComprobantes() }}>
              Buscar
            </Button>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR}>
              <div className='step-4'>
                <Buttonexport data={data} />
              </div>
            </AccionPermisoWrapper>
            <AccionPermisoWrapper accionId={ACTION_IDS.VOUCHER_CREAR_FACTURA}>
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                className='is-full sm:is-auto step-5'
                onClick={() => setOpenCreate(true)}
              >
                Crear Factura
              </Button>
            </AccionPermisoWrapper>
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
            {(table.getFilteredRowModel().rows.length == 0) ? (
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
          component={() =>

            //TODO:  1. para implementar la paginación en otro componente, empezar por integrar este componente
            //total = numero total de los datos obtenidos, selectedPage = pagina seleccionada, cuando cambia la paginacion se dispara el onChange
            <TablePaginationComponentv2
              table={table}
              total={total}
              onChange={(e) => {
                setValoresFiltro((prevValue) => ({
                  ...prevValue,
                  page: e
                }))
              }}
              selectedPage={ValoresFiltro.page}
            />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
            setValoresFiltro((prevValue) => ({
              ...prevValue,
              page: page
            }))
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
        <Grid>
          <DialogCreateFactura
            open={openCreate}
            onClose={OncloseHandler}
            Filtros={FiltroData != null ? FiltroData : []}
          />
        </Grid>
      </Card>
    </>
  )
}

export default ComprobantesListTable
