'use client'
import DrawWinnersTable from '@/components/Sorteo/GanadoresSorteo/TableDrawWinners'
import { Grid } from '@mui/material'
import CardsGanadoresSorteo from './cardsGanadoresSorteo'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetGanadoresInstantaneos } from '@/libs/Sorteo/GanadoresSorteoInstantaneosRequest'
import { useEffect, useState } from 'react'
import { useTour } from '@reactour/tour'

//import type { FilterStateType } from './FilterStates/AwardedPrisesFilterStates'

const valor = JSON.parse(localStorage.getItem('Values')!)
const actualDate = new Date()

type GanadoresInstantaneos = {
  ncf?: string
  fecha?: Date
  rnc_cliente?: string
  usuario?: string
  terminal?: string
  producto?: string
  cantidad?: number
  monto?: number
  impuesto?: number
  total?: number
  premio_nombre?: string
  cantidad_premio?: number
}
let WinersRequestAfterFilter: GanadoresInstantaneos[] = []

export default function DrawWinners() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(15)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])
  const [filtersCounter, setfiltersCounter] = useState(0)
  const [value, setValue] = useState<GanadoresInstantaneos[]>([])

  const [GanadoresInstantaneosParams, setGanadoresInstantaneosParams] = useState({
    rnc: valor.rnc,
    fechaInit: `${actualDate.getUTCFullYear()}/${(actualDate.getUTCMonth() + 1).toString().padStart(2, '0')}/${actualDate.getUTCDate().toString().padStart(2, '0')}`,
    fechaEnd: `${actualDate.getUTCFullYear()}/${(actualDate.getUTCMonth() + 1).toString().padStart(2, '0')}/${actualDate.getUTCDate().toString().padStart(2, '0')}`,
    operario: '',
    Terminal: 0
  })

  const WinersRequest = UseFidelizacionHook(GetGanadoresInstantaneos, GanadoresInstantaneosParams)

  // const [data] = useState({
  //   ncf: '',
  //   fecha: new Date(),
  //   rnc_cliente: '',
  //   usuario: '',
  //   terminal: '',
  //   producto: '',
  //   cantidad: 0,
  //   monto: 0,
  //   impuesto: 0,
  //   total: 0,
  //   premio_nombre: '',
  //   cantidad_premio: 0
  // })

  // type AddGeneralsDataProps = {
  //   data?: GanadoresInstantaneos
  // }

  // const initialgenearlData: AddGeneralsDataProps['data'] = {
  //   ncf: data.ncf,
  //   fecha: data.fecha,
  //   rnc_cliente: data.rnc_cliente,
  //   usuario: data.usuario,
  //   terminal: data.terminal,
  //   producto: data.producto,
  //   cantidad: data.cantidad,
  //   monto: data.monto,
  //   impuesto: data.impuesto,
  //   total: data.total,
  //   premio_nombre: data.premio_nombre,
  //   cantidad_premio: data.cantidad_premio
  // }

  const FiltersCall = async function (
    company: string,
    initDate: string,
    endDate: string,
    operator: string,

    //group: string,
    terminal: number,
    filterCounter: number
  ) {
    setGanadoresInstantaneosParams({
      rnc: company,
      fechaInit: initDate,
      fechaEnd: endDate,
      operario: operator,
      Terminal: terminal
    })

    WinersRequestAfterFilter = await GetGanadoresInstantaneos(GanadoresInstantaneosParams)
    setfiltersCounter(filterCounter)
  }

  useEffect(() => {
    setValue(WinersRequest.data)
  }, [WinersRequest.data])

  useEffect(() => {
    setValue(WinersRequestAfterFilter)
  }, [filtersCounter])

  return (
    <>
      <Grid container spacing={6} className='step-16'>
        <Grid item xs={12}>
          <CardsGanadoresSorteo TableData={value} />
        </Grid>
        <Grid item xs={12}>
          <DrawWinnersTable tableData={value} FiltersCall={FiltersCall} />
        </Grid>
      </Grid>
    </>
  )
}
