'use client'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Checkbox, Grid, Typography } from '@mui/material'
import { createColumnHelper } from '@tanstack/table-core'
import type { SalesType, SalesCardsType } from '@/types/apps/GiftCard/Ventas'
import type { ColumnDef } from '@tanstack/react-table'
import { useEffect, useMemo, useState } from 'react'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetAllTrans, GetAllCardsTrans } from '@/libs/GiftCardApi/SalesRequest'
import TableComponent from '@/components/TableComponents/TableRB1'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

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

type Props = {
  params: any
}

export default function Giftcard({ params }: Props) {
  const [datos] = useState({
    ventasOfYear: [],
    weekCardCount: [],
    ventasOfMonth: 0,
    consumoAnual: 0,
    ventaInternacional: 0,
    ventaNacional: 0,
    ventaPromedioCompra: 0
  })

  type AddGeneralsDataProps = {
    datos?: SalesCardsType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    ventasOfYear: datos.ventasOfYear,
    weekCardCount: datos.weekCardCount,
    ventasOfMonth: datos.ventasOfMonth,
    consumoAnual: datos.consumoAnual,
    ventaInternacional: datos.ventaInternacional,
    ventaNacional: datos.ventaNacional,
    ventaPromedioCompra: datos.ventaPromedioCompra
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const datarequest = UseFidelizacionHook(GetAllTrans, valor.empresaId)
  const dataCardsRequest = UseFidelizacionHook(GetAllCardsTrans, valor.empresaId)
  const [dataCards, setDataCards] = useState<SalesCardsType>(initialgenearlData)

  type TerminalsTypeWithAction = SalesType & {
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

      columnHelper.accessor('id', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas['#Trans'],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.id}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha_creacion', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Fecha,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_creacion}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('monto', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Monto,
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

      columnHelper.accessor('cliente', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cliente}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('tarjetaid', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.TarjetaID,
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
      columnHelper.accessor('estatus', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estatus}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('pais', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Pais,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.pais}
              </Typography>
            </div>
          </div>
        )
      })

      // columnHelper.accessor('monto_ultimo_consumo', {
      //   header: 'MONTO ULTIMO CONSUMO',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.monto_ultimo_consumo}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // })
    ],
    []
  )

  useEffect(() => {
    if (dataCardsRequest.data && typeof dataCardsRequest.data === 'object') {
      setDataCards(prevState => ({ ...prevState, ...dataCardsRequest.data }))
    }
  }, [dataCardsRequest.data])

  let datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

  if (dataCards.ventasOfYear) {
    dataCards.ventasOfYear.forEach(element => {
      if (MonthMap[element.months]) {
        datatransaccionesPormes.map(x => {
          x.data[MonthMap[element.months]] = element.count
        })
      } else {
        datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
      }
    })
  }

  const Theme = useTheme()

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2.25}>
          <LineAreaDailySalesChart
            series={datatransaccionesPormes!}
            avatarIcon='tabler-shopping-cart'
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.ComprasAnual}
            avatarColor={Theme.palette.error.main}
            Porcertanje={dataCards.consumoAnual ?? 0}
            coloricon='error'
            height={300}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <CardStatsVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.VentasTotales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(dataCards.ventaNacional ?? 0)}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={'30'}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <CardStatsVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.VentasLocales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(dataCards.ventaNacional ?? 0)}
            avatarColor='info'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={'30'}
            chipColor='info'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <CardStatsVertical
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.VentasInternacionales}
            subtitle={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.UltimoMes}
            stats={String(dataCards.ventaInternacional ?? 0)}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={'30'}
            chipColor='error'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.25}>
          <LineAreaDailySalesChart
            series={datatransaccionesPormes!}
            avatarIcon='tabler-percentage'
            title={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.PromedioDiario}
            avatarColor={Theme.palette.success.main}
            Porcertanje={dataCards.ventaPromedioCompra ?? 0}
            coloricon='success'
            height={300}
          />
        </Grid>
        <Grid item xs={12}>
          <TableComponent Data={datarequest.data != null ? datarequest.data : []} columns={columns}></TableComponent>
        </Grid>
      </Grid>
    </div>
  )
}
