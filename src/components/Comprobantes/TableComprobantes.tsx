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
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'

import OptionMenu from '@/@core/components/option-menu'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  createTable,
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
import CustomChip from '@core/components/mui/Chip'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { Button } from '@mui/material'
import DialogCreateFactura from './DialogCreateFactura'

//import { GetAllConsumos, GetAllFiltrosConsumos } from '@/libs/ComprobantesApi/VentasRequest'

//import { GetAllComprobantes, ReenviarComprobante } from '@/libs/ComprobantesApi/ComprobantesRequest'
//import { ResValoresFiltro } from './atom'
//import { useAtom } from 'jotai'
import { ListTableOptions } from './ListTableOptions'
import type { FiltroType } from '@/types/apps/Comprobantes/Ventas'

//import { ResValoresFiltro } from './atom'
//import { GetAllConsumos } from '@/libs/ComprobantesApi/VentasRequest'
import {
  GetAllComprobantes,
  GetComprobantesParaExportar,
  ReenviarComprobante
} from '@/libs/ComprobantesApi/ComprobantesRequest'
import { FacturaComprobante, ResValoresFiltro } from './atom'
import { useAtom } from 'jotai'
import TablePaginationComponentv2 from '../TablePaginationComponentv2'
import { useRouter } from 'next/navigation'
import AnularComprobanteModal from './DialogAnularNcf'
import type { FormDataType } from './DialogAnularNcf'
import DialogEstadoFactura from './DialogEstadoFactura'
import DialogConfirmReenviar from './DialogConfirmReenviar'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '../PermisosAcciones'
import AccionPermisoWrapper from '../AccionPermisoWrapper'
import ExportComprobantesTxt from './ExportComprobantesTxt'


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

const formatCurrency = (amount: number | string | undefined | null) => {
  if (amount === undefined || amount === null || amount === '') return '-'
  if (amount === 'Cargando...') return 'Cargando...'
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (isNaN(num)) return '-'

  const isNegative = num < 0
  const formatted = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

  return `${isNegative ? '-' : ''}RD$ ${formatted}`
}

const formatDateTime = (dateStr?: string | null, includeTime = true) => {
  if (!dateStr || dateStr === 'Cargando...') {
    return { date: dateStr || '-', time: '' }
  }

  const d = new Date(dateStr)
  if (isNaN(d.getTime())) {
    return { date: dateStr, time: '' }
  }

  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const day = d.getDate().toString().padStart(2, '0')
  const month = months[d.getMonth()]
  const year = d.getFullYear()

  if (!includeTime) {
    return { date: `${day} ${month} ${year}`, time: '' }
  }

  let hours = d.getHours()
  const minutes = d.getMinutes().toString().padStart(2, '0')
  const ampm = hours >= 12 ? 'p. m.' : 'a. m.'
  hours = hours % 12
  hours = hours ? hours : 12
  const formattedHours = hours.toString().padStart(2, '0')

  const hasTime = dateStr.includes('T') || dateStr.includes(':')

  return {
    date: `${day} ${month} ${year}`,
    time: hasTime ? `${formattedHours}:${minutes} ${ampm}` : ''
  }
}

const getTipoBadge = (row: FacturaType) => {
  const num = row.numero || ''
  const match = num.match(/^([EB]\d{2})/)
  if (match) return match[1]

  const tipo = (row.tipoFactura || '').toLowerCase()
  if (tipo.includes('crédito') || tipo.includes('credito fiscal')) return 'E31'
  if (tipo.includes('consumidor') || tipo.includes('consumo') || tipo.includes('contado')) return 'E32'
  if (tipo.includes('débito') || tipo.includes('debito')) return 'E33'
  if (tipo.includes('anula') || tipo.includes('nota de credito')) return 'E34'
  if (tipo.includes('gubernamental')) return 'E45'
  if (tipo.includes('especial')) return 'E44'
  if (row.tipoFactura && row.tipoFactura.length <= 4) return row.tipoFactura

  return row.tipoFactura || '-'
}

const renderFormaPago = (forma?: string | null) => {
  if (!forma || forma === 'Cargando...') return <Typography variant='body2'>Cargando...</Typography>
  const f = forma.toString().trim().toLowerCase()

  // E / Exento -> se queda con la 'E'
  if (f === 'e' || f.includes('exen')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='warning'
        label='E'
      />
    )
  }

  // 1 - Efectivo
  if (f === '1' || f.includes('efectivo')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='success'
        icon={<i className='tabler-cash text-xs' />}
        label='Efectivo'
      />
    )
  }

  // 2 - Cheque / Transferencia / Depósito
  if (
    f === '2' ||
    f.includes('transf') ||
    f.includes('cheque') ||
    f.includes('dep') ||
    f.includes('depsito') ||
    f.includes('depósito')
  ) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='primary'
        icon={<i className='tabler-arrows-exchange text-xs' />}
        label='Transferencia'
      />
    )
  }

  // 3 - Tarjeta Débito / Crédito
  if (f === '3' || f.includes('tarjeta')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='info'
        icon={<i className='tabler-credit-card text-xs' />}
        label='Tarjeta'
      />
    )
  }

  // 4 - Venta a Crédito
  if (
    f === '4' ||
    f.includes('venta a cr') ||
    f.includes('venta a crédito') ||
    f.includes('venta a credito') ||
    f === 'crédito' ||
    f === 'credito'
  ) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='secondary'
        icon={<i className='tabler-file-invoice text-xs' />}
        label='Crédito'
      />
    )
  }

  // 6 - Nota de Crédito
  if (
    f === '6' ||
    f.includes('nota de cr') ||
    f.includes('nota de credito') ||
    f.includes('nota de crédito')
  ) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='warning'
        icon={<i className='tabler-receipt text-xs' />}
        label='Nota de crédito'
      />
    )
  }

  // 7 - MIXTO
  if (f === '7' || f.includes('mixto')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='info'
        icon={<i className='tabler-layers-subtract text-xs' />}
        label='Mixto'
      />
    )
  }

  return (
    <CustomChip
      round='true'
      size='small'
      variant='tonal'
      color='secondary'
      label={forma}
    />
  )
}

const renderEstadoDGII = (status?: string | null, encfTracker?: string | null) => {
  if (status === 'Cargando...') return <Typography variant='body2'>Cargando...</Typography>

  const trimmedStatus = status?.toString().trim() ?? ''
  const hasValidQr = Boolean(encfTracker && /^https?:\/\//i.test(encfTracker.toString().trim()))

  if (!trimmedStatus && !hasValidQr) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='warning'
        icon={<i className='tabler-clock text-xs' />}
        label='Pendiente de envío'
      />
    )
  }

  if (!trimmedStatus) {
    return <Typography color='text.secondary'>-</Typography>
  }

  const s = trimmedStatus.toLowerCase()
  if (s.includes('condicional')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='info'
        icon={<i className='tabler-alert-circle text-xs' />}
        label='Aceptado condicional'
      />
    )
  }
  if (s.includes('aceptado') || s.includes('aprobado') || s.includes('vigente')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='success'
        icon={<i className='tabler-circle-check text-xs' />}
        label='Aceptado'
      />
    )
  }
  if (s.includes('proceso') || s.includes('pendiente') || s.includes('enviado')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='warning'
        icon={<i className='tabler-clock text-xs' />}
        label='En proceso'
      />
    )
  }
  if (s.includes('rechazado') || s.includes('error') || s.includes('fallido')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='error'
        icon={<i className='tabler-alert-triangle text-xs' />}
        label='Rechazado'
      />
    )
  }
  if (s.includes('anulado') || s.includes('cancelado')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='secondary'
        icon={<i className='tabler-ban text-xs' />}
        label='Anulado'
      />
    )
  }

  return (
    <CustomChip
      round='true'
      size='small'
      variant='tonal'
      color='primary'
      label={status}
    />
  )
}

const getRncFromEncfTracker = (encfTracker?: string | null): string => {
  if (!encfTracker || typeof encfTracker !== 'string') return ''

  try {
    const parsedUrl = new URL(encfTracker)

    for (const [key, value] of parsedUrl.searchParams.entries()) {
      if (key.toLowerCase() === 'rncemisor' && value.trim()) {
        return value.trim()
      }
    }
  } catch {
    const match = encfTracker.match(/[?&]rncemisor=([^&]+)/i)

    if (match?.[1]) {
      return decodeURIComponent(match[1]).trim()
    }
  }

  return ''
}

const canReenviarComprobante = (factura: FacturaType): boolean => {
  const rawStatus = factura.statusDgii ?? factura.StatusDgii
  const trimmedStatus = rawStatus?.toString().trim() ?? ''
  const s = trimmedStatus.toLowerCase()
  const hasValidQr = Boolean(factura.encfTracker && /^https?:\/\//i.test(factura.encfTracker.toString().trim()))

  const isRechazado = s.includes('rechazado') || s.includes('error') || s.includes('fallido')
  const isPendienteEnvio = !trimmedStatus && !hasValidQr

  return isRechazado || isPendienteEnvio
}

const ComprobantesListTable = ({ FiltroData, handleAnioState, handleMesState }: { FiltroData: FiltroType; handleAnioState: (state: string) => void; handleMesState: (state: string) => void }) => {
  const [ValoresFiltro, setValoresFiltro] = useAtom(ResValoresFiltro);
  const [globalFilter, setGlobalFilter] = useState('')

  const { rnc, clienteId } = JSON.parse(localStorage.getItem('Values')!)

  const router = useRouter();


  const [dataFiltro, setDataFiltro] = useState(...[FiltroData])

  useEffect(() => {
    setDataFiltro(FiltroData)
  }, [FiltroData, setDataFiltro])

  //const [FiltroData, SetFiltroData] = useState([])

  const [data, setData] = useState<Array<FacturaType>>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [, setFactura] = useAtom(FacturaComprobante);
  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [openAnular, setOpenAnular] = useState<boolean>(false)
  const [openEstado, setOpenEstado] = useState<boolean>(false)
  const [estadoNcf, setEstadoNcf] = useState<string>('')
  const [estadoRnc, setEstadoRnc] = useState<string>('')
  const [estadoEncfTracker, setEstadoEncfTracker] = useState<string | null>(null)
  const [reenviandoNcf, setReenviandoNcf] = useState<string | null>(null)
  const [facturaToReenviar, setFacturaToReenviar] = useState<FacturaType | null>(null)
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({ open: false, message: '', severity: 'info' })

  // const [dialogType, setDialogType] = useState<number>(0)
  // eslint-disable-next-line @typescript-eslint/consistent-type-imports
  const [selectedFactura, setSelectedFactura] = useState<Partial<import('@/types/apps/Comprobantes/ComprobantesTypes').FacturaType> | undefined>()



  const params = useMemo(
    () => ({
      rnc,
      clienteId,
      year: Number(ValoresFiltro.anio),
      month: Number(ValoresFiltro.mes),
      page: ValoresFiltro.page,
      rows: ValoresFiltro.rows,
      forma_pago: (ValoresFiltro.metodoPago?.allSelected ? '' : ValoresFiltro.metodoPago?.metodo) || '',
      nombre_cliente: (ValoresFiltro.nombre_cliente?.allSelected ? '' : ValoresFiltro.nombre_cliente?.nombre_cliente) || '',
      rnc_cliente: ValoresFiltro.rnc?.allSelected ? '' : ValoresFiltro.rnc?.rnc || '',
      tipofactura: ValoresFiltro.tiposFacturas?.tipos?.allSelected ? 0 : Number(ValoresFiltro.tiposFacturas?.tipos?.tipo),
      producto: ValoresFiltro.producto?.allSelected ? '' : ValoresFiltro.producto?.producto || '',
      terminal: ValoresFiltro.terminal?.allSelected ? '' : ValoresFiltro.terminal?.terminal || '',
      operario: ValoresFiltro.operario?.allSelected ? '' : ValoresFiltro.operario?.operario || ''
    }),
    [rnc, clienteId, ValoresFiltro]
  )

  const [total, setTotal] = useState(0);



  useEffect(() => {
    if (ValoresFiltro.anio) handleAnioState(String(ValoresFiltro.anio))
  }, [ValoresFiltro.anio])

  useEffect(() => {
    if (ValoresFiltro.mes) handleMesState(String(ValoresFiltro.mes))
  }, [ValoresFiltro.mes])

  // Hooks
  // const { lang: locale } = useParams()

  //TODO: traer comprobantes

  const handleClickOpen = (factura: FacturaType) => {
    setSelectedFactura(factura)
    setOpenAnular(true)
  }

  const handleReenviar = async (factura: FacturaType) => {
    const ncfValue = factura.numero || factura.ncf || ''
    const rncEmpresaValue = factura.rnc || rnc || ''

    if (!rncEmpresaValue || !ncfValue) {
      setSnackbar({
        open: true,
        message: 'Falta el RNC de la empresa o el e-NCF para reenviar.',
        severity: 'warning'
      })

      return
    }

    setReenviandoNcf(ncfValue)

    try {
      const response = await ReenviarComprobante({
        rncEmpresa: rncEmpresaValue,
        ncf: ncfValue
      })

      const apiMessage =
        (typeof response === 'string' && response) ||
        response?.response?.Message ||
        response?.message ||
        response?.Message ||
        'Comprobante reenviado correctamente'

      const isError =
        response?.status === false ||
        response?.success === false ||
        Boolean(response?.error)

      setSnackbar({
        open: true,
        message: apiMessage,
        severity: isError ? 'error' : 'success'
      })

      if (!isError) {
        GetComprobantes()
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error instanceof Error ? error.message : 'No se pudo reenviar el comprobante.',
        severity: 'error'
      })
    } finally {
      setReenviandoNcf(null)
      setFacturaToReenviar(null)
    }
  }




  const GetComprobantes = async () => {
    setIsLoading(true)
    setData([])

    try {
      const res = await GetAllComprobantes(params)

      setData(res.comprobantes ?? [])
      setTotal(res.total ?? 0)
    } catch (e) {
      setData([])
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    GetComprobantes();
  }, [params])

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      {
        id: 'actions',
        header: 'Acciones',
        cell: ({ row }) => (
          <div style={{ display: 'inline-block' }}>
            <PermisosAcciones
              submoduloId={SUBMODULE_IDS.VOUCHERS}
              options={[
                {
                  text: 'Imprimir factura pequeña',
                  icon: 'tabler-printer text-[20px]',
                  accionId: ACTION_IDS.IMPRIMIR_FACTURA_PEQUENA,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: false,
                    onClick: () => {
                      router.push('/Vouchers/Prints/FacturaPequena')
                      setFactura(row.original as FacturaType)
                    }
                  }
                },
                {
                  text: 'Imprimir factura grande',
                  icon: 'tabler-printer text-[20px]',
                  accionId: ACTION_IDS.IMPRIMIR_FACTURA_GRANDE,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: false,
                    onClick: () => {
                      router.push('/Vouchers/Prints/FacturaGrande')
                      setFactura(row.original as FacturaType)
                    }
                  }
                },
                {
                  text: 'Anular',
                  icon: 'tabler-circle-x text-[20px] text-error',
                  accionId: ACTION_IDS.ANULAR_COMPROBANTE,
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-error'
                  },
                  menuItemProps: {
                    disabled: false,
                    onClick: () => {

                      handleClickOpen(row.original as FacturaType)
                    }
                  }
                },
                {
                  text: 'Ver anulación',
                  icon: 'tabler-file-search text-[20px]',
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: true
                  }
                },
                {
                  text: 'Reenviar',
                  icon: 'tabler-send text-[20px]',
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: reenviandoNcf !== null || !canReenviarComprobante(row.original as FacturaType),
                    onClick: () => {
                      setFacturaToReenviar(row.original as FacturaType)
                    }
                  }
                },
                {
                  text: 'Estado de factura',
                  icon: 'tabler-info-circle text-[20px]',
                  linkProps: {
                    className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                  },
                  menuItemProps: {
                    disabled: false,
                    onClick: () => {
                      const ncfValue = row.original.numero || row.original.ncf || ''
                      const trackerValue = row.original.encfTracker ?? null
                      const rncValue = getRncFromEncfTracker(trackerValue) || rnc || ''

                      setEstadoNcf(ncfValue)
                      setEstadoRnc(rncValue)
                      setEstadoEncfTracker(trackerValue)
                      setOpenEstado(true)
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  icon='tabler-dots'
                  iconClassName='text-[20px] text-textSecondary'
                  iconButtonProps={{
                    size: 'small',
                    className: 'border border-[var(--mui-palette-divider)] rounded px-1'
                  }}
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        )
      },
      columnHelper.accessor('numero', {
        header: 'e-NCF',
        cell: ({ row }) => (
          <Typography
            className='font-semibold cursor-pointer hover:underline'
            color='primary.main'
            onClick={() => {
              router.push('/Vouchers/Prints/FacturaGrande')
              setFactura(row.original as FacturaType)
            }}
          >
            {row.original.numero || '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('fecha', {
        header: 'Fecha emisión',
        cell: ({ row }) => {
          const formatted = formatDateTime(row.original.fecha)

          return (
            <div className='flex flex-col leading-tight'>
              <Typography className='font-medium text-sm' color='text.primary'>
                {formatted.date}
              </Typography>
              {formatted.time ? (
                <Typography variant='caption' color='text.secondary'>
                  {formatted.time}
                </Typography>
              ) : null}
            </div>
          )
        }
      }),
      columnHelper.accessor('nombre_cliente', {
        header: 'Cliente / Razón social',
        cell: ({ row }) => (
          <div className='flex flex-col'>
            <Typography className='font-medium' color='text.primary'>
              {row.original.nombre_cliente || '-'}
            </Typography>
            {row.original.rnc_cliente ? (
              <Typography variant='caption' color='text.secondary'>
                RNC: {row.original.rnc_cliente}
              </Typography>
            ) : null}
          </div>
        )
      }),
      columnHelper.accessor('monto', {
        header: 'Monto total',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {formatCurrency(row.original.monto)}
          </Typography>
        )
      }),
      columnHelper.accessor('impuesto', {
        header: 'ITBIS',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {formatCurrency(row.original.impuesto)}
          </Typography>
        )
      }),
      columnHelper.accessor('formapago', {
        header: 'Forma de pago',
        cell: ({ row }) => renderFormaPago(row.original.formapago)
      }),
      columnHelper.accessor(row => row.statusDgii ?? row.StatusDgii, {
        id: 'statusDgii',
        header: 'Estado DGII',
        cell: ({ row }) => renderEstadoDGII(row.original.statusDgii ?? row.original.StatusDgii, row.original.encfTracker)
      }),
      columnHelper.accessor('encfTracker', {
        header: 'QR',
        cell: ({ row }) => {
          if (row.original.numero === 'Cargando...') {
            return <Typography variant='body2'>Cargando...</Typography>
          }

          const tracker = row.original.encfTracker?.trim()

          if (!tracker) {
            return <Typography color='text.secondary'>-</Typography>
          }

          if (tracker.toLowerCase().startsWith('http')) {
            return (
              <Typography
                component='a'
                href={tracker}
                target='_blank'
                rel='noopener noreferrer'
                title={tracker}
                className='font-medium hover:underline block max-w-[260px] truncate'
                color='primary.main'
              >
                {tracker}
              </Typography>
            )
          }

          return (
            <Typography title={tracker} className='font-medium text-sm block max-w-[260px] truncate' color='text.primary'>
              {tracker}
            </Typography>
          )
        }
      }),
      columnHelper.accessor('fecha_vence', {
        header: 'Fecha vencimiento',
        cell: ({ row }) => {
          const formatted = formatDateTime(row.original.fecha_vence, false)

          return (
            <Typography className='font-medium text-sm' color='text.primary'>
              {formatted.date}
            </Typography>
          )
        }
      }),
      columnHelper.accessor('ncfModificado', {
        header: 'NCF Modificado',
        cell: ({ row }) => (
          row.original.ncfModificado ? (
            <Typography className='font-medium hover:underline cursor-pointer' color='primary.main'>
              {row.original.ncfModificado}
            </Typography>
          ) : (
            <Typography color='text.secondary'>-</Typography>
          )
        )
      }),
      columnHelper.accessor('fechaModificado', {
        header: 'Fecha Modificado',
        cell: ({ row }) => {
          if (!row.original.fechaModificado || row.original.fechaModificado === '-') {
            return <Typography color='text.secondary'>-</Typography>
          }
          const formatted = formatDateTime(row.original.fechaModificado)

          return (
            <div className='flex flex-col leading-tight'>
              <Typography className='font-medium text-sm' color='text.primary'>
                {formatted.date}
              </Typography>
              {formatted.time ? (
                <Typography variant='caption' color='text.secondary'>
                  {formatted.time}
                </Typography>
              ) : null}
            </div>
          )
        }
      }),
      columnHelper.accessor('producto', {
        header: 'Producto',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.producto || '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: 'Cantidad',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.cantidad ?? '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('operario', {
        header: 'Operador',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.operario || '-'}
          </Typography>
        )
      }),
      columnHelper.accessor('terminal', {
        header: 'Terminal',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.terminal || '-'}
          </Typography>
        )
      }),
      columnHelper.display({
        id: 'tipo',
        header: 'Tipo',
        cell: ({ row }) => (
          <CustomChip
            round='true'
            size='small'
            variant='tonal'
            color='primary'
            label={getTipoBadge(row.original)}
          />
        )
      })
    ],
    [reenviandoNcf, params]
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

  const visibleRows = table.getRowModel().rows.slice(0, table.getState().pagination.pageSize)

  const loadInvoicesForExport = async () => {
    const options = table.options
    const state = table.getState()
    const invoices = await GetComprobantesParaExportar(params)

    const exportTable = createTable({
      ...options,
      data: invoices,
      state,
      autoResetPageIndex: false
    })

    return exportTable.getPrePaginationRowModel().rows.map(row => row.original)
  }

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
            data
            GetComprobantes()
          }}
        />
        <DialogEstadoFactura
          open={openEstado}
          onClose={() => setOpenEstado(false)}
          rnc={estadoRnc}
          ncf={estadoNcf}
          encfTracker={estadoEncfTracker}
        />
        <DialogConfirmReenviar
          open={Boolean(facturaToReenviar)}
          loading={reenviandoNcf !== null}
          ncf={facturaToReenviar?.numero || facturaToReenviar?.ncf || ''}
          cliente={facturaToReenviar?.nombre_cliente || ''}
          onClose={() => setFacturaToReenviar(null)}
          onConfirm={() => {
            if (facturaToReenviar) {
              handleReenviar(facturaToReenviar)
            }
          }}
        />
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4500}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
            severity={snackbar.severity}
            variant='filled'
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </div>
      <Card className='mbe-4'>
        <ListTableOptions
          FiltroData={dataFiltro}
          title='Comprobantes'
          formaPago={true}
        />
      </Card>

      <Card>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder='Buscar por e-NCF, cliente, producto...'
                className='is-[320px] step-3'
              />
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Typography className='hidden sm:block text-sm' color='text.secondary'>
              {total > 0
                ? `${((ValoresFiltro.page || 1) - 1) * (ValoresFiltro.rows || 10) + 1} - ${Math.min((ValoresFiltro.page || 1) * (ValoresFiltro.rows || 10), total)} de ${total.toLocaleString()}`
                : '0 de 0'}
            </Typography>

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
              <div className='step-4 flex flex-wrap items-center gap-2'>
                <Buttonexport data={data} />
                <ExportComprobantesTxt loadInvoices={loadInvoicesForExport} />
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
        <div className='relative'>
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
              {isLoading ? (
                <tbody>
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='h-[120px]' />
                  </tr>
                </tbody>
              ) : (table.getFilteredRowModel().rows.length == 0) ? (
                <tbody>
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      No data available
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {visibleRows.map(row => (
                    <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
          {isLoading ? (
            <div className='absolute inset-x-0 top-[56px] bottom-0 flex items-center justify-center pointer-events-none'>
              <CircularProgress size={32} />
            </div>
          ) : null}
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
            onSuccess={() => GetComprobantes()}
          />
        </Grid>
      </Card>
    </>
  )
}

export default ComprobantesListTable
