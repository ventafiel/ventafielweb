'use client'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Checkbox, Grid, Typography } from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import TableComponent from '@/components/TableComponents/TableRB1'
import type { BalanceType, BalanceCardsType } from '@/types/apps/GiftCard/Balances'
import type { ColumnDef } from '@tanstack/react-table'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { GetAllCardsBalance, GetAllCardsBalanceCards } from '@/libs/GiftCardApi/BalanceRequest'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import { createColumnHelper } from '@tanstack/table-core'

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

export default function Giftcard() {
  const [datos] = useState({
    consumesOfYear: [],
    weekCardCount: [],
    balancePorcentage: {
      balanceTotal: 0,
      porcentage: 0
    }
  })

  type AddGeneralsDataProps = {
    datos?: BalanceCardsType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    consumesOfYear: datos.consumesOfYear,
    weekCardCount: datos.weekCardCount,
    balancePorcentage: {
      balanceTotal: datos.balancePorcentage.balanceTotal,
      porcentage: datos.balancePorcentage.porcentage
    }
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionRequestApi(GetAllCardsBalance, valor.empresaId)
  const DataRequestCards = UseFidelizacionRequestApi(GetAllCardsBalanceCards, valor.empresaId)

  const [data, setData] = useState([DataRequest])
  const [dataCards, setDataCards] = useState<BalanceCardsType>(initialgenearlData)

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  useEffect(() => {
    if (DataRequestCards.data && typeof DataRequestCards.data === 'object') {
      setDataCards(prevState => ({ ...prevState, ...DataRequestCards.data }))
    }
  }, [DataRequestCards.data])

  type TerminalsTypeWithAction = BalanceType & {
    action?: string
  }

  const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            {...{
              checked: table.getIsAllRowsSelected(),
              indeterminate: table.getIsSomeRowsSelected(),
              onChange: table.getToggleAllRowsSelectedHandler()
            }}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler()
            }}
          />
        )
      },

      columnHelper.accessor('tarjetaid', {
        header: '#NUMERO',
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
        header: 'BALANCE',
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
        header: 'STATUS',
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
        header: 'CEDULA',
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
        header: 'FECHA ULTIMA RECARGA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_ultima_recarga}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('monto_ultima_recarga', {
        header: 'MONTO ULTIMA RECARGA',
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
        header: 'FECHA ULTIMO CONSUMO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_ultimo_consumo}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('monto_ultimo_consumo', {
        header: 'MONTO ULTIMO CONSUMO',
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
    console.log(datatransaccionesPormes, 'mes')
  }

  if (datatransaccionesPormes?.values()) {
    datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0] }]
  }

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={datatransaccionesPormes!}
            avatarIcon='tabler-shopping-cart'
            title='Compras del año'
            avatarColor={Theme.palette.error.main}
            Porcertanje={80}
            coloricon='error'
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-box'
            series={datatransaccionesPormes!}
            title='Consumos del año'
            avatarColor={Theme.palette.warning.main}
            Porcertanje={80}
            coloricon='warning'
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <RadialBarChart
            title={String(dataCards.balancePorcentage?.balanceTotal) + 'K'}
            subheader='Balance'
            Total='Balance disponible en clientes'
            Porcertanje={String(Number(dataCards.balancePorcentage?.porcentage).toFixed())}
            chartColor={[Theme.palette.warning.main]}
            width='320px'
            height='220px'
          ></RadialBarChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <DistributedBarChartOrder
            title='284k'
            subheader='Transaferencia'
            Porcertanje=''
            actionSelectedColor={Theme.palette.warning.main}
            series={datatransaccionesPormes!}
            Total=''
            width='320px'
            height='220px'
          ></DistributedBarChartOrder>
        </Grid>
        <Grid item xs={12}>
          <TableComponent Data={data != null ? data : []} columns={columns}></TableComponent>
        </Grid>
      </Grid>
    </div>
  )
}
