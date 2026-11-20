'use client'

import { useEffect, useState, useCallback } from 'react'
import Typography from '@mui/material/Typography'
import { useTour } from '@reactour/tour'

import ComprobantesCards from '@/components/Comprobantes/ComprobantesCards'
import type { ComprobantesKpiData } from '@/components/Comprobantes/ComprobantesCards'
import ComprobantesListTable from '@/components/Comprobantes/TableComprobantes'
import { GetAllFiltrosConsumos } from '@/libs/ComprobantesApi/VentasRequest'
import { GetComprobantesKpis } from '@/libs/ComprobantesApi/ComprobantesRequest'
import type { FiltroType } from '@/types/apps/Comprobantes/Ventas'

export default function Vouchers() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = typeof window !== 'undefined' && localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)
      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const [año, setAño] = useState<string>(new Date().getFullYear().toString())
  const [mes, setMes] = useState<string>((new Date().getMonth() + 1).toString())

  const [kpisData, setKpisData] = useState<ComprobantesKpiData | null>(null)
  const [kpisLoading, setKpisLoading] = useState<boolean>(true)

  const handleAñoState = (state: string) => {
    setAño(state)
  }

  const handleMesState = (state: string) => {
    setMes(state)
  }

  const fetchKpis = useCallback(async (currentAño: string, currentMes: string) => {
    try {
      setKpisLoading(true)
      const stored = typeof window !== 'undefined' ? localStorage.getItem('Values') : null
      if (stored) {
        const valor = JSON.parse(stored)
        if (valor?.rnc) {
          const res = await GetComprobantesKpis({
            rnc: valor.rnc,
            month: currentMes,
            year: currentAño
          })
          setKpisData(res)
        }
      }
    } catch (e) {
      console.error('Error fetching KPIs:', e)
    } finally {
      setKpisLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchKpis(año, mes)
  }, [año, mes, fetchKpis])

  const [datosFiltros] = useState({
    productos: [{ nombre: '' }],
    getOperarios: [{ usuario: '' }],
    getTerminales: [{ terminal: '' }],
    getClientes: [{ nombre: '' }],
    tiposFacturas: { tipos: [{ nombre: '', tipo: 0 }] },
    Sucursales: [{ rnc: '', nombre: '' }]
  })

  type AddGeneralsDataPropsFiltros = {
    datos?: FiltroType
  }

  const initalGenerateFiltro: AddGeneralsDataPropsFiltros['datos'] = {
    productos: [{ nombre: String(datosFiltros.productos.map(x => x.nombre)) }],
    getOperarios: [{ usuario: String(datosFiltros.getOperarios.map(x => x.usuario)) }],
    getTerminales: [{ terminal: String(datosFiltros.getTerminales.map(x => x.terminal)) }],
    getClientes: [{ nombre: String(datosFiltros.getClientes.map(x => x.nombre)) }],
    tiposFacturas: {
      tipos: [
        {
          nombre: String(datosFiltros.tiposFacturas.tipos.map(x => x.nombre)),
          tipo: Number(datosFiltros.tiposFacturas.tipos.map(x => x.tipo))
        }
      ]
    },
    sucursales: [
      {
        rnc: String(datosFiltros.Sucursales.map(x => x.rnc)),
        nombre: String(datosFiltros.Sucursales.map(x => x.nombre))
      }
    ]
  }

  const [FiltroData, SetFiltroData] = useState<FiltroType>(initalGenerateFiltro)

  const DataRequestFiltros = async () => {
    try {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('Values') : null
      if (stored) {
        const valor = JSON.parse(stored)
        if (valor?.rnc) {
          const res = await GetAllFiltrosConsumos(valor.rnc)
          SetFiltroData(res)
        }
      }
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    DataRequestFiltros()
  }, [])

  return (
    <div className='flex flex-col gap-4'>
      {/* Encabezado */}
      <div className='flex flex-col gap-1'>
        <Typography variant='h4' className='font-bold' color='text.primary'>
          Comprobantes emitidos
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          Consulta, gestiona y da seguimiento a tus comprobantes fiscales electrónicos (e-CF).
        </Typography>
      </div>

      {/* Cards de Métricas (conectadas al endpoint getComprobantesKpis) */}
      <div className='step-1'>
        <ComprobantesCards kpis={kpisData} loading={kpisLoading} año={año} mes={mes} />
      </div>

      {/* Tabla de comprobantes */}
      <div>
        <ComprobantesListTable
          FiltroData={FiltroData}
          handleAnioState={handleAñoState}
          handleMesState={handleMesState}
        />
      </div>
    </div>
  )
}
