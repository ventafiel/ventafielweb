'use client'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { Button, CircularProgress } from '@mui/material'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import * as XLSX from 'xlsx'
import { GetReporteTarjetasHabientesExport } from '@/libs/CreditcLine/reportes'

type Props = {
  empresaid: number
  rnc_empresa?: string
}

const exportToExcel = (data: object[]) => {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tarjetas Habientes')

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const fecha = new Date().toISOString().split('T')[0]

  link.href = url
  link.setAttribute('download', `TarjetasHabientes_${fecha}.xlsx`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const ButtonexportTarjetasHabientes = ({ empresaid, rnc_empresa = '' }: Props) => {
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    try {
      setLoading(true)
      console.log('Iniciando exportación con empresaid:', empresaid, 'rnc_empresa:', rnc_empresa)

      const data = await GetReporteTarjetasHabientesExport({
        empresaid,
        rnc_empresa
      })

      console.log('Datos recibidos:', data)

      if (Array.isArray(data)) {
        exportToExcel(data)
      } else {
        console.error('Formato de datos inválido', data)
      }
    } catch (error) {
      console.error('Error al exportar tarjetas habientes:', error)
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido'
      
      alert(`Error: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant='contained'
      startIcon={loading ? <CircularProgress size={20} /> : <i className='tabler-user-search' />}
      className='is-full sm:is-auto'
      onClick={handleExport}
      disabled={loading}
      color='inherit'
    >
      {TraduccionPages(useParams()).botonExportar} Tarjeta Habientes
    </Button>
  )
}

export default ButtonexportTarjetasHabientes
