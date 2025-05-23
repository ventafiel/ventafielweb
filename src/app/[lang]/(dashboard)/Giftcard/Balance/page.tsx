'use client'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid, Typography } from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import TableComponent from '@/components/TableComponents/TableRB1'
import type { BalanceType, BalanceCardsType } from '@/types/apps/GiftCard/Balances'
import type { ColumnDef } from '@tanstack/react-table'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { GetAllCardsBalanceCards } from '@/libs/GiftCardApi/BalanceRequest'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import { createColumnHelper } from '@tanstack/table-core'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import { format } from 'date-fns'

const MonthMap: { [key: string]: number } = {
  January: 0,
  February: 1,
  March: 2,
  April: 3,
  May: 4,
  June: 5,
  July: 6,
  August: 7,
  September: 8,
  October: 9,
  November: 10,
  December: 11
}

type ApiResponse = {
  estadosCard: BalanceCardsType
}

type Props = {
  params: any
}

export default function Giftcard({ params }: Props) {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(8)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const [datos] = useState({
    consumesOfYear: [],
    weekCardCount: [],
    balancePorcentage: {
      balanceTotal: 0,
      porcentage: 0
    },
    consumoDelAnio: 0,
    compraDelAnio: 0,
    transferencias: 0
  })

  type AddGeneralsDataProps = {
    datos?: BalanceCardsType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    consumesOfYear: datos.consumesOfYear,
    weekCardCount: datos.weekCardCount,
    balancePorcentage: {
      balanceTotal: datos.balancePorcentage.balanceTotal ?? 0,
      porcentage: datos.balancePorcentage.porcentage ?? 0
    },
    consumoDelAnio: [],
    compraDelAnio: [],
    transferencias: []
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const DataRequest = UseFidelizacionRequestApi(GetAllCardsBalance, valor.empresaId)
  const DataRequestCards = UseFidelizacionRequestApi(GetAllCardsBalanceCards, valor.empresaId)

  // const [data, setData] = useState([DataRequest])
  const [dataCards, setDataCards] = useState<BalanceCardsType>(initialgenearlData)
  const [seriesCompras, setSeriesCompras] = useState<number[]>(Array(12).fill(0))
  const [seriesConsumo, setSeriesConsumo] = useState<number[]>(Array(12).fill(0))
  const [seriesTransferencias, setSeriesTransferencias] = useState<Array<{ data: number[] }>>([{ data: [] }])

  // useEffect(() => {
  //   if (DataRequest.data && typeof DataRequest.data === 'object') {
  //     setData(...[DataRequest.data])
  //   }
  // }, [DataRequest.data])
  useEffect(() => {
    if (DataRequestCards.data && Array.isArray(DataRequestCards.data) === false) {
      const { estadosCard } = DataRequestCards.data as ApiResponse

      if (estadosCard) {
        const balanceTotal = estadosCard.balanceTotal?.balanceTotal || 0
        const porcentaje = estadosCard.balanceTotal?.porcentaje || 0

        setDataCards(prevState => ({
          ...prevState,
          balancePorcentage: {
            balanceTotal: balanceTotal,
            porcentage: porcentaje
          },
          compraDelAnio: estadosCard.compraDelAnio || [],
          consumoDelAnio: estadosCard.consumoDelAnio || [],
          transferencias: estadosCard.transferencias || []
        }))
      }
    }
  }, [DataRequestCards.data])
  useEffect(() => {
    const compraDelAnio = dataCards.compraDelAnio ?? []
    const consumoDelAnio = dataCards.consumoDelAnio ?? []
    const transferenciasSemana = dataCards.transferencias ?? []

    const mesesCompras = Array.from({ length: 12 }, (_, i) => {
      const mesData = compraDelAnio.find(item => item.mes === i + 1)

      return mesData ? mesData.total : 0
    })

    const mesesConsumo = Array.from({ length: 12 }, (_, i) => {
      const mesData = consumoDelAnio.find(item => item.mes === i + 1)

      return mesData ? mesData.total : 0
    })

    const semanatransfer = Array.from({ length: 7 }, (_, i) => {
      const weektransfer = transferenciasSemana.find(item => item.dia === i + 1)

      return weektransfer ? weektransfer.total : 0
    })

    setSeriesCompras(mesesCompras)
    setSeriesConsumo(mesesConsumo)
    setSeriesTransferencias([{ data: semanatransfer }])
  }, [dataCards])

  type TerminalsTypeWithAction = BalanceType & {
    action?: string
  }

  const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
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

      columnHelper.accessor('tarjetaid', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas['#Tarjeta'],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tarjetaid}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('balance', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Balance,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.balance}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('status', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.status}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('cedula', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Cedula,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cedula}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('fecha_ultima_recarga', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.FechaUltimaRecarga,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_ultima_recarga
                  ? format(new Date(row.original.fecha_ultima_recarga), 'dd/MM/yyyy')
                  : ''}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('monto_ultima_recarga', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.MontoUltimaRecarga,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.monto_ultima_recarga}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('fecha_ultimo_consumo', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.FechaUltimoConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_ultimo_consumo
                  ? format(new Date(row.original.fecha_ultimo_consumo), 'dd/MM/yyyy')
                  : ''}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('monto_ultimo_consumo', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.MontoUltimoConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.monto_ultimo_consumo}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const Theme = useTheme()
  let datatransaccionesPormes

  if (dataCards.consumesOfYear) {
    dataCards.consumesOfYear.sort((a, b) => {
      return MonthMap[a.months] - MonthMap[b.months]
    })
    datatransaccionesPormes = [
      {
        data: dataCards.consumesOfYear.map(item => item.total)
      }
    ]
  }

  if (datatransaccionesPormes?.values()) {
    datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0] }]
  }

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={[{ data: seriesCompras }]}
            avatarIcon='tabler-shopping-cart'
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ComprasAnual}
            avatarColor={Theme.palette.error.main}
            Porcertanje={dataCards.compraDelAnio?.reduce((sum, item) => sum + item.total, 0) ?? 0}
            coloricon='error'
            height={300}
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-box'
            series={[{ data: seriesConsumo }]}
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ConsumoAnual}
            avatarColor={Theme.palette.warning.main}
            Porcertanje={dataCards.consumoDelAnio?.reduce((sum, item) => sum + item.total, 0) ?? 0}
            coloricon='warning'
            height={300}
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <RadialBarChart
            title={`${dataCards.balancePorcentage?.balanceTotal}K`}
            subheader={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Balance}
            Total={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.BalanceDisponible}
            Porcertanje={String(Number(dataCards.balancePorcentage?.porcentage).toFixed())}
            chartColor={[Theme.palette.warning.main]}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <DistributedBarChartOrder
            title={String(dataCards.transferencias?.reduce((sum, item) => sum + item.total, 0) ?? 0)}
            subheader={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Transferencias}
            Porcertanje={String(dataCards.transferencias?.reduce((sum, item) => sum + item.total, 0) ?? 0)}
            actionSelectedColor={'#B0BEC5'}
            series={seriesTransferencias}
            Total=''
          ></DistributedBarChartOrder>
        </Grid>
        <Grid item xs={12}>
          <TableComponent columns={columns}></TableComponent>
        </Grid>
      </Grid>
    </div>
  )
}
